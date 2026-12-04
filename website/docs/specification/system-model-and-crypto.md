---
id: system-model-and-crypto
title: System Model, Weighted Quorums & Cryptography (v5)
sidebar_label: System Model & Crypto (v5)
---

# System Model, Weighted Quorums & Cryptographic Primitives

**Specification ID:** `ZNN-SPEC-CONSENSUS-v5 §4`  
**Normative Keywords:** `MUST`, `MUST NOT`, `REQUIRED`, `SHOULD`, `MAY` follow RFC 2119.  
**Reconciliation Scope:** Incorporates `ZDC-MM-ER-01 §2` and closes `C07`, `C08`, `H04`, and `H05` (`[R29]`).

---

## 1. Epoch Committee, Distinct-Subject Quorums & Fault Model

### 1.1 Deterministic Epoch Committee (`P_E`)
Time on the consensus layer is partitioned into sequential epochs `E ∈ {0, 1, 2, ...}` (`EpochDuration = 86,400s`, `86,400` 1-second Virtual Momentums). At the certified terminal cutoff closing epoch `E - 1` (`§3.3`), every node deterministically derives `CommitteeManifest(E)`:
* Active Pillars `P_E = {P_0, ..., P_{N-1}}` sorted canonically by 20-byte producer identity (`u16` authority index, zero floating-point operations `[R30]`).
* Positive integer ZNN voting weights `w_i > 0`, with total epoch weight `W_E = sum(w_i)` (`128-bit` checked integer arithmetic).

### 1.2 Exact Quorum Arithmetic & Subject-Specific Deduplication (`ZDC-MM-ER-01 §2`)
* **Byzantine Weight Bound (`F_E`):** The protocol tolerates arbitrary Byzantine behavior (equivocation, selective withholding, adaptive network scheduling) by Pillars controlling total stake strictly below one-third (`3 * W_byz < W_E`):
  ```text
  F_E = floor((W_E - 1) / 3)
  ```
* **Supermajority Quorum Threshold (`ζ_E`):**
  ```text
  ζ_E = W_E - F_E = floor((2 * W_E) / 3) + 1      (checked via 3 * s > 2 * W_E)
  ```
* **Honest-Presence / Coin-Share Threshold (`η_E`):**
  ```text
  η_E = F_E + 1
  ```
* **Normative Subject-Binding Rule (`HR-02`):** For any source-defined predicate `P(subject, context, object)`, each Pillar `P_i`'s weight `w_i` **MUST** be counted **at most once**, and **only** after verifying a signed object from `P_i` satisfying `P` over the **exact same `(subject, context)`**. Implementations **MUST NEVER** union support across conflicting equivocation digests!
* **Separation of Three Non-Interchangeable Authorities (`Volume II Ch. 2`):**
  1. **Consensus Voting Authority:** Measured in stake weight (`ζ_E`).
  2. **Threshold Coin Share Authority (`C07`):** Measured in quantized virtual shares (`§3.2`), **never** 1-share-per-Pillar identity!
  3. **Erasure-Coded Custody Rank (`C09`):** Measured in distinct verified storage slot indices (`[Sentinel Workers](/docs/specification/sentinel-workers-and-routing)`), **never** raw stake receipts!

### 1.3 Mandatory Asynchronous Liveness & Cryptographic Horizons
* **Safety:** Holds **unconditionally under full asynchrony** (`Δ` unbounded). Safety **MUST NEVER** depend on local wall-clock accuracy or timeout calibration.
* **Liveness:**
  * **Healthy Interval (`Steelhead` `LEDGER` Period `k > 1` after GST):** Commits in **`3Δ` (`~350 ms` WAN)** with `Ed25519` signatures only.
  * **Adversarial Asynchronous Regime (`Δ` unbounded, active leader DDoS / BGP delay):** Terminates with **probability `1` in `O(1)` expected waves (`5Δ` message delays per wave)** via `Steelhead`'s asynchronous `CONTROL(scan_id)` pivot to `period = 1` (or pure `Mahi-Mahi` `Profile C-AS`). *Note (`C03` fix): Under unbounded asynchrony, guarantees are expressed strictly in expected message rounds, never unconditional wall-clock milliseconds.*
* **Horizon Separation (`RFC-00`):**
  * **Horizon C (Classical — Current Spec):** `Ed25519`, `BLS12-381`, `FROST` (`secp256k1`), `SHA3-256`.
  * **Horizon Q (Post-Quantum — Separate Future Track):** Classical `BLS12-381` coins and `Ed25519` signatures are **not** quantum-safe; migrating to `ML-DSA-44/65` (`2,420–3,309 B` signatures = `77–106 Mbps` raw at `4,000 blk/s`) and lattice/hash-based coins requires a dedicated `Horizon Q` profile (`[R26, R30]`).

---

## 2. Audited Cryptographic Suite (`H05` Resolution)

Addressing Finding **`H05`** (*"Dependency constraints are not cryptographic assurance"*), `Momentum-Mahi v5` **prohibits** un-audited homegrown pairing or threshold Schnorr code in production builds. Complex algebraic primitives **MUST** use independently audited, constant-time libraries (`consensys/gnark-crypto` `[R39]` or `supranational/blst` with RFC 9380 vectors, and audited `FROST` RFC 9591 implementations) verified against cross-language golden test vectors:

| Primitive | Standard & Audited Reference | Exact Protocol Role | Wire Size |
| :--- | :--- | :--- | :--- |
| **Vertex & Account Auth** | `Ed25519` (RFC 8032, Go `crypto/ed25519` / verified `internal/crypto`) | User `AccountBlock`s + Pillar `DagVertex` authorship (`1` sig/vertex). | `32 B` PK / `64 B` Sig |
| **Async Coin & `MomentumQC`** | `BLS12-381` (`RFC 9380` `SSWU` + `POP` ciphersuite `[R11]`, `gnark-crypto`) | Unique 1-round non-interactive wave coin shares (`Coin_w`) + compact `MomentumQC` header seals. | `48 B` PK (G1) / `96 B` Sig (G2) |
| **BTC Vault & Checkpoints** | `FROST` (`RFC 9591` `[R9]` over `secp256k1` / `BIP-340`) | `ζ_E`-of-`N` Taproot threshold vault (Lane B) + `0`-byte Taproot-tweaked BTC checkpoints. | `32 B` x-only PK / `64 B` Sig |
| **Client Anti-Spam PoW** | `Equi-X` (`HashX` + `Equihash(60,3)` `[R7, R8]`) | Feeless `AccountBlock` v2 client micro-PoW (~50 µs verify, 2 MiB table) when `QSR` Plasma is unfused. | `24 B` (`8 B` salt + `16 B` proof) |
| **Hashes & State Tree** | `SHA3-256` / `SHA-256` (FIPS 202 / FIPS 180-4) | Block digests, frozen `smt-v1` depth-256 Sparse Merkle Tree (`SHA3-256`), and `iz/1` domain-tagged commitments. | `32 B` Digest |

---

## 3. Quantized Virtual-Share Weighted Coin & Joint-Epoch Handoff (`C07`, `C08` Fixes)

### 3.1 Why Naive `1-Share-Per-Pillar` Fails (`C07` Countermodel)
As proven in `ZDC-FRONTIER-MM4-HR-001 (C07)`: under stake weights `(70, 10, 10, 10)` (`W = 100, ζ = 67, F = 33`), a single Pillar satisfies the stake quorum, while under `A100` (`top 10% = 40%`), `< 1/3` adversarial stake can corrupt **49 out of 100 Pillar identities**—breaking `n >= 3f + 1` equal-share DKG secrecy and reconstruction!

### 3.2 Normative Weighted Virtual-Share Construction (`C07` Resolution)
`Momentum-Mahi v5` aligns randomness authority **strictly** with the `< 1/3` stake fault bound using **Quantized Virtual-Share Asynchronous DKG (`M_shares = 512` fixed epoch shares; `DISC 2026` Quadratic ADKG / BDN weighted shares `[R35]`)**:

1. **Deterministic Largest-Remainder Share Allocation (`AllocateVirtualShares`):**
   * Given active weights `(w_0 .. w_{N-1})` summing to `W_E`, allocate `M_shares = 512` discrete integer virtual shares `(s_0 .. s_{N-1})` such that `sum(s_i) == M_shares`:
     * Base allocation: `s_i = floor((w_i * M_shares) / W_E)`, with remainders `rem_i = (w_i * M_shares) mod W_E` assigned `1` extra share in descending `(rem_i DESC, P_i ASC)` order.
   * **Strict Corruption Bound Alignment:** Because `W_byz <= floor((W_E - 1) / 3)`, rounding error across at most `N` identities is bounded; setting reconstruction threshold:
     ```text
     T_coin = ceil(M_shares / 3) + ceil(N / 2)      // Or exact weighted Shamir over quantized integer weights w'_i!
     ```
     Even cleaner: use **exact quantized integer stake units `M_shares = 2,048`** where `s_i = floor((w_i * 2048) / W_E)` and **both** consensus quorum (`Q_virtual = floor(2 * sum(s_i) / 3) + 1`) and coin threshold (`T_coin = floor((sum(s_i) - 1) / 3) + 2`) operate over the **identical quantized weight vector `s_i`**!
   * **Mathematical Guarantee:** Any coalition holding `< 1/3` quantized weight controls **at most `T_coin - 1` virtual shares** (`0` bits of `Coin_w` leaked prior to the reveal round!), while the `>= 2/3` honest quantized weight holds **`>= sum(s_i) - (T_coin - 1) >= T_coin` shares** (guaranteed 1-round non-interactive Lagrange reconstruction!).
2. **Rogue-Key Defense (`RegisterConsensusKeys`):** Every Pillar registers `blsPubKeyG1[48]` with an on-chain G2 Proof-of-Possession over `"ZNN_BLS_POP_V5" || be_u64(ChainId) || Address[20] || blsPubKeyG1[48]`.

### 3.3 Certified `EPOCH_CLOSED` Terminal Cutoff & Joint-Epoch Freeze (`C08` & `HR-09` Fix)
In `v4`, a failed DKG fell back to the previous epoch's key while allowing Pillars to exit—violating the `< 1/3` corruption bound if retired Pillars colluded (`C08`). In `v5`:
1. **Certified Terminal Cutoff (`ZDC-MM-ER-01 §3.7`):** Epoch `E` closes **only** via a source-certified `EpochTerminalDescriptor(E)` binding the final eligible canonical `LEDGER` prefix, unresolved obligations, and `VK_coin(E+1)` readiness. Trailing positions past the cutoff are marked `EPOCH_CLOSED` metadata (never fabricated `SKIP`s).
2. **Joint-Epoch Bonded Extension (Zero Unbonded Key Reuse):** If `ADKG(E+1)` fails to finalize before the scheduled cutoff of Epoch `E`:
   * Committee `P_E`, quantized shares `s_i`, **and all `Pillar` / `Stake` unbonding withdrawals remain frozen in Epoch `E` (`Joint-Epoch Extension`)**, ejecting only proven non-dealers after a retry window while **forbidding collateral exit** until `VK_coin(E+1)` is certified!
   * Consequently, **no unbonded validator ever holds an active coin or QC share**.
