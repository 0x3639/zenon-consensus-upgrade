---
id: sentinel-workers-and-routing
title: "Layer 1: Sentinel Workers & Home-Pillar Routing"
sidebar_label: "L1: Sentinel Workers & Routing"
---

# Layer 1: Sentinel Worker Dissemination, Erasure-Coded DA & Anti-Duplication

**Specification ID:** `ZNN-SPEC-CONSENSUS-v4 §5`

---

## 1. Decoupling Bulk Payloads from Consensus Vertices

In §VII-A of the 2020 Zenon whitepaper `[R1]`, broadcasting full transaction payloads among `N` Pillars incurred `O(N² · B)` bandwidth. Adapting Narwhal's Worker/Primary split `[R2]` directly to Zenon's node hierarchy:

* **Sentinels (and Colocated Pillar Workers)** implement `MempoolDisseminator` (`go-zenon-v1/internal/consensus/engine/seam.go`): they ingest `AccountBlock`s from Sentries/clients, pre-verify `Ed25519` signatures + `Equi-X` PoW + static `DynamicPlasma` bounds, assemble `WorkerBatch`es, and disperse erasure-coded shards.
* **Pillars** order lightweight **`32-byte BatchDigest`s** accompanied by **`68-byte BlockSummary` records** inside Meta-DAG vertices.

---

## 2. Wire Schemas (`batch.proto`)

```protobuf
syntax = "proto3";
package znn.dag.v1;

// 68-byte summary (100 bytes for Receive blocks) carried inline in DagVertex
// so Pillars evaluate 2Δ FastPath non-equivocation and shared-mailbox routing
// immediately WITHOUT waiting on bulk Data payload fetches.
message BlockSummaryProto {
  bytes address = 1;            // 20 bytes: AccountBlock.Address
  uint64 height = 2;            // 8 bytes: AccountBlock.Height
  bytes block_hash = 3;         // 32 bytes: AccountBlock.Hash
  uint32 flags = 4;             // bit 0: IsSend, bit 1: ToEmbedded, bit 2: SameWaveReceive
  bytes from_block_hash = 5;    // 32 bytes ONLY when IsReceive == true (empty for Send)
  uint64 priority_ratio = 6;    // Quantized DynamicPlasma (priceValue * 1000 / BasePlasma)
}

message WorkerBatchProto {
  uint32 version = 1;           // 1
  uint64 chain_identifier = 2;
  uint64 epoch = 3;
  bytes worker_address = 4;     // 20-byte registered Sentinel or Pillar worker address
  uint64 batch_seq = 5;
  repeated bytes raw_blocks = 6;// Canonical AccountBlockProto encodings (<= 512 KiB total)
  bytes worker_signature = 7;   // 64-byte Ed25519 signature over batch_digest
}

message BatchCertificateProto {
  bytes batch_digest = 1;       // 32B: SHA3-256("ZNN_BATCH_V1" || chain_id || epoch || worker || seq || merkle_root)
  bytes worker_address = 2;     // 20B
  uint32 shard_count = 3;       // 0 in colocated Phase B mode; N in Phase C Reed-Solomon mode
  bytes erasure_root = 4;       // 32B Merkle root over Reed-Solomon (k, N) shards
  bytes availability_bitmap = 5;// Bitset of Pillars acknowledging shard custody (>= η_E stake)
  bytes availability_bls_sig = 6;// Optional 96B aggregated BLS availability attestation (Phase C)
  repeated BlockSummaryProto summaries = 7;
}
```

---

## 3. Data Availability Invariant (Phase B vs. Phase C)

A Pillar `P_i` **MUST NOT** include a `BatchCertificateProto` in its `DagVertex` unless Data Availability is guaranteed by one of two modes:

1. **Colocated Worker Mode (Phase B Default — Zero Extra Latency):**
   * `worker_address == P_i.ProducerAddress` (`shard_count == 0`).
   * `P_i` holds the complete verified `WorkerBatchProto` locally and streams it concurrently alongside its `DagVertex` over `/znn/dag-batch/1.0.0` (matching Sui Mysticeti's zero-overhead colocated worker stream `[R4, R5]`).
   * Any peer receiving a `DagVertex` requires the matching colocated `WorkerBatchProto` before executing `ProjectVirtualMomentum` (or fetches it lazily from any of the `≥ ζ_E` children referencing that vertex).
2. **External Sentinel Erasure-Coded Mode (Phase C — Horizontal Scaling & DAS):**
   * Registered Sentinels encode `WorkerBatchProto` (or Project Zeno L2 `DAHash` state-diff blobs) using systematic **Reed-Solomon `(k, N)`** over `GF(2^16)`, where `k` shards suffice to reconstruct the batch and each Pillar `P_j` receives shard `j` + its Merkle proof against `erasure_root`.
   * Once Pillars representing **`≥ ζ_E` stake** sign shard-custody receipts (`availability_bls_sig`), quorum intersection (`ζ_E - F_E >= η_E`) guarantees **at least `k` honest Pillars hold distinct valid shards**, ensuring `100%` deterministic reconstruction even if the Sentinel immediately goes offline!

---

## 4. Deterministic Home-Pillar Routing (Preventing Duplicate Inclusion)

In a leaderless DAG where all `N` Pillars propose blocks concurrently every ~100 ms, broadcasting every client transaction to all `N` Pillars simultaneously would cause up to `N` Pillars to pack the **same** `AccountBlock` in round `r`, wasting up to `99%` of vertex metadata capacity.

Following Sui Mysticeti v2's *Transaction Driver* pattern `[R5]`, `go-zenon-v1` **MUST** enforce **Stake-Weighted Rendezvous Home-Pillar Routing**:

### 4.1 Home-Pillar Selection Formula
For any `AccountBlock` authored by `Address` during epoch `E`, rank active Pillars `P_i ∈ P_E` (with stake weight `w_i`) by descending rendezvous score:

```text
score(Address, E, P_i) = -ln( Uniform01( SHA3-256("ZNN_HOME_V1" || be_u64(E) || Address[20] || P_i[20]) ) ) / w_i
HomePillar(Address, E) = argmin_{P_i in P_E} score(Address, E, P_i)
```

*(Using deterministic fixed-point 64-bit integer log approximation so every client, Sentinel, and Pillar computes identical rankings.)*

### 4.2 Submission & Anti-Griefing Failover Rules
1. **Primary Submission (`t = 0`):** Wallets (`Syrius`), Sentries, and Sentinels submit `AccountBlock` `(Address, Height)` exclusively to `HomePillar(Address, E)` (the top-ranked Pillar).
2. **Home-Pillar Packing Exclusivity Window (`[0, 250 ms]`):** An honest Pillar `P_j != HomePillar(Address, E)` receiving an unbundled user `AccountBlock` holds it in a pending standby queue for `2` local DAG rounds (capped at `250 ms`). If `HomePillar` includes `(Address, Height)` in round `r` or `r + 1`, `P_j` marks `(Address, Height)` included and never packs it.
3. **Censorship-Resistant Failover (`t >= 250 ms`):** If `HomePillar` is crashed, congested, or censoring `Address` and fails to include `(Address, Height)` within `250 ms` (or `2` DAG rounds), the client/Sentinel transmits the block to the next `3` ranked Pillars (`Rank 2, 3, 4`), which pack it immediately in the next round.

**Result:** Under honest conditions, duplicate inclusion across DAG vertices is `< 1%`, while worst-case censorship adds at most `250 ms` before automatic multi-Pillar inclusion.
