# Zenon Consensus Upgrade: **Momentum-Mahi v5 (`ZNN-SPEC-CONSENSUS-v5`)**

[![Docs](https://github.com/0x3639/zenon-consensus-upgrade/actions/workflows/docs.yml/badge.svg)](https://github.com/0x3639/zenon-consensus-upgrade/actions/workflows/docs.yml)

**Asynchronous Uncertified Meta-DAG Consensus (`Steelhead` / `Mahi-Mahi`), Unbounded Edge TPS Across 5 Scaling Regimes & Trust-Minimized Bitcoin Layer-2 Specification for Network of Momentum ([`0x3639/go-zenon-v1`](https://github.com/0x3639/go-zenon-v1))**

* **Syrius-Styled Docusaurus Portal:** [`https://0x3639.com/zenon-consensus-upgrade/`](https://0x3639.com/zenon-consensus-upgrade/)
* **LLM Single-File Complete Bundle (`llms-full.txt`):** [`llms-full.txt`](llms-full.txt) *(all 17 chapters in one clean Markdown file for Claude, GPT, Gemini, DeepSeek, or local models)*
* **LLM Structured Index (`llms.txt`):** [`llms.txt`](llms.txt)
* **Hostile Review `ZDC-FRONTIER-MM4-HR-001` & `ZDC-MM-ER-01` Disposition (`31/31` IDs):** [`website/docs/roadmap/hostile-review-v4-disposition.md`](website/docs/roadmap/hostile-review-v4-disposition.md)
* **Target Validator Implementation:** [`0x3639/go-zenon-v1`](https://github.com/0x3639/go-zenon-v1)

> *"Only the vision and the architecture design will matter. The implementation will be done by AI."*
> — **Mr. Kaine**

---

## Executive Summary (`Momentum-Mahi v5`)

The 2020 Zenon whitepaper ([*Network of Momentum — Leaderless BFT Dual Ledger Architecture*](https://github.com/TminusZ/zenon-developer-commons/blob/main/References/2_ZENON_WHITEPAPER_(CORE_TEAM).pdf)) established **two non-negotiable architectural pillars**:
1. **Mandatory Asynchronous Liveness (§IV-B):** Consensus must continue finalizing blocks under arbitrary network delays, targeted leader DDoS, and adaptive BGP partitions without relying on fragile view-change timeout tuning.
2. **Feeless Dual-Ledger + Unbounded Edge Scaling:** Every user and contract owns an autonomous Block-Lattice chain (`AccountBlock`s) powered by regenerating `QSR` Plasma or lightweight client PoW (`Equi-X`), keeping L1 validation sovereign on commodity hardware while scaling outward through ZK settlement domains, sharded Sentinel DA, and **unbounded peer-to-peer edge channels (`PTLC`s, Lightning, Commit Channels)**.

Following [`TminusZ`'s 31-finding Hostile Review (`ZDC-FRONTIER-MM4-HR-001`)](https://github.com/TminusZ/zenon-developer-commons/blob/main/docs/research/frontier/Momentum_Mahi_v4_Hostile_Review_v1.0_tminusz.md), [`Momentum-Mahi Engineering Reconciliation Package 01 (`ZDC-MM-ER-01`)`](https://github.com/TminusZ/zenon-developer-commons/blob/main/docs/research/frontier/Momentum_Mahi_Consensus_Reconciliation_v1.0_tminusz.md), the **Frontier** research series (`RFC-00–05`, Volumes I–III, `Impulse-Z`), **Bluestreak** (`ePrint 2026/898`), **Starfish-Speed** (`ePrint 2025/567`, `IIP-12`), and a byte-level audit against [`Zeno-L2`](https://github.com/Zeno-L2), **`Momentum-Mahi v5`** upgrades `v4` across every layer:

### Consensus Architecture Matrix (`v5` — Mandatory Asynchronous Liveness)

Per `ZDC-MM-ER-01 §1 & §9.1`, **because asynchronous liveness is mandatory, partial-synchrony-only engines (`Mysticeti-C` alone, `Starfish` alone, `Bluestreak` alone) cannot serve as the terminal mainnet consensus engine**—they serve strictly as qualification baselines and wire/dissemination references:

| Protocol / Profile | Liveness Guarantee | Wire Metadata (`N=400`, `4 Hz`) | Healthy / Async Commit | Role in `Momentum-Mahi v5` |
| :--- | :--- | :--- | :--- | :--- |
| **`LegacyDposV1` (`go-zenon`)** | Sync slots; 30-blk reorgs | Linear (1 Pillar / 10s) | `10s – 300s` | **Stage 0/1 Baseline** (unsafe for BTC peg) |
| **`Narwhal + Tusk` (`P1`)** | Asynchronous (certified) | Certified DAG (`2–3Δ`/round) | `~3,000 ms` (`6–9Δ`) | **Certified Async Control** (reject cert tax) |
| **`Mysticeti-C` / `Starfish-Speed` (`C-PS` / `Q3`)** | Partial Sync **Only** | `242–370 B` (`50B` bitmap) | `~350 ms` (`3Δ`) / **Stalls pre-GST** | **Stage 0 Qualification Control** *(ineligible alone under mandatory async)* |
| **`Bluestreak` (`P3`, `ePrint 2026/898`)** | Partial Sync **Only** | **`~256–320 B` ordinary (`O(1)`)** | `~450 ms` (`4.5Δ`) / **Stalls pre-GST** | **`N > 400` Sparse Metadata Horizon** *(requires async coin proof before adoption)* |
| **Pure `Mahi-Mahi` (`Profile C-AS`)** | **Asynchronous (`100%` Coin)** | `242–370 B` (`50B` ordered bitmap) | **`5Δ` (`~650 ms` expected)** | **Guaranteed Pure-Async Fallback Engine** *(overlapping 5-round waves + weighted BLS coin)* |
| **Source-Native `Steelhead` (`Profile B`)** | **Asynchronous (`3Δ` + `5Δ` Coin)** | `242–370 B` (`50B` ordered bitmap) | **`3Δ` (`~350 ms`) healthy / `5Δ` async** | **#1 Primary `Momentum-Mahi v5` Engine** *(isolated `LEDGER` vs. `CONTROL(scan_id)` domains)* |
| **Retired `Momentum-Mahi v4` (`Profile A`)** | Unproved custom 5-round | Explicit refs (`177+ Mbps`) | Had `C01–C05` seam bugs | **Demoted to Negative-Test Regression Harness** |

### Preserving All 5 Concentric Scaling Regimes (To Unbounded Edge TPS)

| Scaling Regime | Hardware / Role Envelope | Active Physical Bound | Capacity Ceiling |
| :--- | :--- | :--- | :--- |
| **0a. Sovereign L1 Block-Lattice** | **Raspberry Pi 5 Pillar** (`4c, 8GB, 100/25 Mbps, RFC-00`) | `25 Mbps` residential uplink & `150 TB/yr` NVMe endurance | **`250 – 2,000` completed feeless L1 payments/s** (`500 – 4,000` blocks/s) |
| **0b. Enterprise L1 Ceiling** | Provisioned `16–32c` / `1 Gbps` node | Multi-core `Ed25519`/`Equi-X` + 256-striped `AccountPool` | **`250,000 – 400,000` raw L1 `AccountBlock`s/s** *(data/compute bound)* |
| **1. Unsharded `Zeno-L2` Rollup DA** | `1 Gbps` (`125 MB/s`) mirror + L1 SNARK check (`<0.5%` L1 load) | `125 MB/s ÷ 12 B/tx` compressed ZK state-diff | **`~10,400,000 TPS`** *(data-plane ceiling)* |
| **2. Sharded Sentinel VID + DAS** | `S` provisioned Sentinels (`2D AVID` `R6` / `RedStuff` `R5`) | `(S × 50 MB/s) ÷ 12 B/tx` (`O(S)` horizontal DA scaling) | **`400,000,000+ TPS`** *(sharded DA ceiling; prover-gated)* |
| **3. Recursive ZK Proof Anchor** | Sovereign/Validium DA + recursive `Groth16` batch verify | Off-chain GPU provers + L1 pairing CPU | **`800M – 8B+ TPS`** *(verifier ceiling)* |
| **4. Edge `PTLC`s, Lightning & Commit Channels** | Peer-to-peer wallets, Lightning nodes & autonomous agents | **`0` L1 or DA bytes per off-chain hop** (`3Δ/5Δ` channel open/close) | **Unbounded Edge TPS** *(`O(Active Edge Pairs)`)* |

---

## Zero Rollout Dependency on `Zeno-L2`

**`Momentum-Mahi v5` has zero rollout dependency on `Zeno-L2`**—consensus ships cleanly on its own 4-stage spork schedule while preserving 100% byte-for-byte compatibility (`smt-v1` `StateRoot` on `Momentum v3`, `1-second` `ZVM`-safe public `Momentum v4`, `SettlementContract` `#13`, and `BitVM2` + `Zeno-L2` `d_btc` `ZK_VALIDITY` vaults).

```bash
cd website
npm install
npm run build   # Generates static/llms.txt, static/llms-full.txt, and production site
npm run start   # Local preview server
```
