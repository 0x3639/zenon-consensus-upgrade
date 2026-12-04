---
id: formal-verification-and-fuzzing
title: Gates G1–G8, Bend + Lean Proofs & Fuzzing (v5)
sidebar_label: Proofs, Gates G1–G8 & Fuzzing
---

# Qualification Gates (`G1–G8`), `Bend + Lean` Proofs & Adversarial Fuzzing

Addressing Hostile Review Finding **`H17`** (*"Architectural blueprint does not qualify implementations"*) and `ZDC-MM-ER-01 §9` (`[R29]`), **no consensus profile is eligible for mainnet spork activation from paper arguments alone**. Every candidate in `0x3639/go-zenon-v1` (and `0x3639/zenon-rs`) **MUST** pass the conjunctive **8-Gate Qualification Ladder (`G1–G8`)**, extended **Bend 2.0.40 + Lean 4.34.0** proof suites, and **physical Raspberry Pi 5** WAN stress trials.

---

## 1. Conjunctive Qualification Ladder (`ZDC-MM-ER-01` Gates `G1–G8`)

| Gate | Required Deliverable & Falsifiable Pass Criterion | Target Profiles |
| :---: | :--- | :--- |
| **`G1`** | **Pinned Source Manifests & Golden Wire Vectors (`EC01`):** Exact upstream commit pins, signature domains, and byte-level golden serialization vectors across Go and Rust. | `B (Steelhead)`, `C-AS (Mahi)`, `C-PS` |
| **`G2`** | **Exhaustive Small-State Model Checking (`n = 4, 7`):** Exhaustive permutation checker covering equivocation, delayed parents, empty views (`C02`), `r+3` indirect maturity (`C01`), and `LEDGER` vs. `CONTROL(scan_id)` isolation (`HR-07`). | `B`, `C-AS`, `C-PS`, `A (neg-test)` |
| **`G3`** | **Source-Native Differential Trace Parity & `EC04` Lossless Bitmap Equivalence:** Uncompressed source-native engine and `50B` `IZ/parents/v2` bitmap codec produce **100% identical** vote traversals and canonical `LEDGER` unit digests under 15% delayed parents & competing equivocations. | `B`, `C-AS`, `C-PS` |
| **`G4`** | **Asynchronous Prefix Liveness Proof & Adversarial Scheduler (`FS0–FS6`):** Verified positive conditional wave progress `ε > 0` advancing the earliest undecided `LEDGER` prefix under adaptive leader withholding and unbounded pre-heal delays (`C03`). *(Excludes partial-sync `C-PS` alone!)* | **`B (Steelhead)`**, **`C-AS (Mahi)`** |
| **`G5`** | **Quantized Weighted Extension (`W01–W06`, `C07`, `C09`):** Verified under skewed `RFC-00` stake fixtures (`A100: k_min = 9`, `C200: k_min = 42`, `B400: k_min = 82`) for both consensus quorums, quantized `M = 512/2048` coin shares, and decoupled `2D AVID` custody rank. | **`B`**, **`C-AS`** |
| **`G6`** | **3-Horizon Crash Recovery, `EPOCH_CLOSED` Cutoff & Pin GC (`HR-01, HR-08, HR-09`):** Fault-injected `SIGKILL` before/after WAL intake, Pebble commit, `ack_persisted`, and failed-ADKG Joint-Epoch Freeze (`C08`) with `0` skipped units or double-signs. | **`B`**, **`C-AS`** |
| **`G7`** | **Serial Oracle Equivalence (`F0 == F1`) & Consumer Conformance (`ZC-01–ZC-10`):** Byte-identical `smt-v1` `StateRoot`, `ChangesHash`, `Zeno-L2` `follower.go` ordinal replay, and `1s` `ZVM` Paris Engine API derivation. | Full Integrated Node |
| **`G8`** | **Physical Raspberry Pi 5 Qualification (`WP6`):** `>= 3` active voting Pi 5 (`8 GB`) nodes in a shaped `100 Mbps` RX / `25 Mbps` TX (`<= 15 Mbps` control, `100–250 ms` RTT) WAN testbed sustaining 24h mixed load + 60m recovery within `<= 6.5 GB` RSS, `<= 150 TB/yr` SMART host writes, and `<= 12 W` DC mean power. | **Mandatory Mainnet Gate** |

---

## 2. Extended `Bend 2.0.40 + Lean 4.34.0` Proof Suites (`test/bend/`)

Building atop `go-zenon-v1`'s existing `300` Lean-checked laws and `195` witnessed mutants (`[R20]`):

1. **Suite 12 (`test/bend/dag_decider_v5/`):**
   * `direct_skip_non_vacuous` (`C02`): Proves `DirectSkip(r, L)` returns `False` on an empty local candidate set and holds iff `>= ζ_E` distinct weight at `r + 1` explicitly omits `L`, excluding `DirectCommit` in all supersets.
   * `indirect_maturity_r_plus_3` (`C01`): Proves quorum intersection between an `r + 2` certificate quorum and any valid `r' >= r + 3` vertex; witnesses the `r' == r + 2` countermodel as a caught mutant!
   * `steelhead_domain_isolation` (`HR-07`): Proves `CONTROL(scan_id)` indirect verdicts never mutate `LEDGER` output units except via deterministic `k_{j+1}` interval period selection.
2. **Suite 13 (`test/bend/adapter_and_projection_v5/`):**
   * `witness_excluded_unit_identity` (`HR-12`): Proves two distinct valid quorum witnesses over the same causal cut yield identical `SemanticDigest` and `Momentum.Hash`.
   * `canonical_subdag_author_bitmap` (`C06`): Proves `AuthorBitmap` is a pure function of `SubDAG` bytes, invariant to out-of-cut peer gossip.
   * `kahn_serial_parallel_equivalence` (`H02`): Proves Kahn `AccountHeader` min-heap execution and striped `AccountPool` commit identical post-state across arbitrary valid/invalid multi-account chains.
3. **Suite 14 (`test/bend/smt_v1_and_credits/`):**
   * `smt_v1_soundness`: Proves `VerifyProofByPath` and `VerifyAbsenceByPath` over constant-zero empty subtrees (`EmptyHash = 0`).
   * `five_state_credit_conservation` (`H12`): Proves `B_reserved + B_certified <= W_avail` across all `Reserved → Certified → Executed → Released / Expired` transitions with zero credit leaks or double-refunds.

---

## 3. Reconciled Hostile-Review Defense Summary (`v5`)

| Threat / `v4` Defect | `ZDC-FRONTIER-MM4-HR-001` ID | Normative `Momentum-Mahi v5` Defense |
| :--- | :---: | :--- |
| **Immature `r+2` Indirect Anchor & Empty-Set Skip** | `C01`, `C02` | Indirect anchors restricted to `r' >= r + 3`; `DirectSkip` requires `>= ζ_E` explicit `r + 1` non-support quorum; `v4` retained as negative-test `Profile A`. |
| **Unproved Non-Overlapping 5-Round Coin Probability** | `C03` | Replaced by **source-native `Steelhead` (`Profile B`)** + **overlapping-wave `Mahi-Mahi` (`Profile C-AS`)** with proven positive conditional wave progress `ε > 0`. |
| **`2Δ` FastPath Lost to Earlier-Sorting Equivocator** | `C04`, `C05`, `H01` | Baseline `v5` enforces **Order-Then-Execute (`F1`)**; `2Δ` observations are non-binding hints until `Package 02` durable lock proofs pass (`Regime 4` edge channels already give `1-RTT` off-chain speed!). |
| **Out-of-Cut `AuthorBitmap` Hash Split & Pre-Write Crash** | `C06`, `H03` | `AuthorBitmap` restricted strictly to `SubDAG`; `(StatePatch + NodeTree + durable_ordinal)` committed in one `Sync: true` `pebble.Batch` before `AckPersisted`. |
| **`(70,10,10,10)` Skewed-Stake Coin & Shard Collapse** | `C07`, `C09` | Quantized `M = 2,048` virtual shares align coin threshold `T_coin` with `< 1/3` stake; `2D AVID` custody uses equal-index operator slots requiring matrix rank `>= k`. |
| **Unbonded Old-Epoch DKG Fallback & Bad RS Codewords** | `C08`, `C10` | Failed ADKG triggers **Joint-Epoch Bonded Freeze** (zero unbonded key trust); `2D AVID` (`R6`) / `RedStuff` (`R5`) row-column proofs reject inconsistent codewords `(a, b, a+b+1)`. |
| **Corrupt `>2/3` Pillar Quorum Draining `BitVM2` BTC Vault** | `C12` | `BitVM2` reimbursement SNARK verifies **both** L1 `MomentumQC` **and** `Zeno-L2`'s `d_btc` `ZK_VALIDITY` SPV proof (`authorizedRelease <= burned <= provenBitcoinPoWLocks`). |
| **`4 Hz` Unix-Second Collisions in `ZVM` Engine API** | `H15`, `H16` | Internal `~350 ms` cuts coalesce via stake-weighted median into **`1.0 s` public `Momentum v4` blocks** (`TimestampUnix > parent.TimestampUnix`, `MomentumsPerEpoch = 86,400`). |
