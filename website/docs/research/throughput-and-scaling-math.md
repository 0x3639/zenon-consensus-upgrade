---
id: throughput-and-scaling-math
title: Throughput & The 5 Physical Scaling Regimes
sidebar_label: 5 Scaling Regimes (TPS Math)
---

# First-Principles Capacity & The 5 Physical Scaling Regimes

One of Zenon's primary goals is serving as a **Bitcoin Layer-2 scaling network** capable of handling **millions of transactions per second** while preserving Mr. Kaine's foundational constraint (`[R15]`): **independent full-node verification (`Syrius` and community verifiers) must remain cheap and accessible.**

This page derives the exact mathematical and physical throughput limits from byte sizes, NIC bandwidth, cryptographic verification CPU, NVMe IOPS, and Data Availability (DA) theory.

---

## 1. Why Raw L1 Replication Alone Cannot Do 5,000,000 TPS Decentralizably

In `go-zenon-v1/internal/nom/account_block.go`, a minimal serialized user `AccountBlock` (`Version`, `ChainIdentifier`, `BlockType`, `Hash`, `PreviousHash`, `Height`, `MomentumAcknowledged`, `Address`, `ToAddress`, `Amount`, `TokenStandard`, `FusedPlasma`, `Ed25519` 32 B pubkey + 64 B sig) is **`~250 bytes`**.

If every Pillar and full node had to download, verify, and persist `5,000,000` raw `AccountBlock`s/sec on Layer 1:
* **Sustained Bandwidth:** `5,000,000 tx/s × 250 B = 1.25 GB/s = 10 Gbps` continuous ingress + egress.
* **Ledger Storage Growth:** `1.25 GB/s × 86,400 s/day = 108 TB per day`!

Within 48 hours, every `Syrius` embedded full node and non-datacenter validator would be priced out of the network. Therefore, achieving **millions to hundreds of millions of TPS** honestly requires **decoupling Consensus Ordering, Off-Chain Domain Execution, and Sharded Data Availability** across Zenon's three native node classes (**Sentries**, **Sentinels**, and **Pillars**).

---

## 2. The 5 Physical Scaling Regimes

Once Zenon L1 (`Momentum-Mahi`) decouples ordering & proof verification (Pillars) from execution ([Project Zeno Domains](/docs/bitcoin-l2/zeno-domain-settlement)) and data availability (Sentinels), theoretical capacity shifts across **five physical regimes**:

| Scaling Regime | Active Physical Bottleneck | First-Principles Equation | Theoretical Ceiling |
| :--- | :--- | :--- | :--- |
| **0. Raw L1 Block-Lattice** *(No rollups; full ~250 B `AccountBlock`s)* | Pillar/Sentinel sig verify + 256-striped `AccountPool` Pebble IOPS | `~250 B/tx` across 32-core striped `AccountPool` + 32 B Sentinel `BatchDigest`s | **250,000 – 400,000 TPS** |
| **1. Unsharded Rollup DA** *(Every node mirrors 100% of ZK state-diffs on 1 Gbps)* | Single-node NIC ingress (`1 Gbps = 125 MB/s`) | `(125 MB/s) ÷ (12 B/tx compressed ZK state-diff)` *(uses `<0.5%` of L1 consensus)* | **~10,400,000 TPS** |
| **2. Sharded Sentinel DAS** *(2D Reed-Solomon + Data Availability Sampling across Sentinels)* | Aggregate Sentinel network bandwidth (`S` shards × `B_shard`) | `(100 shards × 50 MB/s) ÷ (12 B/tx)` *(scales linearly `O(S)` as Sentinels join)* | **400,000,000+ TPS** |
| **3. L1 Recursive ZK Proof Anchor** *(Validium / Sovereign Domain DA + IVC recursive SNARKs)* | Pillar batch-pairing verification CPU (`Groth16` ~0.2 ms amortized/core) | `80,000 proofs/s (16 cores) × (10,000 to 100,000 txs/recursive proof)` | **800M – 8B+ TPS** *(prover-bound, not L1-bound)* |
| **4. Edge PTLCs & Commit Channels** *(Peer-to-peer / Lightning-style state channels)* | Zero L1 consensus or DA bytes per off-chain hop (~200 ms FastPath open/close) | `O(Active Peer-to-Peer Channel Pairs)` | **Unbounded** *(linear in network users)* |

---

## 3. Step-by-Step Derivation of Each Regime

### Regime 0: Raw L1 Block-Lattice (`250,000 – 400,000 TPS`)
* **Pillar Consensus Bandwidth Compression:** In Phase C, Sentinels assemble `1,000` verified `AccountBlock`s into a `WorkerBatch` and stream a `32-byte BatchDigest` + compact summaries into Pillar `DagVertex` messages. Even with `68-byte BlockSummary` entries inline for `2Δ` FastPath evaluation, `250,000 TPS` requires `~17 MB/s` (`136 Mbps`) of DAG summary traffic.
* **Multi-Core Verification & Storage (`go-zenon-v1`):**
  * `Ed25519` batch/parallel verification across 16 cores: `~560,000 sigs/sec`.
  * `Equi-X` PoW verification (`~50 µs/proof` `[R7]`): `~320,000 proofs/sec` on 16 cores (and QSR-fused blocks require `0` PoW checks).
  * `pebble/v2` group commits across 256 address-striped `FlatOverlay` partitions: `300,000–500,000` account updates/sec on modern NVMe SSDs.

### Regime 1: Unsharded ZK Rollup State-Diff DA (`~10,400,000 TPS`)
Why does `5M–10M TPS` appear at **`<0.5%` of L1 consensus utilization**?
* In a ZK-proven [Project Zeno](/docs/bitcoin-l2/zeno-domain-settlement) rollup domain (`Settlement.SubmitBatch`), individual transaction signatures and intermediate intra-batch swaps are verified inside the SNARK and **omitted from Data Availability**.
* Only **net state-diffs** (`~12 bytes` per modified account: `4-byte` tree index + `8-byte` quantized balance delta) must be published so users can reconstruct Merkle witnesses for trustless forced withdrawals (*escape hatch* to `Settlement` / `BitVM2` if domain executors halt).
* If every full node/Sentinel mirrors 100% of DA blobs over a `1 Gbps` (`125 MB/s`) NIC:
  ```text
  Max Unsharded Rollup TPS = 125,000,000 bytes/sec ÷ 12 bytes/tx ≈ 10,416,666 TPS
  ```
* Meanwhile, anchoring `1,000` `SubmitBatch` commitments/sec (`10,000` L2 txs per batch = `10,000,000 TPS`) consumes just `1,000 × 512 B = 512 KB/s` on Pillar consensus—**less than `0.4%` of L1 capacity!**

### Regime 2: Horizontally Sharded Sentinel DAS (`400,000,000+ TPS`)
To scale trustless Rollup DA past `10.4M TPS` without raising single-node bandwidth above `400 Mbps` (`50 MB/s`), Zenon leverages its dedicated **Sentinel** tier:
* Domain executors encode state-diff blobs into a **2D Reed-Solomon matrix** (`k × k` data chunks extended to `2k × 2k` parity chunks committed under KZG / Merkle `erasureRoot`) and disperse chunks across `S` Sentinel shard groups.
* Light `Syrius` clients and Pillars verify **100% data availability** with overwhelming probability (`1 - 2^-40`) by randomly sampling just `20–30` tiny chunks (**Data Availability Sampling, DAS**) totaling `< 15 KB` per batch!
* Across `S = 100` effective Sentinel shard groups (`100 × 50 MB/s = 5,000 MB/s` aggregate DA):
  ```text
  Max Sharded DAS TPS = 5,000,000,000 bytes/sec ÷ 12 bytes/tx ≈ 416,666,666 TPS
  ```
  Capacity scales **linearly `O(S)`** as more paid Sentinel nodes join the network.

### Regime 3: Recursive ZK Proof Verification Ceiling (`800M – 8B+ TPS`)
For Validium or sovereign-DA institutional domains (where DA is attested by domain committees or external DAS layers and Pillars verify only `SubmitBatch` recursive SNARKs):
* Using **Incremental Verifiable Computation (IVC / recursive SNARKs)**, a single constant-size `192-byte Groth16` (or `Plonky3` → `Groth16` wrapper) proof verifies an arbitrary tree of off-chain sub-batches in `O(1)` time.
* With random-linear-combination **batch pairing verification** (`~0.2 ms` amortized per `Groth16` proof per CPU core), a 32-core Pillar dedicating 16 cores to `Settlement` proof checks verifies **`80,000` batch proofs/sec** (`~41 MB/s` of `SubmitBatch` blocks):
  * At `10,000` txs/proof → **`800,000,000 TPS`**
  * At `100,000` txs/proof → **`8,000,000,000 TPS`** *(bounded in practice by off-chain GPU prover clusters rather than Zenon L1 consensus).*

### Regime 4: Edge PTLCs & Commit Channels (`Unbounded Global TPS`)
Unlike Bitcoin L1 (`~7 TPS`, 10-minute blocks), where onboarding or rebalancing Lightning channels bottlenecks global adoption, Zenon's **`~200 ms` Block-Lattice FastPath** + native `PTLC` contract (`internal/vm/contracts/ptlc`) + [Zenon Commit Channels](/docs/references) `[R17]` can open, rebalance, or settle **hundreds of thousands of off-chain channels per second**. Off-chain hops consume **`0` bytes** of L1 consensus or Sentinel DA, scaling linearly with active user pairs without bound.
