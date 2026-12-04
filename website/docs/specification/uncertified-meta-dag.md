---
id: uncertified-meta-dag
title: "Layer 2: Asynchronous Uncertified Meta-DAG (Steelhead & Mahi-Mahi, v5)"
sidebar_label: "L2: Steelhead & Mahi-Mahi DAG"
---

# Layer 2: Reconciled Asynchronous Uncertified Meta-DAG (`Steelhead` & `Mahi-Mahi`)

**Specification ID:** `ZNN-SPEC-CONSENSUS-v5 §6`  
**Reconciliation Scope:** Implements `ZDC-MM-ER-01` (`[R29]`), `Impulse-Z §4.2` ordered-bitmap wire compression (`[R30]`), and closes `C01`, `C02`, `C03`, `C04`, `C05`, `H01`, `H04`, `H09`, and `M02`.

---

## 1. Architectural Structure: Mandatory Asynchronous Liveness Without Custom Bugs

Per Zenon's 2020 Whitepaper (`§IV-B` `[R1]`) and `ZDC-MM-ER-01` (`§1, §9.1` `[R29]`), **asynchronous liveness is mandatory**. Rather than relying on `v4`'s retired custom 5-round interleaving (`Profile A`, retained strictly as a negative-test harness), `Momentum-Mahi v5` specifies a **source-faithful asynchronous architecture** behind one unified adapter seam:

1. **Primary Engine (`Profile B` — Source-Native `Steelhead`, `arXiv:2609.30163v2` `[R31]`):**
   * Runs **two strictly isolated reading domains** (`LEDGER` and `CONTROL(scan_id)`) over one shared uncertified DAG.
   * Delivers **`3Δ` (`~350 ms` WAN) `Mysticeti-C` optimistic commits** with zero coin overhead during healthy intervals (`period k_j > 1`), and **automatically switches at interval boundaries to `period = 1` (`5Δ` `Mahi-Mahi` threshold-coin waves)** whenever an asynchronous adversary delays optimistic leaders!
2. **Guaranteed Pure-Async Fallback (`Profile C-AS` — Source-Native `Mahi-Mahi`, `arXiv:2410.08670v2` `[R6]`):**
   * Overlapping 5-round asynchronous waves (`Propose → Vote → Boost → Ack → Coin Reveal`) at constant `period = 1`. If `Profile B`'s adaptation state fails any `G1–G8` qualification gate, `Momentum-Mahi v5` ships `Profile C-AS` directly—**never** downgrading to partial-synchrony-only consensus.
3. **Qualification Sequence (`ZDC-MM-ER-01 §2, §8`):**
   * **Step 1 (`G1–G3`):** Verify unmodified source-native rules at `equal-weight n = 3f + 1` (`4, 7, 100, 199, 400`) with uncompressed ordered references.
   * **Step 2 (`G5`):** Verify the quantized virtual-share weighted extension (`§4.3.2`) across leader selection and coin reconstruction.
   * **Step 3 (`EC04`):** Enable the **lossless `50B` Ordered Parent Bitmap Codec (`§2`)**, proving byte-for-byte reconstruction of the exact source-ordered parent list!

---

## 2. Lossless Ordered Compact-Dense Vertex Codec (`H09` Fix)

To drop `N = 400, 4 Hz` control traffic from `177–222 Mbps` down to **`0.75 Mbps` (`N=100`) – `3.55 Mbps` (`N=400`)** while preserving exact source vote-traversal semantics (where parent ordering resolves equivocation votes `[R27, R30 §4.2]`):

```protobuf
syntax = "proto3";
package znn.dag.v1;

message CompactDagVertexProto {
  // 96-byte fixed authenticated header prefix:
  uint32 network_id = 1;           // ChainIdentifier (1 = Alphanet)
  uint64 epoch = 2;
  uint64 round = 3;                // 0-indexed canonical round r >= 0 (H04 fixed!)
  uint32 authority_index = 4;      // u16 canonical index in CommitteeManifest(epoch)
  uint32 semantic_version = 5;     // 5 (Profile B Steelhead) or 6 (Profile C-AS Mahi)
  uint64 timestamp_unix_ms = 6;
  bytes payload_batches_root = 7;  // 32B Merkle root over possessed WorkerBatch digests
  bytes committee_hash = 8;        // 32B SHA-256 of Epoch CommitteeManifest

  // Lossless Compact Ancestry (reconstructs exact source-ordered VertexRef list!):
  uint32 order_mode = 9;           // 0 = Regular increasing index; 1 = Ordered exception (unicast MAP_REPLY)
  bytes strong_parent_bitmap = 10; // ceil(N / 8) bytes MSB-first (13B at N=100; 50B at N=400)
  bytes ordered_parent_root = 11;  // 32B: H("IZ/parents/v2", count || source_ordered (u16 idx, 32B digest)[])
  bytes reference_order_root = 12; // 32B: H("IZ/reforder/v2", ref_count || (kind, pos)[])
  repeated bytes weak_links = 13;  // Source-ordered 32B digests for rounds r' < r - 1

  // Asynchronous Common Coin Share (populated ONLY on scheduled coin reveal rounds):
  bytes coin_share_bls_sig = 14;   // 96B BLS12-381 G2 virtual-share bundle (empty on non-coin rounds)

  bytes vertex_id = 15;            // 32B domain-separated semantic digest
  bytes ed25519_signature = 16;    // 64B single-author Ed25519 signature
}
```

### 2.1 Deterministic Decode, Quarantine & Clock Rules (`H04`, `M02` Fixes)
1. **Single Canonical Round Indexing (`H04` Fix):** Rounds are **0-indexed integers `r ∈ {0, 1, 2, ...}`** everywhere in wire messages, coin domains, and prose (`r = 0` is the unique epoch genesis root binding `EpochTerminalDescriptor(E - 1)`). Wave `w` in pure `Mahi-Mahi` (`Profile C-AS`) spans `{r .. r + 4}` with coin reveal strictly at `r + 4` over `"ZNN/coin/v5" || ChainId || Epoch || RevealRound`.
2. **Exact Reconstruction Without Guessing (`EC04`):** In `order_mode == 0` (`> 99%` steady-state), a receiver with unique local `(r - 1)` vertices for each set bit in `strong_parent_bitmap` reconstructs the exact `ParentEntry[]` list and verifies `ordered_parent_root` and `reference_order_root` before running the unmodified source engine! If any parent is missing or `order_mode == 1` (equivocation ordering exception), the vertex enters `PendingParents` and pulls an authenticated unicast `MAP_REPLY` inside **Protected `Class 0` Recovery (`2–6 Mbps` reserved floor)**. A node **MUST NEVER** vote on a guessed parent mapping!
3. **Deterministic Future-Timestamp Quarantine (`M02` Fix):** If `v.timestamp_unix_ms > LocalClockMs() + 2000` (within `<= +30,000 ms` sanity ceiling), `v` **MUST** be placed in a bounded `FutureTimestampQuarantine` heap and deterministically promoted to `Received` once `LocalClockMs() + 2000 >= v.timestamp_unix_ms`. Temporary clock skew **MUST NEVER** permanently blacklist a valid `vertex_id`!

---

## 3. Reconciled Commit & Adaptation Rules (`C01`, `C02`, `C03` Fixes)

### 3.1 Optimistic `Mysticeti-C` Rules With Repaired Maturity & Blame (`C01`, `C02`, `LiDO-DAG`)
Within `Steelhead` `LEDGER` optimistic slots (and `Profile C-PS` control):
* **Support (`Supports(u, v)`):** Round `r + 1` vertex `u` supports candidate `v = (r, L)` iff `v` is the **first** vertex by `L` encountered in `u`'s canonical reference-order traversal (`[R4, R30]`).
* **Certificate (`HasCert(x, v)` at `r + 2`):** `x` at round `r + 2` causally references `>= ζ_E` distinct weight of `r + 1` vertices satisfying `Supports(u, v)`.
* **Direct Commit (`3Δ`):** Slot `(r, L)` decides `COMMIT(v)` when `>= ζ_E` distinct weight at round `r + 2` satisfies `HasCert(x, v)`.
* **Repaired Slot-Level `DirectSkip` (`C02` Fix — Zero Empty-Set Vacuity!):** Slot `(r, L)` decides `SKIP` **only** when `>= ζ_E` distinct weight of valid round-`r + 1` vertices carry **explicit negative evidence** (i.e., their verified `r - 1 → r` parent traversal contains **zero** valid round-`r` vertex authored by `L`, or split equivocation support proves `< W_E - ζ_E + 1` remaining uncast weight makes `>= ζ_E` support for *any* `v` of `L` mathematically impossible!). Silence or `KnownCandidates == ∅` **NEVER** triggers `SKIP`!
* **Repaired Indirect Maturity Offset (`C01` Fix):** Indirect evaluation of an undecided slot `(r, L)` searches the earliest subsequent non-skipped committed anchor `v'` at round **`r' >= r + 3`** (strictly `> r + 2`, never `r + 2`!), because quorum intersection with an `r + 2` certificate quorum is guaranteed only starting at `r + 3`. An undecided intermediate anchor blocks indirect resolution until resolved (`[R30 §4.4]`).
* **`LiDO-DAG` Round-Jump Guard (`IEEE S&P '26` `[R34]`):** On observing `>= ζ_E` vertices at `r > curr_round`, scan `j ∈ [curr_round .. r - 1]` and emit an intermediate vertex wherever `j >= 3` and slot `j - 2` is still `UNDECIDED` before advancing to `r`.

### 3.2 `Steelhead` Shared-DAG Asynchronous Adaptation (`C03` Fix, `ZDC-MM-ER-01 §7`)
Instead of `v4`'s unproved non-overlapping 5-round hybrid (`C03`), `Profile B` implements **source-native `Steelhead` (`arXiv:2609.30163v2 §§4.1–4.4, Algorithm 3` `[R31]`)**:
1. **Epoch Partitioned Into Adaptation Intervals `j = 0, 1, 2, ...`:** Each interval `j` has an agreed period `k_j ∈ {1, 2, 4, 8}` (`k_0 = 4` default: 3 optimistic `Mysticeti-C` rounds per 1 asynchronous `Mahi-Mahi` coin round).
2. **Disjoint `CONTROL(scan_id = j)` Asynchronous Scan:**
   * Evaluates asynchronous Mahi-Mahi control anchors inside interval `j` (using `k_j` inside the interval and `maxPeriod` above its boundary) to locate the **first committed control pivot** after resolving prior control slots.
   * `CONTROL(scan_id)` **never** emits `Momentum` transactions; indirect differences between `LEDGER` and `CONTROL(scan_id)` are legal by construction (`HR-07`).
3. **Guaranteed Asynchronous Fallback (`k_{j+1} = 1`):**
   * When the pivot's causal window shows **zero advancement of the agreed `LEDGER` cursor** (e.g., an adaptive BGP/DDoS attacker delayed every optimistic leader!), `Steelhead` deterministically sets **`k_{j+1} = 1`** (pure overlapping-wave `Mahi-Mahi` asynchronous common-coin commits!) at the start of interval `j + 1`!
   * Under overlapping `Mahi-Mahi` waves (`[R6 Appendix C]`), every wave has strictly positive conditional probability `ε > 0` of advancing the decided `LEDGER` prefix given all pre-coin history `H`, driving multi-wave stall probability `<= (1 - ε)^m → 0` as `m → ∞` without wall-clock assumptions!

---

## 4. Baseline Order-Then-Execute (`F1`) vs. Phase-Gated `2Δ` FastPath (`F3`) (`C04`, `C05`, `H01` Fix)

Addressing Critical Findings **`C04`**, **`C05`**, and **`H01`**:
* **Normative Baseline (`Stage 2 Mainnet`):** `Momentum-Mahi v5` uses **Order-Then-Execute (`F1`)** exclusively for canonical state mutations. `2Δ` summary observations (`IsFastPathObserved`) are **advisory pre-confirmation hints only** and **MUST NOT** authorize irreversible balance spends or cross-chain releases! This completely eliminates the `C04` equivocating-sort counterexample, `C05` unvalidated-summary hazard, and `H01` cross-epoch lock loss.
* **Future Edge-Acceleration Gate (`F3`, `Package 02` Research Track):** Persistent `2Δ` account-chain FastPath may only be proposed in a later spork if it proves: (1) state-pinned balance/Plasma/acknowledgment locks, (2) an explicit on-DAG `FastPathCert` carried in vertex payloads that overrides `(round, author)` tie-breaks in `Algorithm 1`, and (3) certified lock transfer in `EpochTerminalDescriptor`. *(Meanwhile, **Regime 4 Edge Channels** already achieve `1-RTT` `10–50 ms` off-chain finality today without `F3`!)*
