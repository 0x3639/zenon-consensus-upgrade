---
id: system-model-and-crypto
title: System Model, Quorums & Cryptography
sidebar_label: System Model & Crypto
---

# System Model, Stake Quorums & Cryptographic Primitives

**Specification ID:** `ZNN-SPEC-CONSENSUS-v4 §4`  
**Normative Keywords:** `MUST`, `MUST NOT`, `REQUIRED`, `SHOULD`, `MAY` follow RFC 2119.

---

## 1. Epoch Committee & Byzantine Quorum Thresholds

### 1.1 Deterministic Epoch Committee (`P_E`)
Time on the consensus layer is partitioned into sequential epochs `E ∈ {0, 1, 2, ...}` (`EpochDuration = 86,400s` or `K_epoch` Virtual Momentums). At the canonical Virtual Momentum closing epoch `E - 1`, every node deterministically derives the active Pillar set `P_E = {P_1, ..., P_N}` (all registered `PillarInfo` entries with `RevokeTime == 0` and valid registered consensus keys) and their positive integer delegated ZNN stake weights `w_i > 0` (`Uint256`, resolved via `go-zenon-v1`'s `O(1)` `DelegationIndex`).

Let total active epoch stake be:

```text
W_E = w_1 + w_2 + ... + w_N
```

### 1.2 Byzantine Fault Bound & Stake Quorums
* **Byzantine Stake Bound (`F_E`):** The protocol tolerates arbitrary Byzantine behavior (equivocation, message withholding, adaptive delay coordination, collusion) by Pillars controlling total stake at most:
  ```text
  F_E = floor((W_E - 1) / 3)      (i.e., W_byz <= F_E < W_E / 3)
  ```
* **Supermajority Quorum Threshold (`ζ_E`):** Generalizing Definition 4 of the 2020 Zenon whitepaper `[R1]` to stake weight, any subset `Q ⊆ P_E` is a **Supermajority Quorum** iff:
  ```text
  Weight(Q) >= ζ_E = W_E - F_E = floor((2 * W_E) / 3) + 1
  ```
* **Honest-Presence / Coin Reconstruction Threshold (`η_E`):** Any subset `S ⊆ P_E` with:
  ```text
  Weight(S) >= η_E = F_E + 1
  ```
  is guaranteed to contain **at least 1 unit of honest stake**.
* **Quorum Intersection Invariant:** For any two supermajority quorums `Q_1` and `Q_2`:
  ```text
  Weight(Q_1 ∩ Q_2) >= 2 * ζ_E - W_E >= F_E + 1 = η_E
  ```
  Therefore, `Q_1 ∩ Q_2` **MUST** contain at least one honest Pillar. Every safety proof in Momentum-Mahi reduces strictly to this intersection invariant without wall-clock timing assumptions.

### 1.3 Network Synchrony Assumptions
* **Safety (Agreement, Validity, Non-Equivocation):** Holds **unconditionally under full asynchrony** (unbounded message delays, arbitrary packet reordering, multi-hour network partitions).
* **Liveness (Termination):**
  * **Optimistic Regime (Partial Synchrony after GST, message delay `<= Δ`):** User `AccountBlock`s finalize in `2Δ` (~200 ms); shared contracts finalize in `3Δ` (~400 ms).
  * **Worst-Case Asynchronous Regime (`Δ` unbounded / active BGP or DDoS attack):** Shared and user transactions finalize in `O(1)` expected waves (`5Δ` per wave, ~650 ms WAN) via Mahi-Mahi's retrospective threshold common coin—with **zero reliance on leader timeouts**.

---

## 2. Cryptographic Suite & Role Separation

Momentum-Mahi requires five distinct cryptographic primitives, each chosen for a specific mathematical property and cleanly implementable in pure Go (`CGO_ENABLED=0`) inside `go-zenon-v1/internal/crypto`:

| Primitive | Standard / Curve | Exact Protocol Role | Public Key / Sig Size |
| :--- | :--- | :--- | :--- |
| **Account & Vertex Auth** | `Ed25519` (RFC 8032) | User `AccountBlock` signatures; Pillar `DagVertex` authorship signatures (`1` sig/vertex). | `32 B` PK / `64 B` Sig |
| **Consensus QC & Async Coin** | `BLS12-381` (`draft-irtf-cfrg-bls-signature`, `POP` ciphersuite `[R11]`) | 1-round non-interactive `MomentumQC` signature aggregation **and** unique, deterministic threshold signature shares for Mahi-Mahi's unpredictable wave coin. | `48 B` PK (G1) / `96 B` Sig (G2) |
| **Bitcoin Vault & Checkpoints** | `FROST` (`RFC 9591` `[R9]`, Schnorr over `secp256k1` / `BIP-340`) | `ζ_E`-of-`N` threshold Taproot signatures for native `zBTC` custody vaults and Bitcoin L1 `OP_RETURN` / Taproot checkpoint anchors. | `32 B` x-only PK / `64 B` Sig |
| **Client Anti-Spam PoW** | `Equi-X` (`HashX` + `Equihash(60,3)` `[R7, R8]`) | `AccountBlock` v2 ASIC-resistant client micro-PoW (~50 µs verification, 2 MiB state table). | `24 B` (`8 B` nonce + `16 B` proof) |
| **Ledger & State Commitments** | `SHA3-256` (FIPS 202) | Block/Vertex digests + full-depth-256 binary Sparse Merkle Tree (`StateRoot`, aligned with Project Zeno `[R16]`). | `32 B` Digest |

:::info Why Both `BLS12-381` AND `FROST` (`secp256k1`) Are Required
An evaluator might ask: *Why not use `FROST` Schnorr signatures for everything and omit `BLS12-381`?*
1. **Asynchronous Common Coin Uniqueness:** Mahi-Mahi's `5Δ` coin requires **1-round non-interactive threshold shares** whose reconstruction yields a **unique, deterministic signature** (`Coin_w = SHA3-256(Σ_w)`) regardless of which `η_E` Pillars contributed shares. Schnorr/`FROST` requires **2 interactive signing rounds** (nonce commitment → signature share) and produces nonce-dependent signatures, which an adversary could bias or stall under asynchrony. `BLS12-381` pairings provide a **unique 1-round threshold coin** plus non-interactive bitset QC aggregation.
2. **Bitcoin Taproot Native Verification:** Bitcoin L1 (`OP_CHECKSIG` / BIP-340) verifies `secp256k1` Schnorr signatures natively in 64 bytes and cannot verify `BLS12-381` without `BitVM2`. Hence `BLS12-381` powers internal consensus QCs and the async coin, while `FROST` (`RFC 9591` over `go-zenon-v1/internal/crypto/bip340`) powers native Bitcoin Taproot vaults and checkpoints.
:::

---

## 3. On-Chain Key Registration, Rogue-Key Defense & DKG

### 3.1 `RegisterConsensusKeys` Contract Extension (`PillarContract`)
`PillarContract` (`internal/vm/contracts/pillar`) **MUST** add method `RegisterConsensusKeys` gated by `FastFinalitySpork`:

```text
RegisterConsensusKeys(
    name:          string,
    blsPubKeyG1:   bytes,   // 48-byte compressed BLS12-381 G1 point (non-identity, subgroup-checked)
    blsPopSigG2:   bytes,   // 96-byte compressed BLS12-381 G2 Proof-of-Possession signature
    frostPubKey33: bytes    // 33-byte compressed secp256k1 point (on-curve, non-infinity)
)
```

* **Mandatory Rogue-Key Mitigation:** `ValidateSendBlock` **MUST** verify `blsPopSigG2` against `blsPubKeyG1` over the domain-separated Proof-of-Possession message:
  ```text
  popMsg = "ZNN_BLS_POP_V1" || be_u64(ChainIdentifier) || PillarStakeAddress[20] || blsPubKeyG1[48]
  ```
  Without this check, a malicious Pillar could register an algebraic inverse of honest Pillars' public keys to forge aggregated `MomentumQC` signatures single-handedly.

### 3.2 On-Chain Asynchronous DKG (`ConsensusDKG` Contract)
During the first `80%` of epoch `E`, Pillars scheduled for `P_{E+1}` execute:
1. **Non-Interactive Verifiable Secret Sharing (NIDKG)** over `BLS12-381` (producing epoch `E + 1`'s threshold coin verification key `VK_coin(E+1)` and per-Pillar verification shares `vk_i`, weighted via virtual share virtualization proportional to quantized stake, or equal-share over the top-`K` consensus committee `K <= 128`).
2. **Two-Round `FROST` DKG (`RFC 9591` `[R9]`)** over `secp256k1` for `zBTC` Tier-1 vault key rotation.
3. **Fail-Safe Epoch Continuity Rule:** All DKG dealings and cryptographic complaints are posted as standard `AccountBlock` calls to `ConsensusDKG` (inheriting Meta-DAG ordering and censorship resistance). If a dealing subset fails to finalize before `85%` of epoch `E`, offending non-dealers are excluded from `P_{E+1}` rewards and the previous epoch's threshold coin key remains active (safe because `PillarRevokeTime` locks departing Pillar stake across the transition window).
