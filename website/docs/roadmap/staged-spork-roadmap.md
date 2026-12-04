---
id: staged-spork-roadmap
title: 4-Stage Decoupled Spork Rollout & Hardware Guide (v5)
sidebar_label: 4-Stage Spork Rollout
---

# 4-Stage Decoupled Spork Rollout & Sovereign Hardware Envelope (`v5`)

`Momentum-Mahi v5` rolls out on [`0x3639/go-zenon-v1`](https://github.com/0x3639/go-zenon-v1) (and [`0x3639/zenon-rs`](https://github.com/0x3639/zenon-rs)) across **four additive, zero-downtime stages**—retiring the throwaway `Phase A` BFT-DPoS of `v4` (`C11` closed), preserving **zero rollout dependency on `Zeno-L2`**, and keeping Pillar validation accessible on a **Raspberry Pi 5 (`H08` closed)**.

---

## 1. Visual Rollout & Decoupled Ecosystem Tracks

```mermaid
flowchart TD
    S0["Stage 0: Client Hardening, Q1 Sentinel Relay & Gates G1–G8 (No Consensus Spork!)<br/>• Activate Libp2pSpork + DynamicPlasmaSpork + Pillar Governance<br/>• Ship 25 Mbps Root Shaper + Q1 Sentinel Sidecar (D1 + 10% D0 Bypass)<br/>• Qualify Steelhead (Profile B) & Mahi-Mahi (Profile C-AS) on Physical Pi 5 WAN"]
    S1["Stage 1: StateRootSpork (Momentum v3 · Still 10s LegacyDposV1)<br/>• Frozen smt-v1 Depth-256 SHA3-256 StateRoot (Byte-Identical to Zeno-L2)<br/>• Offline Snapshot Prebuilder (Near-Zero Pillar Upgrade Downtime)<br/>• Unlocks Syrius ~1.2 KB Trustless State Proofs & <30m Fast-Sync"]
    S2["Stage 2: Shadow DAG Warmup → MetaDagSpork (Momentum v4 · EquiXSpork)<br/>• 2+ Epochs Non-Authoritative Shadow Mesh over /znn/dag/vertex/v1<br/>• Atomic Cutover via ConsensusSwitcher to Steelhead / Mahi-Mahi (50B Bitmap)<br/>• ~350 ms (3Δ) Healthy / 5Δ Async Coin → 1.0s Public Momentums (0 Reorgs, ZVM-Safe)"]
    T3A["Track 3A (No Zeno Required):<br/>• PTLC + Lightning Edge Channels (Unbounded TPS)<br/>• FROST (>67% Pillar) BTC Vault<br/>• Full-256b Taproot BTC Checkpoints"]
    T3B["Track 3B (Independent Zeno-L2 Schedule):<br/>• OffchainExecutionSpork (Settlement #13)<br/>• Zeno Phase 2 ZK_VALIDITY (WASM / EVM / d_btc)<br/>• BitVM2 (1-of-N) Institutional BTC Vault (C12 Safe)"]
    T3C["Track 3C (Future Scale Horizon):<br/>• R6 2D AVID / R5 RedStuff Sharded Sentinel DA<br/>• N = 400–1,000+ Sparse DAG (Bluestreak + Async Coin)<br/>• Package 02 Persistent 2Δ FastPath (F3)"]

    S0 --> S1
    S1 --> S2
    S1 -.->|"Can Activate Before OR After Stage 2!"| T3B
    S2 --> T3A
    S2 --> T3B
    S2 --> T3C
```

---

## 2. Stage-by-Stage Engineering & Activation Plan

### Stage 0: `go-zenon-v1` Hardening, `Q1` Sentinel Relay & `G1–G8` Qualification *(Zero Consensus Risk)*
* **Mainnet Scope:**
  1. Transition single-key spork activation to **Pillar supermajority governance** and activate `Libp2pSpork` + `DynamicPlasmaSpork` (already implemented and fuzz-verified in `go-zenon-v1`).
  2. Deploy the **`25 Mbps` TX / `100 Mbps` RX sliding-window root shaper** (`internal/protocol/budget.go`) and optional **`Q1` Untrusted Sentinel Transport sidecar (`znnd-sentinel-d1`)** with mandatory `10%` `D0` direct Pillar bypass.
* **Testnet Qualification (`G1–G8`):** Qualify **Source-Native `Steelhead` (`Profile B`)** against **Source-Native `Mahi-Mahi` (`Profile C-AS`)** (plus `Mysticeti-C` / `Starfish-Speed` / `Bluestreak` controls) on `>= 3` physical Raspberry Pi 5 voting nodes over shaped `100/25 Mbps` WAN links (`100–250 ms` RTT). If `Steelhead`'s interval-adaptation layer misses any gate while pure `Mahi-Mahi` passes all `G1–G8`, Stage 2 ships `Profile C-AS` directly—preserving mandatory asynchronous liveness in both outcomes!

### Stage 1: `StateRootSpork` (`Momentum v3` on Unchanged `10s` Schedule)
* **Isolate State From Consensus:** Activate the frozen `smt-v1` `SHA3-256` Sparse Merkle Tree (`StateRoot` on `Momentum Version = 3`) while keeping `10s` `LegacyDposV1` untouched.
* **Near-Zero Downtime Upgrade:** Operators run `znnd state-tree prebuild` offline against a Pebble snapshot so `chain.Init` catches up only the final delta in seconds.
* **Standalone Value:** `Syrius` desktop/mobile/browser wallets gain `~1.2 KB` trustless balance & storage proofs (`ledger.getProof`) and `< 30 min` sovereign checkpoint bootstrap (`RFC-05`)—and `Zeno-L2`'s exact `Momentum v3` dependency is permanently satisfied.

### Stage 2: Shadow Mesh Warmup → `MetaDagSpork` & `EquiXSpork` (`Momentum v4`)
1. **Live Shadow Warmup (`2+` Epochs Pre-Spork):** Upgraded Pillars form the `/znn/dag/vertex/v1` mesh and run **non-authoritative shadow consensus rounds** alongside live `LegacyDposV1`, verifying `50B` bitmap reconstruction, quantized `ADKG` shares, and Pi 5 resource margins in production before changing chain authority.
2. **Atomic Height Cutover (`H_cutover`):** Once `> 85%` of active stake passes shadow telemetry, governance activates `MetaDagSpork` at epoch boundary `H_cutover`:
   * `ConsensusSwitcher` hands authority to the qualified `Momentum-Mahi v5` engine (`Steelhead` / `Mahi-Mahi`) behind the 3-horizon `ZDC-MM-ER-01` adapter.
   * Internal DAG commits (`~350 ms` `3Δ` healthy / `5Δ` async coin) coalesce into **`1.0 s` `Momentum v4` blocks** (`MaxReorgDepth = 0`, `MomentumsPerEpoch = 86,400`, `AccountBlock v2` `Equi-X` ~50 µs client PoW).

### Stage 3: Independent Parallel Tracks (`3A` BTC, `3B` `Zeno-L2`, `3C` `N > 400` & `2D AVID`)
* **Track 3A (Standalone Bitcoin Interop & Unbounded Edge TPS):** Launch `FROST` (`RFC 9591`) capped Taproot vaults, full-256-bit Taproot-tweaked BTC checkpoints, and scale **Regime 4 Edge Channels (`PTLC`s, Lightning, `Zenon Commit Channels v1.5`)** with zero L1 bytes per hop.
* **Track 3B (`Zeno-L2` + `BitVM2` Institutional Vault):** Activate `OffchainExecutionSpork` (`SettlementContract` `#13`) whenever `Zeno-L2` Phase 2 (`ZK_VALIDITY`) is ready, unlocking WASM/EVM domains and `C12`-safe **`BitVM2`** institutional BTC vaults backed by `d_btc` validity SNARKs.
* **Track 3C (Long-Term Horizon):** Deploy `R6 2D AVID` / `R5 RedStuff` sharded Sentinel DA (`400M+` DA TPS ceiling) and evaluate **`Bluestreak` + Async Coin** as Zenon scales past `400–1,000+` active Pillars.

---

## 3. Sovereign vs. Provisioned Hardware Envelopes (`H08` Resolution)

`Momentum-Mahi v5` explicitly separates **Sovereign Commodity Validation (`RFC-00`)** from **Provisioned Service Roles**:

| Node Role | Reference Hardware Target | Network Link | Storage & Endurance | Mandatory or Opt-In? |
| :--- | :--- | :--- | :--- | :--- |
| **Sentry / Light `Syrius`** *(Mobile, Browser, Edge)* | `1–2 vCPU` · `512 MB – 2 GB RAM` | `< 1 Mbps` burst | `< 500 MB` (own chain + headers + channel state) | **End-user wallet** (runs Regime 4 unbounded edge channels!) |
| **Sovereign Pillar Validator** *(`RFC-00` Baseline)* | **Raspberry Pi 5** (`4× Cortex-A76`, `8 GB RAM`, `<= 6.5 GB` RSS, `<= 12 W` DC) | **`100 Mbps` RX / `25 Mbps` TX** (`<= 15 Mbps` control) | **`1 TB` NVMe** (`<= 150 TB/yr` SMART writes) | **Baseline Consensus Validator** (`250–2,000` complete L1 pay/s + L2 proof verify) |
| **Provisioned Sentinel Node** *(`Q1` Relay + `R6/R5` Custody)* | `8–16 Cores` · `16–32 GB RAM` | **`200 Mbps – 1 Gbps`** symmetric VPS / bare-metal | `2–4 TB NVMe` (`30–90d` coded segments & DA shards) | **Incentivized Public-IP Service Role** (never holds voting authority) |
| **Domain Executor / ZK Prover** *(`Zeno-L2` / `ZVM`)* | `16–32 Cores` · `64 GB RAM` + optional GPU prover | `500 Mbps – 1 Gbps` | `2–4 TB NVMe` (domain state + witness staging) | **Opt-In Off-Chain Role** (`DT-8` fee revenue; open fallback `S3`) |
