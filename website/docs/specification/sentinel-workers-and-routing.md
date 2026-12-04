---
id: sentinel-workers-and-routing
title: "Layer 1: Sentinel Transport (Q1), Verifiable Custody & Routing (v5)"
sidebar_label: "L1: Sentinels, VID & Routing"
---

# Layer 1: Sentinel Transport (`Q1`), Verifiable Coded Custody & Censorship-Free Routing

**Specification ID:** `ZNN-SPEC-CONSENSUS-v5 §5`  
**Reconciliation Scope:** Incorporates `Frontier` Volume III (`[R28]`), `Impulse-Z §3 & §5` (`[R30]`), and closes `C09`, `C10`, `H06`, `H07`, `H12`, and `M01` (`[R29]`).

---

## 1. Separating Transport (`T`), Availability (`A`), and Retention (`R`)

A central lesson of `Frontier` Volume III (`[R28]`) and Hostile Review Findings `C09–C10` is **never conflating message relay with cryptographic data availability or consensus authority**:

| Plane | Role in `Momentum-Mahi v5` | Security Invariant |
| :--- | :--- | :--- |
| **`T` — `Q1` Sentinel Transport (`D1` + `D0` Bypass)** | Provisioned public-IP Sentinels (`~200 Mbps` VPS/bare-metal) relay authenticated `WorkerBatch`es and missing DAG segments so residential `25 Mbps` Pillars do not fan out duplicate payload streams. | **Zero Consensus Trust (`SSEL-02`):** Sentinels **cannot** `vote`, `finalize`, `assign_input`, or censor (`D0` direct Pillar submission is always reserved!). |
| **`A` — Native Execution Possession (`H06` Fix)** | Before an honest Pillar votes for or strong-links a vertex referencing `BatchDigest`, it **MUST** hold and validate the full `WorkerBatch` bytes (or a verified **Verifiable Information Dispersal** proof `§3.2`). | Referencing a vertex **never** relies on unverified lazy pulls from children (`H06` closed). |
| **`R` — Coded Historical Archival (`R6 2D AVID` / `R5 RedStuff`)** | Executed canonical `ManifestV1` segments (`10–60 s`) are dispersed across independent storage slots with **codeword consistency (`C10`)** and **distinct-slot rank `≥ k` (`C09`)**. | **No Premature Deletion (`HR-08`):** Pillars retain native data until replacement archive proofs verify. |

---

## 2. Canonical Protocol Registry (`M01` Fix) & Wire Schemas

Addressing **`M01`**, all libp2p stream identifiers are frozen in a single versioned registry (retiring ambiguous `/1` vs `/1.0.0` suffixes):

```text
/znn/dag/vertex/v1      // Signed uncertified Meta-DAG headers + compact ordered bitmaps
/znn/dag/map/v1         // Bounded Class-0 unicast GET_MAP / MAP_REPLY recovery
/znn/dag/batch/v1       // Authenticated WorkerBatch chunks (D1 Sentinel & D0 Pillar)
/znn/archive/manifest/v1// Content-addressed H1/H0 ManifestV1 historical segments
```

### 2.1 `WorkerBatchProto` With Exact Summary Binding (`MM-05` / `H06` Fix)

To close `MM-05` and `H06`, `batch_digest` **MUST** commit to **both** the canonical Merkle root of raw `AccountBlock` bytes **and** the exact derived `BlockSummaryProto` array—making it cryptographically impossible to pair valid blocks with mismatched summaries:

```protobuf
syntax = "proto3";
package znn.dag.v1;

message BlockSummaryProto {
  bytes address = 1;            // 20B: AccountBlock.Address
  uint64 height = 2;            // 8B:  AccountBlock.Height
  bytes block_hash = 3;         // 32B: AccountBlock.Hash
  uint32 flags = 4;             // bit 0: IsSend, bit 1: ToEmbedded
  bytes from_block_hash = 5;    // 32B iff IsReceive, else empty
  uint64 priority_ratio = 6;    // Quantized DynamicPlasma priority
}

message WorkerBatchProto {
  uint32 version = 1;           // 1
  uint64 chain_identifier = 2;
  uint64 epoch = 3;
  bytes assembler_address = 4;  // 20B Sentinel or Pillar origin
  uint64 reservation_nonce = 5; // Bound to §4 Canonical Credit Ticket
  repeated bytes raw_blocks = 6;// Canonical AccountBlockProto bytes (<= 256 KiB)
  bytes batch_digest = 7;       // H("ZNN/batch/v5", chain_id || epoch || assembler || nonce || blocks_root || summaries_root)
  bytes ed25519_signature = 8;  // 64B signature over batch_digest
}
```

**Mandatory Derivation Check:** Any Pillar receiving `WorkerBatchProto` **MUST** decode `raw_blocks`, deterministically recompute `summaries_root` from the decoded `AccountBlock`s, verify `Ed25519` + `Equi-X` / `DynamicPlasma` static admission bounds, and verify `batch_digest` before marking the batch `Possessed`.

---

## 3. Solving `C09` & `C10`: Verifiable Coded Custody (`R6 2D AVID` / `R5 RedStuff`)

Hostile Review Findings **`C09`** and **`C10`** proved two mathematical flaws in `v4`'s Phase C Reed-Solomon design:
1. **`C09` (Weight ≠ Shard Count):** Under weights `(70, 10, 10, 10)`, a `67`-weight receipt signed solely by the `70`-weight Pillar guarantees only **`1` shard**, failing reconstruction for any `k >= 2`!
2. **`C10` (Merkle Root ≠ Valid Codeword):** A malicious encoder can Merkle-commit inconsistent symbols `(a, b, a + b + 1)` so all Merkle proofs pass while different `k`-subsets reconstruct **different** payloads!

### 3.1 Normative `v5` Coded Custody Rules (Stage 3 Sharded Sentinel DA & Archival)
Whenever erasure coding is used (for `Regime 2` Sharded Rollup DA or `R6/R5` historical segments):

1. **Decoupled Equal-Slot Custody Assignment (`C09` Fix):**
   * Shards are **never** assigned `1-per-Pillar` weighted by consensus stake!
   * Instead, each batch/blob is encoded into `M_slots = 100` (or `200`) **fixed-index logical storage slots** assigned across independent bonded Sentinel/Pillar operators (tracking administrative operator correlation `O` separately from stake `W_E` `[R28 §3]`).
   * A custody certificate is valid **if and only if** the union of verified, non-duplicate slot indices signed by distinct operators has **matrix rank `>= k + f_slot_margin`** (e.g., `>= 67` distinct verified slot indices for reconstruction threshold `k = 34`, guaranteeing `>= 34` honest distinct fragments after up to `33` slot corruptions).
2. **Mandatory Codeword Consistency via `2D AVID` (`R6`) / `RedStuff` (`R5`) (`C10` Fix):**
   * Plain 1D Reed-Solomon + Merkle tree is **forbidden**.
   * Encoders **MUST** construct a **2D Reed-Solomon matrix** (`k_r × k_c` data symbols extended to `n_r × n_c` coded symbols `[R35, R38]` or `ZODA` `[R40]` algebraic evaluation proofs) committing to **row roots `R_1..R_{n_r}`** and **column roots `C_1..C_{n_c}`**.
   * Each custodian `j` receives row `j` + column `j`, re-encodes its row/column locally to verify complete polynomial degree consistency against `R_j` and `C_j` *before* signing its slot receipt, and exchanges cross-slivers—making inconsistent codewords `(a, b, a + b + 1)` **provably uncertifiable**!

---

## 4. Progressive Non-Exclusive Routing (`H07` Fix)

In `v4`, failing over to only the top `4` ranked Home Pillars allowed a `4`-Pillar Byzantine subset (`<= F_E`) to censor an account (`H07`). `Momentum-Mahi v5` replaces static 4-node failover with **Progressive Non-Exclusive Routing + Guaranteed `D0` Direct Reserve**:

1. **`t = 0 ms` (Rendezvous Primary — Zero Duplicate Waste):** `Syrius` / Sentinels send `(Address, Height)` to `Rank_1 = HomePillar(Address, E)` (using integer SHA-256 prefix-sum stake selection `[R30 §2.2]`, zero floating-point math!).
2. **`t = 250 ms` (Quadratic Cohort Expansion):** If `(Address, Height)` is not observed in a valid round vertex within `250 ms`, forward to `Rank_2 .. Rank_5` (`4` independent Pillars).
3. **`t = 600 ms` (Full-Committee `D0` Broadcast Bypass):** If still unincluded after `600 ms`, broadcast directly over **`D0`** to any `>= f_max + 1` reachable Pillars. Every Pillar reserves **`10%` of its payload admission quota exclusively for direct `D0` client submissions** (`Impulse-Z §3.3`), guaranteeing eventual inclusion whenever **at least 1 honest Pillar** is reachable!

---

## 5. Global Byte-Credit Reservations & `25 Mbps` Node Shaper (`H12` Fix)

Addressing **`H12`** and `go-zenon-v1` audit finding `C-05/C-11`:
1. **Node-Wide Sliding-Window Shaper (`internal/protocol/budget.go`):** Replaces `go-zenon-v1`'s `16 MiB/s` per-peer allowance with a single node-wide root allocator enforcing **`25 Mbps` TX / `100 Mbps` RX** (`<= 15 Mbps` shared control ceiling; `Class 0` protected recovery floor `2+2 Mbps`; worst-case reply bytes reserved *before* buffer allocation `[R30 §3.1]`).
2. **Canonical Five-State Credit Machine (`Reserved → Certified → Executed → Released`, or `Expired`):** Total in-flight uncommitted + unexecuted payload bytes across the DAG satisfy **`B_reserved + B_certified <= W_avail`** atomically, bounding Peak RSS `<= 6.5 GB` even during prolonged asynchronous partitions!
