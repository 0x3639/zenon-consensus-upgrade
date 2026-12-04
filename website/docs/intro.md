---
id: intro
title: Executive Overview (v5)
sidebar_label: Executive Overview (v5)
---

# Momentum-Mahi v5: Asynchronous Meta-DAG Consensus & Unbounded Edge Scaling

:::info Community Specification & Implementation Guide (`ZNN-SPEC-CONSENSUS-v5`)
This documentation suite specifies the research synthesis, formal consensus protocol, 5-regime unbounded edge-scaling model, trust-minimized Bitcoin Layer-2 bridge, [`0x3639/go-zenon-v1`](https://github.com/0x3639/go-zenon-v1) blueprint, and 4-stage rollout for **Zenon Network of Momentum (`Alphanet`, `chainId = 1`)**. Version **v5** incorporates all 31 findings of [`TminusZ`'s Independent Hostile Review (`ZDC-FRONTIER-MM4-HR-001`)](/docs/roadmap/hostile-review-v4-disposition), [`Engineering Reconciliation Package 01 (`ZDC-MM-ER-01`)`](/docs/references), **Bluestreak** (`ePrint 2026/898`), **Starfish-Speed** (`IIP-12`), and full interface alignment with [`Zeno-L2`](https://github.com/Zeno-L2).
:::

## 1. Two Non-Negotiable Zenon North Stars

The 2020 Zenon whitepaper ([*Network of Momentum — Leaderless BFT Dual Ledger Architecture*](/docs/references) `[R1]`) and community reconstructions (`[R15, R26–R29]`) establish two architectural invariants that govern every design choice in `Momentum-Mahi v5`:

1. **Mandatory Asynchronous Liveness (`Whitepaper §IV-B` & `ZDC-MM-ER-01 §1`):**
   * Consensus **MUST** guarantee eventual block finality with probability `1` under arbitrary adversarial message delays, BGP hijacks, and targeted leader DDoS—**without** relying on exponential view-change timeouts.
   * Consequently, **partial-synchrony-only DAG engines (`Mysticeti-C` alone, `Starfish` alone, `Bluestreak` alone) are ineligible as Zenon's terminal consensus engine** (`ZDC-MM-ER-01 §9.1`). They serve strictly as baseline qualification controls (`Profile C-PS`) and dissemination/sparse-codec comparators.
2. **Sovereign Core Validation + Unbounded TPS at the Edges:**
   * Every account owns an autonomous, **feeless** Block-Lattice chain (`AccountBlock`s powered by regenerating `QSR` Plasma or `Equi-X` client PoW).
   * Rather than turning Pillars into datacenter-only supercomputers (`H08`), `Momentum-Mahi v5` keeps core Pillar validation verifiable on a **commodity Raspberry Pi 5 (`4 cores, 8 GB RAM, 1 TB NVMe, 100/25 Mbps`)**, while scaling throughput outward across **5 concentric physical regimes**—culminating in **strictly unbounded global TPS at the network edges** (`PTLC`s, Lightning, `Zenon Commit Channels`, and sovereign execution domains).

---

## 2. Executive Verdict: What Changed from `v4` to `v5`

In `v4`, we proposed a custom fixed-5-round stitching of `Mysticeti-FPC` (`2Δ`), `Mysticeti-C` (`3Δ`), and `Mahi-Mahi` (`5Δ`) with explicit `52-byte` parent references. `TminusZ`'s 31-finding hostile review (`ZDC-FRONTIER-MM4-HR-001` `[R29]`) demonstrated that:
* Explicit parent hash lists consume **`177–222 Mbps`** at `N = 400` Pillars (`H09`), exceeding residential uplinks.
* Custom non-overlapping 5-round interleaving introduced immature `r + 2` indirect anchors (`C01`), vacuous empty-set skips (`C02`), unproved retrospective support probabilities (`C03`), and `2Δ` FastPath vs. projection tie-break races (`C04`).

**`Momentum-Mahi v5` resolves all 31 findings without sacrificing asynchronous liveness or unbounded edge scaling:**

| Layer | `v4` Design (Retired to Negative-Test `Profile A`) | `Momentum-Mahi v5` Reconciled Architecture |
| :--- | :--- | :--- |
| **Asynchronous Meta-DAG Engine** | Custom stitched `3Δ + 5Δ` non-overlapping 5-round wave | **Source-Native `Steelhead` (`Profile B`, `arXiv:2609.30163v2` `[R31]`)** — written by the Mysticeti & Mahi-Mahi authors with isolated `LEDGER` (`3Δ` healthy) vs. `CONTROL(scan_id)` (`5Δ` async coin) domains; backed by **pure `Mahi-Mahi` (`Profile C-AS` `[R6]`)** overlapping-wave fallback! |
| **Wire Ancestry Codec** | Raw explicit `(author, round, hash)` list (`177+ Mbps` at `N=400`) | **Lossless Ordered Compact-Dense Bitmap (`50B` bitmap + `OrderedParentRoot` + `ReferenceOrderRoot`)** (`0.75–3.55 Mbps` at `N=100..400`), benchmarked against **`Bluestreak` (`P3`)** for `N > 400`. |
| **Weighted Random Coin & DKG** | Unspecified 1-share-per-Pillar (`C07`) + unbonded old-key fallback (`C08`) | **Quantized Virtual-Share Weighted `BLS12-381` ADKG** (`M = 256/512` shares matching `< 1/3` stake fault bound) + **Certified `EPOCH_CLOSED` Joint-Epoch Freeze** (zero unbonded key trust). |
| **Consensus-to-Ledger Seam** | Flat integer `Slot` array + pre-write commit marker (`H03`) | **`ZDC-MM-ER-01` 3-Horizon Engine-Neutral Adapter** (`ingest / derive_next / drain_prefix / ack_persisted`, witness-excluded digests `HR-12`, atomic `pebble.Batch` + protected recovery pool `HR-10`). |
| **Execution & FastPath** | Unpinned `2Δ` summary FastPath (`C04, C05, H01`) | **Order-Then-Execute (`F1`)** verified against a **Serial Reference Oracle (`F0`)** in baseline; persistent `2Δ` FastPath (`F3`) gated on `Package 02` durable lock proofs. |
| **Public `Momentum` Cadence** | Sub-second Unix-second collisions (`H16`) & `v3` collision | **Exact `Zeno-L2` `Momentum v3` (`StateRootSpork`)** → **`1-Second` Public `Momentum v4`** (`MomentumsPerEpoch = 86,400`, `100%` safe for `ZVM` Paris Engine API & `Zeno-L2`). |
| **Bitcoin `BitVM2` Vault (`C12`)** | Verified `MomentumQC` + SMT burn proof only | Verifies **both** L1 `Momentum` finality **and** `Zeno-L2` Phase 2's **`d_btc` `ZK_VALIDITY` SNARK**, stopping even a `100%` corrupt Pillar coalition from forging `zBTC`! |

---

## 3. End-to-End Architecture Overview

```mermaid
flowchart TB
    subgraph Edge["Regime 4: Unbounded Edge Layer (0 L1 Bytes / Hop)"]
        CH["PTLC Atomic Swaps · Bitcoin Lightning · Zenon Commit Channels · P2P Agent Streams"]
    end

    subgraph Domains["Regimes 1–3: Off-Chain Execution Domains (Independent Track, Zero L1 Coupling)"]
        ZENO["Zeno-L2 Domains (WASM / EVM / d_btc SPV)<br/>Rust zeno-stf + zkVM Validity Proofs (SP1 / RISC Zero)"]
        ZVM["Zenoglyphs VM (ZVM)<br/>1 Momentum (1s) = 1 Derived EVM Block"]
    end

    subgraph SentinelTier["Layer 1: Provisioned Sentinel Service Plane (Q1 Transport + R6/R5 Coded Custody)"]
        D1["Q1 Authenticated Batch Relay (D1) + Mandatory Direct Pillar Bypass (D0)"]
        VID["2D AVID (R6) / RedStuff (R5) Verifiable Shards + DAS (400M+ DA TPS Ceiling)"]
    end

    subgraph PillarDAG["Layer 2: Momentum-Mahi v5 Asynchronous Meta-DAG (Pi 5 Sovereign Envelope)"]
        SH["Profile B: Source-Native Steelhead (3Δ Mysticeti-C LEDGER + 5Δ Mahi-Mahi CONTROL)<br/>Fallback Profile C-AS: Pure Overlapping-Wave Mahi-Mahi (50B Ordered Parent Bitmap)"]
    end

    subgraph Projection["Layer 3: Engine-Neutral Adapter & 1-Second Virtual Momentums (go-zenon-v1)"]
        ADAPT["3-Horizon Crash-Safe Adapter (ZDC-MM-ER-01) + Kahn Causal Topo-Sort (F1 == F0)"]
        MOM["Momentum v3 (Frozen smt-v1 StateRoot) → Momentum v4 (1.0s Cadence, 0 Reorgs)"]
    end

    subgraph BitcoinL1["Ultimate PoW Anchor & BTC Settlement"]
        BTC["0-Byte Taproot-Tweaked Full-256b Checkpoints + FROST Vault + BitVM2 ZK Bridge"]
    end

    CH <-->|"Feeless 3Δ/5Δ Open & Settle"| SentinelTier
    SentinelTier --> PillarDAG
    PillarDAG --> ADAPT
    ADAPT --> MOM
    MOM <-->|"SettlementContract (#13) + StateRoot Proofs"| ZENO
    MOM -->|"Strict Integer-Second Engine API"| ZVM
    MOM --> BTC
    ZENO -->|"d_btc ZK_VALIDITY Proof (C12 Fix)"| BTC
```

---

## 4. Zero Rollout Dependency on `Zeno-L2`

**`Momentum-Mahi v5` does NOT wait on `Zeno-L2`, and `Zeno-L2` does NOT wait on `Momentum-Mahi v5`.**
* L1 consensus upgrades cleanly (`Stage 0` Transport → `Stage 1` `StateRootSpork` `Momentum v3` → `Stage 2` `MetaDagSpork` `Momentum v4`) with **zero external VM dependencies**.
* By adopting `Zeno-L2`'s exact frozen `smt-v1` `SHA3-256` state tree in `Stage 1` and preserving `1-second` integer timestamps in `Stage 2`, both `Zeno-L2` (`OffchainExecutionSpork`) and `ZVM` plug in seamlessly before or after the Meta-DAG cutover.
