---
id: staged-spork-roadmap
title: Staged Spork Upgrade Roadmap & Hardware Guide
sidebar_label: Staged Spork Roadmap
---

# Staged Spork Upgrade Roadmap & Community Governance Plan

Rather than delaying consensus upgrades behind a multi-year "all-or-nothing" rewrite—or building throwaway intermediate protocols—this roadmap sequences **four additive, spork-gated stages** on [`0x3639/go-zenon-v1`](https://github.com/0x3639/go-zenon-v1). Every stage delivers immediate standalone utility, preserves 100% historical chain replay, and directly unblocks Zenon's **Bitcoin Layer-2** milestones (`[R14, R15]`).

---

## 1. Visual Upgrade Timeline & Dependency Flow

```mermaid
flowchart TD
    S0["Stage 0: Unlock Governance & Activate Merged Primitives<br/>• Pillar Upgrade Governance / Multisig (Retire Single Spork Key)<br/>• Activate Libp2pSpork + DynamicPlasmaSpork (Already Live in go-zenon-v1)"]
    PA["Phase A: FastFinalitySpork + EquiXSpork (Momentum v3 · AccountBlock v2)<br/>• BLS12-381 + FROST Keys & On-Chain DKG<br/>• 2s Cadence + BFT ParentQC (MaxReorgDepth = 0) + Depth-256 SHA3 StateRoot<br/>• 256-Striped AccountPool + Equi-X (~50 µs) Client PoW"]
    BTC1["Bitcoin Milestone 1 Unlocked!<br/>• Light Sentries (Syrius State-Proof Verification)<br/>• Tier-1 FROST Taproot zBTC Peg (Under Cap) + PTLC Atomic Swaps<br/>• Babylon-Style Bitcoin Checkpoint Anchoring"]
    PB["Phase B: MomentumMahiSpork (Momentum v4 · Full Dual-Path Meta-DAG)<br/>• Clockless Uncertified Meta-DAG via ConsensusSwitcher<br/>• 2Δ (~200 ms) Block-Lattice FastPath + Pipelined Send → Receive<br/>• 3Δ Mysticeti-C + 5Δ Mahi-Mahi Coin Total Order + Inline ContractReceive"]
    PC["Phase C: SentinelWorkersSpork + Zeno ZK Settlement (Multi-Million TPS L2)<br/>• Sentinel (k, N) Reed-Solomon Batches & 2D DAS (250k–400k L1 TPS; 400M+ DAS TPS)<br/>• Project Zeno Settlement Contract + Groth16/Plonk Batch Verifier<br/>• Tier-2 BitVM2 (1-of-N Honest) Institutional BTC Vault"]

    S0 --> PA
    PA --> BTC1
    PA --> PB
    BTC1 --> PC
    PB --> PC
```

---

## 2. Detailed Breakdown of Each Upgrade Stage

### Stage 0: Governance Unlock, `Libp2pSpork` & `DynamicPlasmaSpork`
* **Engineering Effort:** `4 – 6 Engineer-Months` *(Dynamic Plasma & libp2p are already implemented and fuzz-tested in `go-zenon-v1`!)*
* **Scope:**
  1. Replace single-key spork activation with **on-chain Pillar supermajority governance** (activated via the `CommunitySporkAddress` renewal window `[R14]` or coordinated Pillar release).
  2. Activate `Libp2pSpork` (`/znn/eth/1` + `/znn/kad/1.0.0` Noise XX / Yamux transport) and `DynamicPlasmaSpork` (`Momentum` v2 adaptive `NextFusionPrice` / `NextWorkPrice`).
* **Gate to Proceed:** 8 weeks of clean multi-implementation testnet soak (`go-zenon-v1` + `go-zenon` + `zenon-rs`, `0` diffs).

### Phase A: `FastFinalitySpork` & `EquiXSpork` (`Momentum` v3, `AccountBlock` v2)
* **Engineering Effort:** `8 – 12 Engineer-Months`
* **Why Phase A Comes Before the Full DAG:** As highlighted on `roadmap.zenon.foo` `[R14]`, **the `zBTC` bridge and Light Sentries need irreversible BFT finality and `StateRoot`s immediately**—they do not need to wait for the full DAG! Building `BLS12-381`, `FROST`, `ConsensusDKG`, `internal/trie` (`StateRoot`), 256-way `AccountPool` striping, and `Equi-X` in Phase A de-risks `60%` of Momentum-Mahi's cryptography and state layer while keeping the simple single-proposer block loop (`BlockTime` tightened from `10s → 2s`).
* **Deliverables:**
  * `Momentum` v3 carrying `StateRoot` (`SHA3-256` depth-256 SMT) and `ParentQC` (`>= ζ_E` `BLS12-381` aggregate signature + periodic `FROST` `BIP-340` checkpoint signature).
  * `MaxReorgDepth = 0` (30-momentum rollbacks permanently retired).
  * `AccountBlock` v2 with `Equi-X` (`~50 µs` verify) PoW + 256-striped `AccountPool`.
  * **Unlocks:** `Syrius` browser/mobile Light Sentries, Tier-1 `FROST` `zBTC` Taproot vault (capped), `PTLC` Bitcoin swaps, and Bitcoin L1 checkpoint anchoring!

### Phase B: `MomentumMahiSpork` (`Momentum` v4 — Full Uncertified Meta-DAG)
* **Engineering Effort:** `14 – 20 Engineer-Months`
* **Scope:**
  1. Activate `MomentumMahiEngine` behind `go-zenon-v1`'s `ConsensusSwitcher` (`internal/consensus/engine/switcher.go`).
  2. Enable `/znn/dag/vertex/1`, `/znn/dag/batch/1` (colocated worker mode), `/znn/dag/sync/1`, and Home-Pillar rendezvous routing.
  3. Enable **`2Δ` (~200 ms) Block-Lattice FastPath** (`IsFastPathCertified` + pipelined `UserReceive`) and **`3Δ` Mysticeti-C / `5Δ` Mahi-Mahi** `ProjectVirtualMomentum` (Algorithm 1 Kahn causal topo-sort + inline `ContractReceive`).
* **Gate to Proceed:** All 14 `Bend 2.0.40 + Lean 4.34.0` suites pass (`100%` witnessed mutants caught) + 14-phase adversarial cluster fuzzing (`0` splits under simulated BGP partitions and 33% Byzantine equivocators).

### Phase C: `SentinelWorkersSpork` & Project Zeno ZK `Settlement`
* **Engineering Effort:** `14 – 22 Engineer-Months` (parallelizable across core consensus and Zeno domain teams)
* **Scope:**
  1. Upgrade Sentinel nodes to run external Reed-Solomon `(k, N)` `WorkerBatch` dispersal and **2D Data Availability Sampling (DAS)** (`250k–400k` raw L1 TPS; `10.4M → 400M+` L2 rollup TPS), paid directly via protocol fee/reward shares.
  2. Activate Project Zeno's **`Settlement` embedded contract** (`L1_NATIVE` + `L1_RELAYED` Bitcoin SPV + `Groth16`/`Plonk` validity-proof verifier).
  3. Launch Tier-2 **`BitVM2` (Clementine `[R10]`)** `1-of-N` honest Bitcoin bridge consuming SNARK proofs of `MomentumQC` + `Settlement.outboxRoot`.

---

## 3. Node Hardware & Bandwidth Envelopes (Protecting Decentralization)

Momentum-Mahi strictly preserves Zenon's three-tier hardware accessibility (`[R1, R15]`):

| Node Role | CPU / RAM Target | Storage & IOPS | Network Bandwidth | What It Verifies |
| :--- | :--- | :--- | :--- | :--- |
| **Sentry / Light `Syrius`** *(Browser, Mobile, Desktop)* | `1–2 vCPU` · `512 MiB – 2 GiB RAM` | `< 500 MiB` (own account-chain + headers) | `< 1 Mbps` burst | `MomentumQC` (`BLS`/`FROST`), BTC checkpoints, `SHA3-256` SMT `StateRoot` proofs, DAS random samples (`< 15 KB/batch`). |
| **Syrius Embedded Full Verifier** *(Desktop / Home NUC)* | `4–8 Cores` · `8–16 GiB RAM` | `1–2 TB NVMe SSD` (prunable historic batches) | `50 – 200 Mbps` | Every `MomentumQC`, `ProjectVirtualMomentum` state transition, own/watched L1 chains, and DAS availability sampling. |
| **Sentinel Worker Node** *(Paid Public-IP Infrastructure)* | `8–16 Cores` · `16–32 GiB RAM` | `2–4 TB NVMe SSD` (rolling DA shard window) | `250 Mbps – 1 Gbps` | Pre-verifies `Ed25519` + `Equi-X`, encodes/serves 2D Reed-Solomon DAS shards, relays `L1_RELAYED` Bitcoin SPV proofs. |
| **Pillar Consensus Validator** *(Stake-Backed Consensus)* | `16–32 Cores` · `32–64 GiB RAM` | `2–4 TB Enterprise NVMe` (`pebble/v2`) | `500 Mbps – 1 Gbps` | Proposes/validates uncertified `DagVertex` stream, runs `2Δ`/`3Δ`/`5Δ` engine, signs `BLS` + `FROST` QCs, executes `Settlement` ZK verifiers. |

---

## 4. Community Governance Decision Gates

1. **RFC Review & Hostile Audit Window:** Community members, Pillar operators, `TminusZ` / `zenon-developer-commons` researchers, and independent LLM/security auditors review this specification and file findings as GitHub Issues on [`0x3639/zenon-consensus-upgrade`](https://github.com/0x3639/zenon-consensus-upgrade).
2. **ZIP Formalization:** Freeze wire numbers and spork placeholder hashes into formal Zenon Improvement Proposals (`ZIP-FastFinality`, `ZIP-EquiX`, `ZIP-MomentumMahi`, `ZIP-ZenoSettlement`).
3. **Alphanet Canary & Mixed-Client Parity:** Coordinate simultaneous support (or clean spork-height handoff) across `0x3639/go-zenon-v1` and `0x3639/zenon-rs` before any Pillar `ActivateSpork` vote on `chainId = 1`.
