---
id: intro
title: Executive Overview
sidebar_label: Executive Overview
---

# Momentum-Mahi: Asynchronous Dual-Path Meta-DAG Consensus for Zenon

:::info Community Specification & Implementation Guide (`ZNN-SPEC-CONSENSUS-v4`)
This documentation suite lays out the complete research evaluation, formal consensus protocol specification, Bitcoin Layer-2 settlement architecture, [`0x3639/go-zenon-v1`](https://github.com/0x3639/go-zenon-v1) package blueprint, and phased spork upgrade roadmap for the **Zenon Network of Momentum (`Alphanet`, `chainId = 1`)**. It is designed for community review, hostile security/LLM evaluation, and clean-room engineering implementation.
:::

## 1. The Architectural Opportunity

The 2020 Zenon whitepaper ([*Network of Momentum — Leaderless BFT Dual Ledger Architecture*](/docs/references)) designed Zenon around a unique separation of concerns:

1. **The Block-Lattice (Transactional Ledger):** Every address owns an autonomous account-chain (`AccountBlock`s). Non-conflicting accounts author state transitions concurrently without global lock contention.
2. **The Meta-DAG (Consensus Ledger):** All Pillar nodes concurrently construct a leaderless Directed Acyclic Graph using **virtual voting** (deducing votes from causal graph edges without separate vote messages) plus a **shared random coin** fallback under full network asynchrony.

When Alphanet launched in [`zenon-network/go-zenon`](https://github.com/zenon-network/go-zenon), **only the Block-Lattice half was implemented**. The Meta-DAG was deferred in favor of a sequential 10-second single-leader DPoS chain (`LegacyDposV1`) with single-producer signatures, no BFT quorum certificates, and a 30-momentum (5-minute) rollback window.

Meanwhile, [`0x3639/go-zenon-v1`](https://github.com/0x3639/go-zenon-v1) has delivered a ground-up, clean-room Go 1.26+ full node and Pillar validator featuring CockroachDB `pebble/v2` MVCC storage, a 4-stage multi-core sync pipeline, hand-rolled zero-dependency cryptography, 300 Lean-checked Bend formal laws, and a purpose-built **`ConsensusSwitcher` upgrade seam** (`internal/consensus/engine`) ready to cut over cleanly at a spork height.

---

## 2. Executive Verdict: Why **Momentum-Mahi**

Evaluating modern DAG-BFT consensus protocols—**Narwhal & Tusk** (EuroSys '22), **Bullshark** (CCS '22), **Mysticeti & Mysticeti-FPC** (NDSS '25, live on Sui and IOTA Rebased), and **Mahi-Mahi** (ICDCS '25)—yields three decisive conclusions:

1. **Do NOT implement certified Narwhal & Tusk consensus:** Certified DAGs require Reliable Broadcast (`2f + 1` Quorum Certificate signatures before *every* round transition), inflating each DAG round to `2–3Δ` network delays (~3,000 ms end-to-end commit latency) and imposing heavy per-vertex signature CPU overhead. Keep Narwhal's **Worker/Primary payload separation** (mapped to **Sentinels + Pillars**), not its per-vertex certification or Tusk waves.
2. **Pure Mysticeti alone drops Zenon's asynchronous liveness guarantee:** Mysticeti's uncertified DAG hits the `3Δ` (~400 ms) theoretical lower bound for shared consensus and `2Δ` (~200 ms) for single-owner FastPath (`Mysticeti-FPC`), *but* relies on partial synchrony and timeouts to skip stalled deterministic leaders—departing from §IV-B of the Zenon whitepaper (*"no bounds on messages delivery"*).
3. **Momentum-Mahi combines the best of both worlds natively on Zenon's Dual Ledger:**
   * **Lane A — Woven Block-Lattice FastPath (`2Δ ≈ 200 ms`, Mysticeti-FPC adaptation):** User `AccountBlock`s (`UserSend`, `UserReceive`) touch only their own account-chain. Implicit `≥ 2/3 + 1` non-equivocation edges inside the uncertified DAG finalize single-owner blocks in ~200 ms and unlock immediate pipelined `UserReceive`s without waiting for a Momentum boundary.
   * **Lane B — Hybrid Optimistic + Asynchronous Shared Ordering (`3Δ ≈ 400 ms` normal / `5Δ ≈ 650 ms` under attack):** Shared Embedded Contracts and [Project Zeno](/docs/bitcoin-l2/zeno-domain-settlement) `Settlement` batches commit in `3Δ` under partial synchrony via Mysticeti-C decision rules, and fall back **without timeouts** to Mahi-Mahi's clockless 5-round wave + retrospective `BLS12-381` threshold common coin under active DDoS or partitions.
   * **Backwards-Compatible Virtual Momentums (`MaxReorgDepth = 0`):** Every committed DAG wave deterministically synthesizes a canonical `Momentum` (`Version = 4`) carrying a depth-256 `SHA3-256` Sparse Merkle `StateRoot` and an aggregated `BLS12-381` + `FROST` (`BIP-340` Schnorr) Quorum Certificate—eliminating chain rollbacks forever.

---

## 3. End-to-End Architecture

```mermaid
flowchart TB
    subgraph L01["Layer 0 & 1: Edge Authoring & Sentinel Worker Dissemination"]
        S1["Sentries & Syrius Embedded Full Nodes<br/>(Author AccountBlocks, Equi-X 16B PoW, PTLC Channels)"]
        S2["Project Zeno Domain Executors<br/>(Parallel WASM / EVM / BTC SPV / CLOB Rollups + ZK Proofs)"]
        W1["Sentinel Worker Layer (libp2p)<br/>(Pre-verify Sigs & Equi-X, 2D Reed-Solomon DAS, 32B BatchDigests)"]
    end

    subgraph L2["Layer 2: Pillar Uncertified Meta-DAG ('Momentum-Mahi')"]
        FP["Lane A: Block-Lattice FastPath (2Δ ≈ 200 ms)<br/>UserSend & UserReceive (Account-Local State)<br/>Implicit ≥ ζ_E Non-Equivocation per (Address, Height)"]
        SO["Lane B: Shared Total Order (3Δ opt / 5Δ async)<br/>Embedded Contracts & Zeno Settlement<br/>Mysticeti-C 3Δ Commit + Mahi-Mahi 5Δ BLS Coin Fallback"]
    end

    subgraph L3["Layer 3: Virtual Momentum Projection (go-zenon-v1 Engine Seam)"]
        PR["Algorithm 1: ProjectVirtualMomentum<br/>Kahn Causal Topo-Sort + Inline ContractReceive + DynamicPlasma<br/>Canonical Momentum v4 + SHA3-256 SMT StateRoot + BLS/FROST QC"]
    end

    subgraph L4["Layer 4: Trust-Minimized Bitcoin L1 Settlement"]
        B1["Inbound BTC → zBTC: L1_RELAYED Bitcoin SPV Verification"]
        B2["Outbound zBTC → BTC: FROST Taproot Vault (Fast Cap) + BitVM2 ZK Bridge (1-of-N)"]
        B3["Babylon-Style BTC Checkpoints: StateRoot + MomentumQC Anchored on Bitcoin"]
    end

    S1 --> W1
    S2 --> W1
    W1 -->|"Home-Pillar Rendezvous Routing"| FP
    W1 -->|"Shared Mailbox Summaries"| SO
    FP --> PR
    SO --> PR
    PR --> B1
    PR --> B2
    PR --> B3
```

---

## 4. Summary Comparison Matrix

| Metric / Property | Legacy `go-zenon` / `LegacyDposV1` | Narwhal + Tusk *(EuroSys '22)* | Sui Mysticeti-FPC *(NDSS '25)* | Mahi-Mahi *(ICDCS '25)* | **Momentum-Mahi (`go-zenon-v1`)** |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **DAG Certification** | N/A (1 leader / 10s) | Certified (`2f+1` QC/vertex) | **Uncertified** (1 sig/vertex) | **Uncertified** (1 sig/vertex) | **Uncertified** (1 sig/vertex) |
| **Asynchronous Liveness** | No (stalls/splits >30 blks) | **Yes** (random coin) | No (partial sync timeouts) | **Yes** (threshold coin) | **Yes** (`5Δ` BLS threshold coin) |
| **Owned Account Finality** | 10s – 300s | ~3,000 ms (`6–9Δ`) | **~200 ms (`2Δ`)** | ~650 ms (`4–5Δ`) | **~200 ms (`2Δ` FastPath)** |
| **Shared Contract Finality** | 20s – 300s (2 momentums) | ~3,000 ms (`6–9Δ`) | **~400 ms (`3Δ`)** | **~650 ms (`4–5Δ`)** | **~400 ms normal / ~650 ms async** |
| **Max Reorg Depth** | `30` momentums (5 min) | `0` (BFT) | `0` (BFT) | `0` (BFT) | **`0` (Instant BFT Finality)** |
| **Raw L1 Throughput** | ~10 – 28 TPS (pre-tuning) | 130k – 200k TPS | 100k – 200k+ TPS | 100k – 350k+ TPS | **250,000 – 400,000 TPS** |
| **Bitcoin L2 Rollup + DAS TPS** | Unsafe (reorgable) | Not native | Not native | Not native | **10.4M (unsharded) → 400M+ (DAS)** |

---

## 5. How to Navigate This Guide

* **Start with Research & Forensics:** Read [2020 Whitepaper vs. Mainnet Forensics](/docs/research/whitepaper-vs-mainnet), [Community & Developer Commons Synthesis](/docs/research/community-and-commons-synthesis), [DAG-BFT Protocol Comparison](/docs/research/dag-bft-comparison), and [First-Principles Throughput Math](/docs/research/throughput-and-scaling-math).
* **Audit the Normative Protocol Rules:** Inspect [System Model & Cryptography](/docs/specification/system-model-and-crypto), [Sentinel Workers & Routing](/docs/specification/sentinel-workers-and-routing), [Uncertified Meta-DAG & Proofs](/docs/specification/uncertified-meta-dag), and [Virtual Momentum Projection](/docs/specification/virtual-momentum-projection).
* **Examine Bitcoin L2 & `go-zenon-v1` Engineering:** Review [Project Zeno Domain Settlement](/docs/bitcoin-l2/zeno-domain-settlement), [FROST + BitVM2 Bitcoin Bridge](/docs/bitcoin-l2/trust-minimized-btc-bridge), [`go-zenon-v1` Implementation Blueprint](/docs/implementation/go-zenon-v1-blueprint), and [Bend + Lean Formal Verification](/docs/implementation/formal-verification-and-fuzzing).
* **Review the Governance Plan:** See the [Staged Spork Upgrade Roadmap](/docs/roadmap/staged-spork-roadmap) and the [LLM & Auditor Hostile-Review Guide](/docs/roadmap/llm-hostile-review-guide).
