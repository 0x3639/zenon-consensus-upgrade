---
id: throughput-and-scaling-math
title: Sovereign Core & The 5 Regimes to Unbounded Edge TPS
sidebar_label: 5 Regimes & Unbounded Edge TPS
---

# First-Principles Capacity: From Sovereign Pi 5 Core to Unbounded Edge TPS

Zenon's long-term scaling architecture (`[R1, R15, R26–R29]`) rests on a deliberate **concentric design**:
1. **At the Center (Layer 1 Consensus & Settlement):** Keep independent validation **cheap, feeless, and sovereign** (`RFC-00` Raspberry Pi 5 baseline `[R26]`), ordering canonical commitments and verifying succinct cryptographic proofs without executing bloated global VM state.
2. **Toward the Outer Rings (Domains, Sharded Sentinel DA & Peer-to-Peer Edges):** Push bulk data availability to provisioned **Sentinels**, off-chain VM execution to **[Zeno-L2](/docs/bitcoin-l2/zeno-domain-settlement)** / **ZVM**, and bilateral high-frequency transfers to **Edge Channels (`PTLC`s, Bitcoin Lightning, `Zenon Commit Channels`)**—where **global throughput is strictly unbounded (`O(Active Edge Pairs)`)**.

:::info Addressing Hostile Review Findings `H08`, `H10` & `H11`
Following `ZDC-FRONTIER-MM4-HR-001` (`H08, H10, H11` `[R29]`), this chapter **strictly separates**:
1. **Completed Native L1 Payments/sec** (`Send + Receive` = `2` `AccountBlock`s ≈ `690 B` raw) on the **Raspberry Pi 5 `25 Mbps` Sovereign Envelope** vs. an **Enterprise `1 Gbps` Server Ceiling**.
2. **Data-Availability & Proof-Verification Bandwidth Ceilings** (Regimes 1–3, which bound how many compressed off-chain state transitions Zenon can anchor/serve, while off-chain execution & GPU proving scale independently across domain operators).
3. **Zero-L1-Byte Edge State Channels** (Regime 4, where transactions never touch global consensus or global DA except at channel open/rebalance/close).
:::

---

## 1. Why Monolithic L1 Replication Cannot Scale to Millions of TPS Decentralizably

In `go-zenon-v1/internal/nom/account_block.go`, a serialized classical `Ed25519` user `AccountBlock` is `~250–345 bytes` (`~690 bytes` per completed `Send + Receive` payment `[R27]`).

If every Pillar and `Syrius` full verifier had to download, verify, and persist `5,000,000` raw L1 `AccountBlock`s/sec:
* **Sustained Bandwidth:** `5,000,000 × 250 B = 1.25 GB/s = 10 Gbps` continuous ingress + egress.
* **Raw Ledger Growth:** `1.25 GB/s × 86,400 s/day = 108 TB per day` (`39.4 PB/year` before Pebble write amplification!).

Within hours, every residential validator would be evicted. Achieving **unbounded global scale** while keeping **L1 validation accessible on a Raspberry Pi 5** requires Zenon's **5 concentric physical scaling regimes**.

---

## 2. Summary of the 5 Concentric Physical Scaling Regimes

| Scaling Regime | Active Physical Bound | First-Principles Formula | Capacity Ceiling & Scope |
| :--- | :--- | :--- | :--- |
| **0a. Sovereign Native L1** *(Pi 5 `RFC-00`: `4c, 8GB, 100/25 Mbps, 150 TB/yr`)* | `25 Mbps` residential uplink & `4.75 MB/s` NVMe write endurance | `690 B/payment` × `1.15` framing (`12.70 Mbps` at `2,000 pay/s`; `43.5 TB/yr` raw) | **`250 – 2,000` completed feeless L1 payments/sec** (`500 – 4,000` blocks/s) |
| **0b. Enterprise L1 Ceiling** *(Provisioned `16–32c` / `1 Gbps` hardware)* | Multi-core `Ed25519`/`Equi-X` CPU + `1 Gbps` payload + NVMe IOPS | `250k–400k` blocks/s × `250–334 B` = `500–1,069 Mbps` (`5.4–8.6 TB/day` raw `H10`) | **`125k – 200k` pay/s (`250k – 400k` blocks/s)** *(datacenter ceiling only)* |
| **1. Unsharded Rollup DA** *(`Zeno-L2` ZK state-diffs mirrored on `1 Gbps`)* | Single-Sentinel/verifier `1 Gbps` (`125 MB/s`) DA ingress (`<0.5%` L1 Pillar load) | `(125 MB/s) ÷ (12 B/tx compressed ZK state-diff)` | **`~10,400,000 TPS`** *(unsharded DA bandwidth ceiling; prover-gated)* |
| **2. Sharded Sentinel VID + DAS** *(`2D AVID` `R6` / `RedStuff` `R5` across `S` Sentinels)* | Aggregate Sentinel shard bandwidth (`S × B_shard`) | `(100 shard cohorts × 50 MB/s) ÷ (12 B/tx)` *(scales `O(S)` with Sentinel cohorts)* | **`400,000,000+ TPS`** *(sharded DA bandwidth ceiling `H11`; prover-gated)* |
| **3. Recursive ZK Proof Anchor** *(Validium / Sovereign DA + recursive `Groth16`)* | L1 batch-pairing verify CPU (`~0.2–1.5 ms` per proof) & off-chain GPU provers | Batch SNARK verification × `(10,000 – 100,000` txs/recursive proof`)` | **`800M – 8B+ TPS`** *(L1 verifier ceiling; bounded by off-chain provers)* |
| **4. Edge `PTLC`s, Lightning & Commit Channels** *(Peer-to-peer bilateral & routed channels)* | **`0` bytes of L1 consensus or Sentinel DA per off-chain hop** | `O(Active Peer-to-Peer Channel Pairs × Off-Chain Link Speed)` | **Strictly Unbounded Edge TPS** *(scales linearly with network participants)* |

---

## 3. Exact Arithmetic for Each Regime

### 3.1 Regime 0: Sovereign Pi 5 Baseline vs. Enterprise L1 Ceiling (`H08`, `H10`)
Using `Frontier` Volume II & `Impulse-Z` exact decimal accounting (`345 B/block`, `690 B` per completed `Send + Receive` pair, `h = 1.15` transport framing `[R27, R30]`):

| Completed Feeless L1 Payments/s (`Send+Receive`) | Raw `AccountBlock`s/s | Single Payload Stream (`Mbps` framed) | Raw History (`TB/day`) | Max NVMe Write Amp Before `150 TB/yr` | Fits Sovereign Pi 5 (`100/25 Mbps`, `Q1` Sentinel Relay)? |
| ---: | ---: | ---: | ---: | ---: | :--- |
| **`250 pay/s`** | `500 blk/s` | `1.587 Mbps` | `0.015 TB/day` | `27.5×` | **Yes — comfortable initial target** |
| **`1,000 pay/s`** | `2,000 blk/s` | `6.348 Mbps` | `0.060 TB/day` | `6.89×` | **Yes — baseline stretch target** |
| **`2,000 pay/s` + `1,000` Zeno/ZVM inputs/s** | `4,000 blk/s` + domains | `19.762 Mbps` | `0.186 TB/day` | `2.21×` | **Yes — when `Q1` Sentinels serve final-hop fanout** *(consuming Pillar RX `19.8 / 100 Mbps`, control TX `3.55 / 15 Mbps`)* |
| **`125,000 – 200,000 pay/s`** *(Datacenter ceiling)* | `250k – 400k blk/s` | `500 – 1,069 Mbps` | `5.40 – 8.64 TB/day` | Enterprise NVMe RAID | **No** — requires `1–10 Gbps` server class (`H08/H10`) |

### 3.2 Regime 1: Unsharded `Zeno-L2` ZK Rollup DA (`~10.4M TPS` Data-Plane Ceiling)
In a `Zeno-L2` Phase 2 (`ZK_VALIDITY`) domain, individual user signatures and intermediate execution steps are proven inside the `zeno-stf` zkVM guest SNARK:
* Publishing compressed **net state-diffs** (`~12 B` per touched account slot) over a `1 Gbps` (`125 MB/s`) Sentinel DA stream bounds unsharded state-diff throughput at `125,000,000 ÷ 12 ≈ 10,416,666` state updates/sec.
* Meanwhile, anchoring `SubmitBatch` commitments + `192–256 B` SNARK proofs on Zenon L1 consumes **less than `0.5%` of a Raspberry Pi 5 Pillar's bandwidth and CPU**—preserving 100% sovereign L1 verification!

### 3.3 Regime 2: Sharded Sentinel Verifiable Information Dispersal (`400M+ TPS` Data-Plane Ceiling)
When aggregate rollup/domain state-diff volume outgrows a single `1 Gbps` link, provisioned Sentinel cohorts (`~200 Mbps – 1 Gbps` VPS/bare-metal nodes `[R28, R30]`) horizontally shard DA blobs using **Verifiable Information Dispersal (`2D AVID` `R6` `[R35]` or `Walrus/RedStuff` `R5` `[R38]`)** + light-client **Data Availability Sampling (DAS)**:
* Every cohort guarantees **codeword consistency (`C10`)** and **distinct-slot reconstruction rank `≥ k` (`C09`)**.
* Across `S = 100` effective Sentinel shard cohorts (`50 MB/s` each = `5 GB/s` aggregate DA), the **data-plane ceiling** reaches `5,000,000,000 ÷ 12 ≈ 416,666,666` compressed state updates/sec (`O(S)` horizontal scaling, gated in practice by off-chain domain execution and GPU proving clusters `H11`).

### 3.4 Regime 3: Recursive ZK Proof Anchoring (`Validium` / Sovereign DA)
Domains maintaining external or committee-attested DA submit only constant-size recursive validity proofs (`IVC` / `SP1` / `RISC Zero` wrapped into `Groth16`) to `SettlementContract.SubmitBatch`. Because verifying one `Groth16` proof takes `~0.2–1.5 ms` regardless of whether it proves `1,000` or `100,000` off-chain transactions, Zenon L1 is never the bottleneck.

### 3.5 Regime 4: Unbounded Edge TPS (`PTLC`s, Bitcoin Lightning & `Zenon Commit Channels`)
The outermost—and highest-capacity—ring of Zenon's architecture pushes bilateral, routed, and autonomous-agent transactions **completely off global consensus and off global DA**:

1. **Native Feeless `PTLC`s + Bitcoin Lightning (`go-zenon-v1/internal/vm/contracts/ptlc`):**
   * Already implemented in `go-zenon-v1` using `PointTypeBIP340` Schnorr adaptor points!
   * Unlike Bitcoin L1 (`~7 TPS`, `10-minute` blocks, high on-chain miner fees to open/close channels), Zenon opens, rebalances, and settles channel commitments **feelessly** on L1 in **`~350 ms` (`3Δ` healthy) / `1.0 s` public Momentum** (`0` reorg risk!).
2. **`Zenon Commit Channels v1.5` (`[R17]`) & Autonomous AI/IoT Streams:**
   * Two peers (or a mesh of payment/state-channel routers, DEX market makers, or AI agents) exchange signed off-chain `AccountBlock` / channel state commitments at **wire speed (`1` peer-to-peer RTT = `10–50 ms`, `10,000+` updates/sec *per channel pair*)** consuming **`0` bytes** of Pillar bandwidth, **`0` bytes** of Sentinel storage, and **`$0` in fees**.
   * Only cooperative net settlement or contested dispute resolution ever touches Zenon L1—where **mandatory asynchronous liveness (`Steelhead` / `Mahi-Mahi`)** guarantees that an honest user can **always** beat a channel timeout deadline on L1 even under active network DDoS!
3. **Result — Strictly Unbounded Global Edge Throughput:**
   * With `1,000,000` active edge channel/agent pairs each averaging just `10` off-chain updates/sec, edge throughput exceeds **`10,000,000 TPS`**; with `100,000,000` devices/agents, **`1,000,000,000+ TPS`**—scaling **linearly `O(Users)` without ever bloating a Raspberry Pi 5 Pillar!**
