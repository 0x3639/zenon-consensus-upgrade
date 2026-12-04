---
id: virtual-momentum-projection
title: "Layer 3: Engine-Neutral Adapter, 1s Momentums & Wire Schemas (v5)"
sidebar_label: "L3: Adapter, 1s Momentums & Schemas"
---

# Layer 3: Engine-Neutral Adapter (`ZDC-MM-ER-01`), `1s` Virtual Momentums & Schemas

**Specification ID:** `ZNN-SPEC-CONSENSUS-v5 §7`  
**Reconciliation Scope:** Implements `ZDC-MM-ER-01 §3` (`HR-01` through `HR-12` `[R29]`), `Impulse-Z` weighted-median `PublicCut` timestamps (`[R30]`), exact `Zeno-L2` `Momentum v3` parity (`[R36, R37]`), and closes `C06`, `H02`, `H03`, `H15`, and `H16`.

---

## 1. Three-Horizon Engine-Neutral Adapter Contract (`ZDC-MM-ER-01 §3.2–3.8`)

To ensure overlapping-wave protocols (`Mahi-Mahi`), dual-domain protocols (`Steelhead` `LEDGER` vs. `CONTROL(scan_id)`), and future sparse protocols (`Bluestreak`) never invent fake integer `SKIP` slots or lose state across crashes (`HR-01..HR-12`), `go-zenon-v1` replaces the flat `Slot` array with **five strict engine-neutral methods**:

```text
1. ingest(native_bytes)           // Durable intake into WAL journal; callable even while execution stalls
2. native_progress()              // Typed events tagged LEDGER or CONTROL(scan_id); disjoint namespaces!
3. derive_next(state, cursor)     // Pure function -> CanonicalOutputUnit | PENDING(missing_deps)
4. drain_prefix()                 // Stages contiguous LEDGER units after durable ExecutedCursor
5. ack_persisted(cursor, digest)  // Advances ONLY after atomic Pebble commit of state + NodeTree!
```

### 1.1 Five Mandatory Adapter Safety Invariants (`HR-01, HR-08, HR-10, HR-12`)
1. **Witness-Excluded Semantic Identity (`HR-12`):** Two honest Pillars can hold *different* valid quorum certificate subsets proving the *exact same* committed `LEDGER` cut. Therefore, `unit_semantic_digest` hashes `(namespace, epoch, ordinal, prev_digest, ordered_vertex_ids, payload_batch_digests)` and **excludes** non-unique `witness_envelope` bytes!
2. **Three-Horizon Atomic Persistence (`H03` & `HR-01` Fix):** Nodes track `ordered_ordinal >= staged_ordinal >= durable_executed_ordinal` separately. Vertices are **never** marked durably consumed in memory before `StatePatch + NodeTree + durable_executed_ordinal` commit together in **one atomic `pebble.Batch` (`Sync: true`)**! On crash/restart, `recover(checkpoint, journal, archive)` replays all undecided vertices, active `Steelhead` `CONTROL(scan_id)` intervals, and unacknowledged output units—entering `RECOVERY_BLOCKED` (halting signing) if required journal/archive bytes are missing.
3. **Object-Level Pin GC (`HR-08`):** DAG `round` numbers and `Momentum` `height`s are never compared directly (`min(round, height)` is forbidden); objects are garbage-collected only when zero unconsumed cuts, active `CONTROL` windows, `Zeno-L2` source-Send lookbacks, or reader pins reference them **and** `ManifestV1` archive replacement is verified.
4. **Protected Recovery Pool (`HR-10`):** `Class 0` RAM, CPU, I/O, and `2–6 Mbps` bandwidth reservations are isolated for missing-parent `MAP_REPLY`, batch repair, and coin shares so ordinary user spam can never deadlock consensus recovery.

---

## 2. `1-Second` Public `Momentum` Cadence (`H15` & `H16` Resolution)

Internal `Steelhead` / `Mahi-Mahi` `LEDGER` cuts commit every **`~250–650 ms`**, providing sub-second BFT pre-confirmation (`ledger.getCommittedCutStatus`). However, emitting `4 Hz` public `Momentum`s with integer Unix-second timestamps breaks two ecosystem invariants:
* **`H16` (`ZVM` Paris Engine API):** Standard Ethereum execution clients require `payloadAttributes.timestamp > head.timestamp` in **strict integer Unix seconds** (`-38003` on duplicates `[R27]`). Four `250 ms` Momentums in one second collide!
* **`H15` (`Zeno-L2` Height Windows & Epoch Constants):** Unscaled sub-second heights shrink `DeploymentExpiryWindow` and `MomentumsPerEpoch` unexpectedly.

### Normative `PublicCut` Coalescing & Weighted-Median Timestamp Rule
1. **Coalesced `1.0 s` Public `Momentum v4` Projection:** The projector coalesces contiguous committed `LEDGER` output units into at most **one public `Momentum v4` per integer Unix second**:
   * Compute `t_med_ms = StakeWeightedLowerMedian({ u.timestamp_unix_ms | u ∈ Cut_Anchors })` (`[R30 Appendix B]`).
   * Emit a new public `Momentum v4` with `TimestampUnix = floor(t_med_ms / 1000)` as soon as `floor(t_med_ms / 1000) >= parentMomentum.TimestampUnix + 1`!
   * **Strict Monotonicity Guaranteed:** Every public `Momentum v4` has **`TimestampUnix > parentMomentum.TimestampUnix`** in standard integer Unix seconds (`100%` drop-in compatible with `ZVM` Paris Engine API without synthetic clock lead!).
2. **Deterministic `10×` Epoch Height Scaling (`MetaDagSpork`):** Because public cadence shifts cleanly from `10 s` to `1 s`, `MomentumsPerEpoch` scales `10×` (`8,640 → 86,400` heights = `24 hours`), preserving exact wall-clock durations for Pillar rewards, staking locks, and `Zeno-L2` `WithdrawalDelayMin` / `DeploymentExpiryWindow`!

---

## 3. Algorithm 1: Serial-Equivalent `ProjectVirtualMomentum` (`C06`, `H02` Fixes)

```text
ALGORITHM 1: ProjectVirtualMomentum(parentStore, coalescedUnits[], nextHeight) -> DetailedMomentum (v4)
-------------------------------------------------------------------------------------------------------
1. CANONICAL SUB-DAG & CANONICAL-ONLY AUTHOR BITMAP (FIXES C06!):
   SubDAG = concatenation of u in coalescedUnits[].ordered_vertices (already deduplicated in causal order)
   // C06 FIX: Equivocation check inspects ONLY vertices & signed EquivocationProofs INSIDE SubDAG!
   // Local out-of-cut gossip MUST NEVER influence authorBits or Momentum.Hash!
   equivAuthors = { a | exists u1 != u2 in SubDAG with u1.round == u2.round and u1.author == a }
                  union { proof.author | proof in SubDAG.embedded_equivocation_proofs }
   authorBits   = CanonicalBitset({ u.author | u in SubDAG and u.author not in equivAuthors })

2. DEDUPLICATE & CONTIGUITY FILTER:
   Extract possessed VerifiedWorkerBatches in exact SubDAG order; keep first b per (b.Address, b.Height)
   not yet confirmed in parentStore; retain contiguous per-Address height prefixes with valid W_ack.

3. KAHN CAUSAL TOPOLOGICAL ORDERING & SERIAL ORACLE EQUIVALENCE (FIXES H02!):
   Build DAG D = (V_cand, E_dep) over intra-account (h -> h+1) and cross-account (Send -> Receive) edges.
   Pop ReadyQueue in canonical 60-byte AccountHeader.Bytes() min-heap order.
   // H02 INVARIANT: Parallel 256-striped AccountPool (F1) MUST produce byte-identical StatePatch,
   // ChangesHash, StateRoot, rejection set, Plasma state, and Zeno Settlement ordinals to Serial Oracle F0!
   Apply valid user blocks onto stagedOverlay; deterministically exclude failed blocks & dependents.

4. DETERMINISTIC EMBEDDED CONTRACT AUTO-RECEIVE (INCLUDING SETTLEMENT #13):
   For each contractAddr in CanonicalEmbeddedAddresses[0..12]:
     Execute bounded auto-receives & Update cranks deterministically at TimestampUnix.

5. ATOMIC PEBBLE COMMIT (FIXES H03!):
   Compute ChangesHash, fold smt-v1 StateRoot, assemble Momentum v4, and commit
   (Momentum v4 + AccountBlocks + StatePatch + NodeTree + durable_executed_ordinal)
   in ONE atomic pebble.Batch(Sync: true) BEFORE calling adapter.ack_persisted()!
```

---

## 4. Exact Wire Schemas (`Momentum v3` `Zeno-L2` Parity & `Momentum v4`)

### 4.1 Preserving Legacy Protobuf Types & `Zeno-L2` `Momentum v3` (`Stage 1`)
Addressing the `Frontier` `RFC-05` reconciliation finding (`[R26 line 2054]`):
* **`Momentum Version = 3` (`StateRootSpork`)** is **100% identical** to [`digitalSloth/go-zenon/chain/nom/momentum.go`](https://github.com/digitalSloth/go-zenon/blob/2835c436b197fece5c76adf4ba8dc1decca2e3ea/chain/nom/momentum.go): it appends raw `StateRoot[32]` (`208-byte` `ComputeHash()` preimage) and preserves nested `HashProto` / `AddressProto` messages on legacy protobuf tags `3`, `4`, and `9`!
* **`Momentum Version = 4` (`MetaDagSpork`)** adds the Meta-DAG anchor & `MomentumQC` seal fields at tags `15..19` without reinterpreting `Version = 3`:

```protobuf
message MomentumQCProto {
  uint64 epoch = 1;
  bytes signer_bitmap = 2;             // Active P_E bitset (>= ζ_E stake)
  bytes agg_bls_signature = 3;         // 96B aggregated BLS12-381 G2 seal over Momentum.Hash
  bytes frost_schnorr_sig = 4;         // Optional 64B BIP-340 Schnorr sig on BTC checkpoint heights
}

message MomentumProto {
  uint64 version = 1;                  // 1=Origin, 2=DynamicPlasma, 3=StateRootSpork (Zeno-L2), 4=MetaDagSpork
  uint64 chain_identifier = 2;
  HashProto hash = 3;                  // Preserves legacy nested HashProto!
  HashProto previous_hash = 4;         // Preserves legacy nested HashProto!
  uint64 height = 5;
  uint64 timestamp = 6;                // Strict integer Unix seconds (ZVM Engine API safe!)
  bytes data = 7;
  repeated AccountHeaderProto content = 8;
  HashProto changes_hash = 9;          // Preserves legacy nested HashProto!
  bytes public_key = 10;               // Populated in v1..v3; empty in v4
  bytes signature = 11;                // Populated in v1..v3; empty in v4
  uint64 next_fusion_price = 12;       // v2+
  uint64 next_work_price = 13;         // v2+

  // Version = 3 (Stage 1 — StateRootSpork, byte-identical to Zeno-L2 / digitalSloth):
  HashProto state_root = 14;           // 32B frozen smt-v1 SHA3-256 Sparse Merkle Tree root

  // Version = 4 (Stage 2 — MetaDagSpork, Momentum-Mahi v5):
  uint64 dag_epoch = 15;
  uint64 terminal_unit_ordinal = 16;   // Canonical LEDGER output unit ordinal
  HashProto unit_semantic_digest = 17; // 32B witness-excluded semantic cut digest (HR-12)
  bytes author_bitmap = 18;            // SubDAG-canonical participating Pillars (C06)
  MomentumQCProto seal_qc = 19;        // Seal outside ComputeHash(), verified by VerifySeal
}
```

### 4.2 `AccountBlock` v2 & `Equi-X` Feeless Client PoW (`internal/pow`)
Unchanged from `v4`: under `EquiXSpork` (`AccountBlock.Version == 2`), `Nonce` (`24 B` when unfused: `8 B` salt + `16 B` `Equi-X` solution `[R7, R8]`) verifies in **`~50 µs` (`2 MiB` scratchpad)**, enabling Raspberry Pi 5 Pillars and Sentinels to verify thousands of feeless PoW blocks/sec without RandomX's `256 MiB` RAM bottleneck.
