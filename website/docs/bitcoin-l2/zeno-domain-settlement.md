---
id: zeno-domain-settlement
title: Project Zeno Domain Settlement & L1/L2 State Alignment
sidebar_label: Project Zeno Settlement
---

# Project Zeno Domain Settlement Layer & L1/L2 State Alignment

Momentum-Mahi is engineered to pair natively with the **Project Zeno Domain Settlement (DS) Layer** specified in [`TminusZ/zenon-developer-commons`](https://github.com/TminusZ/zenon-developer-commons/tree/main/Project%20Zeno) (`SPEC.md`, `ARCHITECTURE.md`, `01_DOMAIN_SETTLEMENT_LAYER.md`, and `merkle-state/MERKLE_STATE_L2_ALIGNMENT.md` `[R15, R16]`).

---

## 1. The Core Scaling Separation

Programmability on dual-ledger architectures fails if placed on the wrong layer: executing shared smart contracts directly on individual account-chains breaks atomicity, whereas forcing every validator to execute arbitrary VM bytecode inside every Momentum turns L1 into a centralized monolith.

Project Zeno resolves this with a strict three-way invariant (`[R15]`):

> **"Consensus orders. Executors compute. Settlement anchors."**

* **Zenon L1 (`Momentum-Mahi`):** Orders canonical inputs (`L1_NATIVE` and `L1_RELAYED`), finalizes direct ZNN/QSR/`zBTC` account-chain transfers in `~200 ms`, and commits `Settlement` state roots in `~400 ms`.
* **Execution Domains (Off-Chain Tenants):** Isolated execution environments (`domainId`) running WASM (Phase 1), EVM, Move, SVM, zkVMs, or custom Bitcoin orderbooks.
* **`Settlement` Embedded Contract (On-Chain Anchor):** Tracks aggregate per-`(domainId, asset)` escrow conservation, chains contiguous batch commitments (`SubmitBatch`), verifies fraud/validity proofs (`proofData`), and releases proven withdrawals (`outboxRoot`).

---

## 2. How Momentum-Mahi Supercharges Project Zeno

Under legacy `go-zenon` (`10s` blocks + `30-momentum` rollback risk), Project Zeno's off-chain `Ledger Follower` had to lag behind unfinalized Momentums to avoid reorged input sequences, and batch submissions suffered `20+` second round-trips.

With **Momentum-Mahi**:
1. **Zero-Reorg Canonical Input Stream (`MaxReorgDepth = 0`):** The moment Virtual Momentum `H` commits (~400 ms), its `MomentumContent` sequence is **irreversibly final**. Domain executors stream inputs from `H` immediately with zero reorg buffer!
2. **Inline Deterministic `SubmitBatch` Execution:** Because `Algorithm 1` ([Virtual Momentum Projection](/docs/specification/virtual-momentum-projection)) executes embedded `ContractReceive` blocks inline during Virtual Momentum `H`, `SubmitBatch` anchors and updates `Settlement` custody state in **1 wave (~400 ms)** instead of 2 Momentums (`20s`).
3. **Climbing the Proof Ladder to Instant Withdrawals (`Phase C`):**
   * **Stage 1 (Bonded Attestation / Optimistic Window):** Bonded executors post `SubmitBatch`; watchers challenge invalid state roots within a challenge window.
   * **Stage 2 (Succinct ZK Validity Proofs):** `Settlement.SubmitBatch` verifies a `192-byte Groth16` or `Plonk` proof (`VerifyZkBatchProof`) over `(preStateRoot, postStateRoot, inputRoot, outboxRoot, assetFlowSummary, daHash)`. Validated batches transition immediately to **`FINALIZED` in `~400 ms`**—allowing users to withdraw `zBTC` or ZTS to L1 (or trigger `BitVM2` BTC peg-outs) with **zero optimistic challenge delay**!

---

## 3. Unified L1 / L2 Sparse Merkle State Tree (`internal/trie`)

Following `Project Zeno/merkle-state/MERKLE_STATE_L2_ALIGNMENT.md` `[R16]`, both Zenon L1 (`Momentum.StateRoot` in v3/v4) and Project Zeno L2 domains share **one identical cryptographic Sparse Merkle Tree (SMT) core**:

### 3.1 Exact Cryptographic Specification
* **Tree Geometry:** Full-depth-`256` binary radix tree routed MSB-first (`bit 0 → left`, `bit 1 → right`) along a `32-byte` `path`.
* **Hash Domain Separation (`SHA3-256`):**
  ```text
  EmptyHash               = 0x0000...0000 (32 zero bytes)
  LeafHash(path, value)   = SHA3-256(path[32] || value)          // Valid even when len(value) == 0!
  InternalHash(left, right) =
      EmptyHash                                  if left == EmptyHash and right == EmptyHash
      SHA3-256(left[32] || right[32])            otherwise
  ```
* **Compact Proof Format:** `32-byte` 256-bit non-zero sibling bitmap + `k × 32-byte` non-empty sibling hashes (deepest-first), verified purely from `(root, path, value, proof)` with **zero DB access** (`~3–8 KB` per proof).

### 3.2 Clean L1 vs. L2 Adapter Boundary (`internal/trie`)
As documented in `MERKLE_STATE_L2_ALIGNMENT.md` `[R16]`:
1. **Shared Frozen Core (`internal/trie/smtcore` at `L0/L1`):** Exposes pure path-based primitives `VerifyProofByPath`, `VerifyAbsenceByPath`, `RootOfLeaves`, and `StagingTree`—preserving `len(value) == 0` as a *present-empty* leaf (`SHA3-256(path) != 0`), which WASM/EVM L2 storage requires.
2. **L1 Momentum Adapter (`internal/chain/statetree` at `L4`):** Pre-hashes variable-length `MomentumStore` keys (`path = SHA3-256(rawKey)`), filters frontier metadata prefixes, and maps logical patch deletions (`Delete(k)`) to `EmptyHash`—guaranteeing history-independent L1 `StateRoot`s that Light Sentries (`Syrius` mobile/browser) and `BitVM2` verifiers can check in microseconds!
