---
id: zeno-domain-settlement
title: Zeno-L2 & ZVM Compatibility Contract (v5)
sidebar_label: Zeno-L2 & ZVM Alignment
---

# `Zeno-L2` & `ZVM` Compatibility Contract (`ZC-01`–`ZC-10`)

`Momentum-Mahi v5` is engineered against the live repositories in [`https://github.com/Zeno-L2`](https://github.com/Zeno-L2) (`zeno-docs`, `zeno-executor`, `zeno-devnet`, and [`digitalSloth/go-zenon`](https://github.com/digitalSloth/go-zenon/commit/2835c436b197fece5c76adf4ba8dc1decca2e3ea) `[R36, R37]`) as well as `Zenoglyphs VM (ZVM)` (`[R27]`), closing Hostile Review Findings **`H15`** and **`H16`**.

:::tip Zero Mutual Rollout Blocking
**L1 consensus (`Momentum-Mahi v5`) does NOT depend on `Zeno-L2`, and `Zeno-L2` does NOT depend on `Momentum-Mahi v5`.**
* `Momentum-Mahi v5` upgrades L1 ordering and feeless native Block-Lattice finality independently (`Stage 0 → Stage 1 → Stage 2`).
* `Zeno-L2` can activate `OffchainExecutionSpork` either **before** the Meta-DAG cutover (atop `10s` `Momentum v3`) or **after** the Meta-DAG cutover (atop `1s` `Momentum v4`), with zero rework on either side because both share the frozen `smt-v1` state root and canonical `Momentum` interface.
:::

---

## 1. Exact Alignment With `Zeno-L2` (`Phase 1` → `Phase 2` Mainnet)

> **Governing Invariant (`Zeno-L2` & `Frontier`):** *"Consensus orders. Executors compute. Settlement anchors."*

Pillars **never** execute WASM, EVM, or foreign-chain bytecode on Layer 1 (`INV-02`, `ZC-09`). Instead, `Zeno-L2` anchors isolated execution domains into Zenon L1 through the **13th embedded contract**:

* **Contract Address:** `SettlementContract = z1qxemdeddedxsettlementxxxxxxxxxxqtmqrx9` (`OffchainExecutionSpork`, gated on `StateRootSpork`).
* **Input Acceptance & Force-Inclusion (`follower.go` & `DecodeAssignedInput`):**
  * Users submit ordinary `AccountBlock` sends (`CallL2`, `Deposit`, `DeployContractStart/Chunk/Finalize`, `UpgradeContract`, `BuyStorage`). Calls cost users **only feeless L1 `QSR` Plasma** (`0` ZNN call fee in baseline `DT-8`).
  * `SettlementContract` assigns each accepted receive a monotonic `(domainId, ordinal)` index and folds `(canonical_input_bytes, MomentumHeight, MomentumTimestamp, MomentumHash)` into the domain's **running input hash chain**.
  * `zeno-executor` (`internal/ledger/follower.go` `[R36]`) reads assigned ordinals via `ledger.getProof` against `Momentum.StateRoot`—guaranteeing native censorship-resistant force-inclusion (`SubmitBatch` is rejected if it skips any confirmed ordinal!).
* **Two-Phase `Zeno-L2` Proving Architecture (`phase-2/SPEC.md` `[R36]`):**
  1. **Phase 1 (Testnet Only — Live Today):** Runs WASM contracts under `ATTESTATION` (`WithdrawalDelay` finality).
  2. **Phase 2 (Mainnet Target — `ZK_VALIDITY`):** A single deterministic Rust crate (`zeno-stf`) compiles both into the native executor worker and into a **zkVM guest (`SP1` / `RISC Zero`)** wrapped in a succinct SNARK (`Groth16` / `PLONK`). `SettlementContract.SubmitBatch` verifies one proof per batch over `(preStateRoot, postStateRoot, inputChainValue, outboxRoot, submitter)`—**acceptance equals immediate finality** (`S1`), with round-robin Pillar executors (`IMP-03`) and **zero optimistic dispute games**!
* **Bug-Containment Conservation Invariant:** Regardless of proof system, `Settlement` Core enforces per-`(domainId, asset)` balance-blind conservation on every mutation:
  ```text
  totalReleased + pendingWithdrawalReserve <= totalDeposited     (ESCROW assets)
  authorizedForeignRelease <= burnedSupply <= provenForeignLocks (MINTED assets, e.g. zBTC)
  ```

---

## 2. Frozen `smt-v1` State Tree & Adapter Boundary (`common/trie`)

Both `go-zenon-v1` (`Stage 1` `StateRootSpork`, `Momentum Version = 3`) and `Zeno-L2` (`zeno-stf`) pass the **exact same `smt-v1-test-vectors.json` conformance suite (`[R36, R37]`)**:

1. **Frozen Consensus-Visible Core (`internal/trie/smtcore`):**
   * Full-depth-`256` binary sparse Merkle tree (`MSB-first` along `32-byte` `path`).
   * **Constant-Zero Empty Subtrees:** `EmptyHash = [32]byte{0}` at all 256 levels.
   * **Unprefixed `SHA3-256` Node Hashes:**
     ```text
     LeafHash(path, value)     = SHA3-256(path[32] || value)        // Non-zero even when len(value) == 0!
     InternalHash(left, right) = EmptyHash                          if left == 0 and right == 0
                                 SHA3-256(left[32] || right[32])    otherwise
     ```
   * **Compact Proof Wire Format (`proof-format.md`):** `32-byte` 256-bit non-empty sibling bitmap + deepest-first `32-byte` sibling hashes (`~1.0–1.4 KB` per proof, verified via `VerifyProofByPath` / `VerifyAbsenceByPath` with zero DB reads).
2. **Strict L1 vs. L2 Adapter Separation (`momentum_fold.go`):**
   * **L1 `NodeTree` Adapter (`internal/chain/statetree`):** Pre-hashes raw DB keys (`path = SHA3-256(dbKey)`), commits strictly to the whitelisted account-store token balances (`0x03 || addr[20] || 0x03 || ...`) and embedded-contract storage (`0x03 || addr[20] || 0x04 || ...`), and folds empty values (`len(v) == 0`) to deletions for history-independence.
   * **L2 `zeno-stf` `CompactTree` Adapter:** Calls the path-native API directly with `path = SHA3-256(cid || local_key)` and **preserves `len(v) == 0` as a present-empty leaf** distinct from `EmptyHash`!

---

## 3. Satisfying `Frontier` Gates `ZC-01`–`ZC-10` (Including `ZVM` `H16`)

| Compatibility Gate (`Volume II §2.4`) | How `Momentum-Mahi v5` Satisfies It |
| :--- | :--- |
| **`ZC-01`–`ZC-03` (Historical & Ordinal Parity)** | Pre-spork Momentums (`1 .. H_cutover - 1`) replay with `0` hash diffs; post-spork `ProjectVirtualMomentum` preserves `Settlement` ordinal continuity and historical source-Send lookup (`ManifestV1`). |
| **`ZC-04` & `ZC-08` (`1s` Cadence & `ZVM` Engine API `H16`)** | Coalescing internal `~350 ms` DAG cuts into **`1-second` public `Momentum v4` headers** guarantees strictly increasing integer Unix-second timestamps (`TimestampUnix > parent.TimestampUnix`), preventing Ethereum Paris Engine API `-38003` errors in `ZVM` (`1 Momentum = 1 EVM Block`) while scaling `MomentumsPerEpoch` `10×` (`8,640 → 86,400`) cleanly! |
| **`ZC-05`–`ZC-07` (Replay, Finality & Escrow)** | `MaxReorgDepth = 0` eliminates `zeno-executor`'s two-phase reorg buffer; `SettlementContract` ABI, `outboxRoot` proofs, and per-`(domain, asset)` conservation remain 100% intact. |
| **`ZC-09`–`ZC-10` (Role Independence & Safe Sporks)** | Zero L1 WASM/EVM execution; `10%` `D0` direct Pillar submission guarantees force-inclusion even if all `zeno-executor`s and Sentinels go offline; `Momentum v3` (`StateRootSpork`) and `Momentum v4` (`MetaDagSpork`) use strictly monotonic version numbers. |
