---
id: uncertified-meta-dag
title: "Layer 2: Uncertified Meta-DAG, 2Δ FastPath & 3Δ/5Δ Commit"
sidebar_label: "L2: Meta-DAG & Proofs"
---

# Layer 2: The Momentum-Mahi Dual-Path Uncertified Meta-DAG

**Specification ID:** `ZNN-SPEC-CONSENSUS-v4 §6`

---

## 1. Uncertified `DagVertex` Schema & Structural Validity

During epoch `E`, Pillars construct an **uncertified structured DAG** `G_E = (V_E, E_E)` indexed by discrete rounds `r ∈ {1, 2, ...}`. Each active Pillar `P_i ∈ P_E` authors **at most one** vertex `v = (r, P_i)` per round `r`.

```protobuf
syntax = "proto3";
package znn.dag.v1;

import "batch.proto";

message VertexRefProto {
  uint64 round = 1;
  bytes author = 2;              // 20-byte Pillar producer address
  bytes vertex_hash = 3;         // 32-byte SHA3-256 digest
}

message DagVertexProto {
  uint32 version = 1;            // 1
  uint64 chain_identifier = 2;
  uint64 epoch = 3;
  uint64 round = 4;              // r >= 1
  bytes author = 5;              // 20-byte Pillar producer address P_i
  repeated VertexRefProto parents = 6;
  repeated BatchCertificateProto batches = 7;
  uint64 timestamp_unix_ms = 8;  // Monotonic millisecond timestamp
  bytes coin_share_bls_sig = 9;  // 96B BLS threshold share ONLY when (r mod 5 == 4); empty otherwise
  bytes vertex_hash = 10;        // 32B SHA3-256 over canonical fields 1..9
  bytes ed25519_signature = 11;  // 64B single-author Ed25519 signature (NO 2f+1 QC!)
}
```

### 1.1 Normative Vertex Acceptance Rules
A node **MUST** accept `v = (r, P_i)` into `G_E` iff **all** of the following hold:
1. **Valid Author & Signature:** `P_i ∈ P_E`, `vertex_hash` matches canonical `SHA3-256(fields 1..9)`, and `ed25519_signature` verifies under `P_i`'s producing public key.
2. **Causal Completeness:** Every parent `u ∈ v.parents` is already present and valid in `G_E`. If any parent is missing, `v` is placed in a bounded quarantine buffer (`<= 4 MiB` per peer) and triggers lazy ancestor retrieval over `/znn/dag-sync/1.0.0`.
3. **Round & Quorum Parent Rules:**
   * For `r == 1`: `v.parents` contains exactly 1 reference to the finalized Virtual Momentum closing epoch `E - 1`.
   * For `r > 1`:
     * Every `u ∈ v.parents` satisfies `1 <= u.round < r`, and **no two entries in `v.parents` share the same `(u.round, u.author)`**.
     * **Self-Parent First:** `v.parents[0]` **MUST** be `P_i`'s own vertex at round `r - 1` (enforcing a strict linear chain per honest Pillar).
     * **Strong Quorum Parents:** Let `StrongParents(v) = { u ∈ v.parents | u.round == r - 1 }`. The total stake weight of `StrongParents(v)` **MUST** satisfy `Weight(StrongParents(v)) >= ζ_E`.
     * **Weak Links (Mahi-Mahi Liveness Rule):** `v.parents` **MAY** include weak links to vertices at rounds `r' < r - 1` not yet causally reachable via `StrongParents(v)`, pulling delayed honest vertices into committed history without stalling round advancement.
4. **Monotonic Median Timestamp:** `v.timestamp_unix_ms >= MedianTimestamp(StrongParents(v))` and `v.timestamp_unix_ms <= LocalClockMs() + 5000`.
5. **Wave Coin Share (`r mod 5 == 4` Only):** Let wave index `w = floor((r - 1) / 5)` for 1-indexed waves `{5w + 1 .. 5w + 5}` (or 0-indexed `{5w .. 5w + 4}`; throughout this spec we use 1-indexed rounds where `r = 5w + 5`, i.e., every 5th round `r ∈ {5, 10, 15, ...}`, is the Coin Reveal round for wave `w = (r / 5) - 1` whose wave anchor round is `r_anchor = 5w + 1`). At `r = 5w + 5`, `coin_share_bls_sig` **MUST** be a valid `96-byte BLS12-381` threshold signature share over:
   ```text
   coinMsg(E, w) = SHA3-256("ZNN_MAHI_COIN_V1" || be_u64(ChainIdentifier) || be_u64(E) || be_u64(w))
   ```
   For `r mod 5 != 0`, `coin_share_bls_sig` **MUST** be empty (`0` bytes).

---

## 2. Clockless Asynchronous Round Progression

An honest Pillar `P_i` at round `r - 1` advances to round `r` and broadcasts `(r, P_i)` as soon as:
1. `P_i` holds valid vertices at round `r - 1` with total stake `>= ζ_E` (including `(r - 1, P_i)`), **AND**
2. Either:
   * `(r - 1)` is a Mahi-Mahi retrospective coin round (`(r - 1) mod 5 == 1`) → **advance immediately (`0 ms` wait)**, **OR**
   * `P_i` has already received all `k_opt = 3` deterministic optimistic anchor vertices of round `r - 1`, **OR**
   * A strictly bounded local **Optimistic Grace Cap** `δ_opt = 75 ms` has elapsed since reaching `ζ_E` stake at round `r - 1`.
3. When zero uncommitted batches exist locally and no uncertified vertices await voting, round emission paces at `MinIdleRoundMs = 100 ms`; whenever `>= 1` transaction is pending, rounds advance immediately at wire speed.

:::tip Why `δ_opt = 75 ms` Preserves Full Asynchronous Liveness
Unlike partial-synchrony protocols whose view-change timeouts grow exponentially (`1s → 2s → 4s → ...`) and must exceed unknown network delay `Δ` to make progress, `δ_opt = 75 ms` is a **constant local ceiling**, never a liveness dependency. Even if `Δ = 30 seconds` across a transoceanic partition, rounds advance as soon as `ζ_E` messages arrive (`+ <= 75 ms`), and Mahi-Mahi's coin commits without requiring *any* timer calibration.
:::

---

## 3. Equivocation Defense Without Reliable Broadcast

Because vertices carry no upfront `2f + 1` QC, a Byzantine Pillar `P_byz` may sign two distinct vertices `v_1 != v_2` at `(r, P_byz)`:
1. **First-Seen Parent Policy:** Each honest Pillar references at most the *first* valid vertex it receives for `(r, P_byz)` as a direct parent, but still downloads and stores `v_2` if `v_2` is referenced transitively by another Pillar's valid vertex (guaranteeing identical causal sub-DAG reconstruction across all honest nodes).
2. **Hash-Bound Voting:** Every support, certificate, and skip predicate binds to `(r, P, vertex_hash)`, never merely `(r, P)`. By Quorum Intersection, `v_1` and `v_2` **cannot** both achieve `>= ζ_E` support in round `r + 1`.
3. **Succinct Slashing / Epoch Ejection:** Any pair `(v_1, v_2)` with `v_1.round == v_2.round`, `v_1.author == v_2.author`, and `v_1.vertex_hash != v_2.vertex_hash` forms a self-verifying `EquivocationProof` submitted to `PillarContract`, forfeiting `100%` of `P_byz`'s epoch rewards and ejecting `P_byz` from `P_{E+1}`.

---

## 4. Lane A: Block-Lattice Woven FastPath (`2Δ ≈ 200 ms`)

User account-chain blocks (`UserSend`, `UserReceive` where `!IsEmbeddedAddress(Address)`) mutate only `AccountStore(Address)`. Consensus needs only guarantee **height uniqueness**: at most one `block_hash` can ever finalize at `(Address, Height)`.

### 4.1 Implicit FastPath Vote & Certification Predicate
Let vertex `v = (r, P_i)` contain a `BlockSummaryProto` for `b = (Address, Height, Hash)`.

* **Implicit Vote (`VotesFor(u, b)`):** A vertex `u = (r + 1, P_j)` implicitly votes for `b` iff:
  1. `v ∈ StrongParents(u)`, **AND**
  2. Nowhere in the causal history of `u` (at rounds `<= r + 1`, including `u` itself) does there exist a `BlockSummaryProto` `(Address, Height, Hash')` with `Hash' != Hash`.
* **FastPath Certification (`IsFastPathCertified(G_E, b)`):** Block `b` in `v = (r, P_i)` is **FastPath-Certified** as soon as the set of round-`(r + 1)` vertices voting for `b` reaches supermajority stake:
  ```text
  Weight({ P_j | exists u = (r + 1, P_j) in G_E such that VotesFor(u, b) }) >= ζ_E
  ```

### 4.2 Formal Safety & Persistence Proofs

* **Theorem 1 (FastPath Non-Equivocation Under Full Asynchrony):** *Under `W_byz <= F_E`, two conflicting user blocks `b_1 = (A, h, H_1)` and `b_2 = (A, h, H_2)` (`H_1 != H_2`) can never both satisfy `IsFastPathCertified`, even on different honest nodes.*
  * **Proof:** Suppose `b_1` gathers voting quorum `Q_1` (`Weight >= ζ_E`) at round `r_1 + 1` and `b_2` gathers `Q_2` (`Weight >= ζ_E`) at round `r_2 + 1` (`r_1 <= r_2`). By Quorum Intersection, `Q_1 ∩ Q_2` contains an honest Pillar `P_h`. Because `P_h` enforces linear self-parenting `(r_1 + 1, P_h) -> ... -> (r_2 + 1, P_h)`, `b_1` lies in the causal history of `(r_2 + 1, P_h)`, falsifying Condition 2 of `VotesFor((r_2 + 1, P_h), b_2)`. Contradiction. ∎
* **Theorem 2 (Guaranteed Virtual Momentum Inclusion):** *Every FastPath-certified block `b` at round `r` is guaranteed to be included in the next committed Virtual Momentum whose anchor has round `>= r + 2`.*
  * **Proof:** Every valid vertex at round `r + 2` references `>= ζ_E` strong parents from round `r + 1`, intersecting `Q_1` in at least one honest voter `u` that references `v` (containing `b`). By induction, every vertex at every round `>= r + 2`—including the next committed wave anchor—causally contains `b`, and `b` precedes any conflicting `b'` in topological round order. ∎

### 4.3 Immediate Pipelined `Send → Receive` (`~350–400 ms` End-to-End)
As soon as Alice's `UserSend` `s` satisfies `IsFastPathCertified` (`2Δ ≈ 200 ms`), Bob's wallet/Sentry **MAY** immediately construct and submit `UserReceive` referencing `FromBlockHash = s.Hash` in round `r + 2`—eliminating the legacy 10–20 second Momentum wait!

---

## 5. Lane B: Hybrid Mysticeti-C (`3Δ`) + Mahi-Mahi (`5Δ`) Total Order

Shared-state transitions (calls to Embedded Contracts and Project Zeno `Settlement`) require a single deterministic total order. Rounds in epoch `E` are grouped into **5-round waves** `w = 0, 1, 2, ...` covering rounds `{5w + 1, 5w + 2, 5w + 3, 5w + 4, 5w + 5}`:

```mermaid
flowchart LR
    R1["Round 5w+1<br/>Mahi Coin Propose<br/>(Leaders hidden!)"] --> R2["Round 5w+2<br/>Coin Vote +<br/>Opt Anchors L_1..3"]
    R2 --> R3["Round 5w+3<br/>Coin Boost +<br/>Opt Anchors L_1..3"]
    R3 --> R4["Round 5w+4<br/>Coin Ack +<br/>Opt Anchors L_1..3"]
    R4 --> R5["Round 5w+5<br/>BLS Coin Reveal!<br/>Retrospective C_1..3"]
```

1. **Optimistic Anchor Slots (Rounds `5w + 2, 5w + 3, 5w + 4`, plus `5w + 5`):** Each of these rounds assigns `k_opt = 3` deterministic stake-weighted anchor slots `(L_{r,1}, L_{r,2}, L_{r,3})` derived from `SHA3-256(EpochSeed_E || r)`.
2. **Mahi-Mahi Retrospective Coin Anchor Slots (Round `r_w = 5w + 1`, Revealed at `5w + 5`):** At round `5w + 5`, once `>= η_E = F_E + 1` valid `coin_share_bls_sig` shares arrive, every node reconstructs the unique threshold signature `Σ_w` and derives:
   ```text
   Coin_w = SHA3-256(Σ_w)
   ```
   `Coin_w` deterministically selects `k_async = 3` stake-weighted distinct wave leaders `(C_{w,1}, C_{w,2}, C_{w,3})` for round `5w + 1`!

### 5.1 Unified Slot Sequence & Decision Rules
All anchor slots `(r_m, P_m)` are ordered chronologically into one global slot list `S = (S_1, S_2, ...)`. Each slot evaluates to `{COMMIT(v), SKIP, UNDECIDED}`:

* **Support (`Supports(u, v)`):** Vertex `u` at `r + 1` supports `v = (r, P)` iff `v ∈ StrongParents(u)` and `u` has no equivocating `(r, P, H')` in its causal history.
* **Implicit Certificate (`HasCert(x, v)` for `x` at round `>= r + 2`):** `x`'s causal history contains `>= ζ_E` stake of round-`(r + 1)` vertices that `Supports(u, v)`.
* **Rule A — Direct Optimistic Commit (`3Δ` from `r`):** Slot `S_m = (r, P)` decides `COMMIT(v)` if `G_E` contains `>= ζ_E` stake of vertices at round `r + 2` satisfying `HasCert(x, v)`.
* **Rule B — Direct Skip (`2Δ` from `r`):** Slot `S_m = (r, P)` decides `SKIP` if for every known candidate `v` at `(r, P)`, `G_E` contains `>= ζ_E` stake of vertices at round `r + 1` that do **not** satisfy `Supports(u, v)` (making `HasCert` impossible forever by Quorum Intersection).
* **Rule C — Mahi-Mahi Boosted Wave Commit (`5Δ`, for Coin Slots at `r_w = 5w + 1`):**
  * A vertex `b` at `5w + 3` **boosts** `v = (5w + 1, P)` if `b` sees `>= ζ_E` support at `5w + 2` (i.e., `HasCert(b, v)`).
  * A vertex `a` at `5w + 4` **acknowledges** `v` if `a` references `>= ζ_E` boosters at `5w + 3`.
  * Once `Coin_w` reveals `C_{w,j}` at `5w + 5`: if `>= ζ_E` stake at `5w + 4` acknowledges `v = (5w + 1, C_{w,j})` (or Rule A already holds at `5w + 3`), decide `COMMIT(v)`; if `>= ζ_E` stake at `5w + 3` fails `HasCert`, decide `SKIP`.
* **Rule D — Recursive Indirect Decision Rule (Unifying `3Δ` & `5Δ` Safely):**
  * Evaluate slots from newest decided anchors downward. If `S_m = (r, P)` is `UNDECIDED`, find the **earliest subsequent slot** `S_{m'}` (`m' > m`, `r' >= r + 2`) already decided as `COMMIT(v')`:
    * If `v'` has a causal path from *any* vertex `x` satisfying `HasCert(x, v)`: decide `S_m = COMMIT(v)`.
    * Otherwise: decide `S_m = SKIP`.

### 5.2 Proof of Mutual Safety & Unconditional Asynchronous Liveness

1. **Agreement (Zero Split-Brain Between `3Δ` and `5Δ`):** Suppose honest Node 1 decides `S_m = COMMIT(v)` directly (via Rule A at `r + 2` or Rule C at `5w + 4`). Then `>= ζ_E` stake at `r + 2` (or `5w + 4`) holds a certificate `HasCert(x, v)`. By Quorum Intersection, **every** valid vertex at all rounds `>= r + 3` (or `>= 5w + 5`)—and hence the earliest subsequent committed anchor `v'` on any honest Node 2—**must** causally reference at least one honest certificate holder `x`! Thus Rule B (`DirectSkip`) can never hold on Node 2, and Rule D (`Indirect`) on Node 2 is forced to decide `COMMIT(v)`.
2. **Asynchronous Liveness (`O(1)` Expected Latency Under Attack):** Even if an adaptive asynchronous adversary delays 100% of pre-known optimistic leaders `L_{r,j}` into `DirectSkip`, the adversary has `< η_E` BLS key shares and **zero information** about `Coin_w` until at least one honest Pillar has already entered round `5w + 5` (locking `5w + 4` causal edges). Because every `5w + 3` vertex certifies `>= 2/3` of round-`(5w + 1)` stake, `Coin_w` hits a certified anchor at `(5w + 1, C_{w,j})` with probability `>= 2/3` per leader slot (`> 95%` across 3 multi-leader coin slots per wave!), committing the entire causal backlog every ~650 ms.
