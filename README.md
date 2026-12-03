# Zenon Consensus Upgrade: **Momentum-Mahi**

[![Docs](https://github.com/0x3639/zenon-consensus-upgrade/actions/workflows/docs.yml/badge.svg)](https://github.com/0x3639/zenon-consensus-upgrade/actions/workflows/docs.yml)

**Asynchronous Dual-Path Uncertified Meta-DAG Consensus & Multi-Million TPS Bitcoin Layer-2 Specification for Network of Momentum ([`0x3639/go-zenon-v1`](https://github.com/0x3639/go-zenon-v1))**

* **Syrius-Styled Docusaurus Portal:** [`https://0x3639.com/zenon-consensus-upgrade/`](https://0x3639.com/zenon-consensus-upgrade/)
* **LLM Single-File Complete Bundle (`llms-full.txt`):** [`llms-full.txt`](llms-full.txt) *(all 16 chapters in one clean Markdown file for Claude, GPT, Gemini, DeepSeek, or local models)*
* **LLM Structured Index (`llms.txt`):** [`llms.txt`](llms.txt)
* **Target Validator Implementation:** [`0x3639/go-zenon-v1`](https://github.com/0x3639/go-zenon-v1)

> *"Only the vision and the architecture design will matter. The implementation will be done by AI."*
> — **Mr. Kaine**

---

## Executive Summary

The 2020 Zenon whitepaper ([*Network of Momentum — Leaderless BFT Dual Ledger Architecture*](https://github.com/TminusZ/zenon-developer-commons/blob/main/References/2_ZENON_WHITEPAPER_(CORE_TEAM).pdf)) designed Zenon around **two decoupled ledgers**:
1. **The Block-Lattice (Transactional Ledger):** Every user and contract owns an autonomous account-chain (`AccountBlock`s), allowing non-conflicting accounts to author state transitions asynchronously without global lock contention.
2. **The Meta-DAG (Consensus Ledger):** All Pillar nodes concurrently construct a leaderless DAG using virtual voting (causal graph edges as implicit votes) plus a shared random coin fallback under full network asynchrony.

When Alphanet launched in [`zenon-network/go-zenon`](https://github.com/zenon-network/go-zenon), **only the Block-Lattice half was implemented**. The Meta-DAG was replaced with a sequential 10-second single-leader DPoS chain (`LegacyDposV1`) carrying single-Pillar signatures, no BFT quorum finality, and a 30-momentum (5-minute) rollback window. Meanwhile, [`0x3639/go-zenon-v1`](https://github.com/0x3639/go-zenon-v1) recently completed a clean-room, multi-core Go 1.26+ rewrite (`pebble/v2` MVCC storage, 4-stage parallel sync, zero external crypto dependencies, 300 Lean-checked Bend formal laws, and an explicit `ConsensusSwitcher` upgrade seam in `internal/consensus/engine`).

### Core Recommendation: Why **Momentum-Mahi** Supersedes Narwhal & Tusk

| Protocol Candidate | DAG Structure | Network Liveness Model | Single-Owner Latency | Shared-State Latency | Verdict for Zenon |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Legacy `go-zenon` (`LegacyDposV1`)** | Linear Chain (1 Pillar / 10s) | Synchronous slots; 30-blk reorgs | 10s – 300s (no BFT QC) | 20s – 300s (2 momentums) | **Current Baseline** (unsafe for BTC peg) |
| **Narwhal + Tusk** *(EuroSys '22)* | Certified DAG (RBC per vertex, 2–3Δ/round) | Asynchronous (3-round coin wave) | ~3,000 ms (6–9Δ) | ~3,000 ms (6–9Δ) | **Reject Tusk/RBC; Keep Worker Split** |
| **Narwhal + Bullshark** *(CCS '22)* | Certified DAG (RBC per vertex, 2–3Δ/round) | Partial Sync (async fallback slower) | ~1,500 ms (4Δ) | ~1,500 ms (4Δ) | **Reject** (certified-DAG CPU/RTT tax) |
| **Mysticeti / Mysticeti-FPC** *(NDSS '25, Sui)* | **Uncertified DAG** (1 sig/vertex, 1Δ/round) | Partial Sync (requires timeouts) | **~200 ms (2Δ FastPath)** | **~400 ms (3Δ lower bound)** | **Adopt Uncertified DAG + 2Δ FastPath** |
| **Mahi-Mahi** *(ICDCS '25)* | **Uncertified DAG** (1 sig/vertex, 1Δ/round) | **Asynchronous** (clockless + coin) | ~650 ms (4–5Δ) | **~650 ms (4–5Δ multi-leader)** | **Adopt Async 5Δ Coin Fallback** |
| **Momentum-Mahi (Proposed)** | **Uncertified Meta-DAG + Sentinel Batches** | **Optimistic Sync + Full Async Fallback** | **~200 ms (2Δ FastPath)** | **~400 ms normal / ~650 ms async** | **Recommended Upgrade for `go-zenon-v1`** |

*(Notation: `1Δ` denotes one wide-area network message hop among Pillars, typically ~80–130 ms globally.)*

---

## What Actually Bounds Throughput? (5 Physical Scaling Regimes)

Once **ordering & proof verification** (Pillars) is decoupled from **off-chain execution** ([Project Zeno Domains](https://github.com/TminusZ/zenon-developer-commons/tree/main/Project%20Zeno)) and **data availability** (Sentinels), theoretical capacity shifts across five physical regimes:

| Scaling Regime | Active Physical Bottleneck | First-Principles Equation | Theoretical Ceiling |
| :--- | :--- | :--- | :--- |
| **0. Raw L1 Block-Lattice** *(No rollups; full ~250 B `AccountBlock`s)* | Pillar/Sentinel sig verify + 256-striped `AccountPool` Pebble IOPS | `~250 B/tx` across 32-core striped `AccountPool` + 32 B Sentinel `BatchDigest`s | **250,000 – 400,000 TPS** |
| **1. Unsharded Rollup DA** *(Every node mirrors 100% of ZK state-diffs on 1 Gbps)* | Single-node NIC ingress (`1 Gbps = 125 MB/s`) | `(125 MB/s) ÷ (12 B/tx compressed ZK state-diff)` *(uses `<0.5%` of L1 consensus)* | **~10,400,000 TPS** |
| **2. Sharded Sentinel DAS** *(2D Reed-Solomon + Data Availability Sampling across Sentinels)* | Aggregate Sentinel network bandwidth (`S` shards × `B_shard`) | `(100 shards × 50 MB/s) ÷ (12 B/tx)` *(scales linearly `O(S)` as Sentinels join)* | **400,000,000+ TPS** |
| **3. L1 Recursive ZK Proof Anchor** *(Validium / Sovereign Domain DA + IVC recursive SNARKs)* | Pillar batch-pairing verification CPU (`Groth16` ~0.2 ms amortized/core) | `80,000 proofs/s (16 cores) × (10,000 to 100,000 txs/recursive proof)` | **800M – 8B+ TPS** *(prover-bound, not L1-bound)* |
| **4. Edge PTLCs & Commit Channels** *(Peer-to-peer / Lightning-style state channels)* | Zero L1 consensus or DA bytes per off-chain hop (~200 ms FastPath open/close) | `O(Active Peer-to-Peer Channel Pairs)` | **Unbounded** *(linear in network users)* |

---

## Documentation Chapters (`website/docs/`)

| # | Chapter | Summary |
| :---: | :--- | :--- |
| **01** | [`intro.md`](website/docs/intro.md) | Executive Overview, end-to-end Mermaid stack diagram, and comparison matrix. |
| **02** | [`research/whitepaper-vs-mainnet.md`](website/docs/research/whitepaper-vs-mainnet.md) | Forensics comparing the 2020 Zenon Whitepaper vs. live Alphanet (`go-zenon`, `go-zenon-v1`, `zenon-rs`). |
| **03** | [`research/community-and-commons-synthesis.md`](website/docs/research/community-and-commons-synthesis.md) | Synthesis of [`roadmap.zenon.foo`](https://roadmap.zenon.foo/) and [`TminusZ/zenon-developer-commons`](https://github.com/TminusZ/zenon-developer-commons) (*Project Zeno*, *Interstellar Meta-DAG*, *SMT Alignment*, *Sentinels*, *Commit Channels*). |
| **04** | [`research/dag-bft-comparison.md`](website/docs/research/dag-bft-comparison.md) | Deep evaluation of Narwhal & Tusk, Bullshark, Mysticeti/Mysticeti-FPC, and Mahi-Mahi; Sui vs. Zenon dual-ledger analysis. |
| **05** | [`research/throughput-and-scaling-math.md`](website/docs/research/throughput-and-scaling-math.md) | First-principles byte, CPU, NVMe, and Data Availability derivations across all 5 scaling regimes. |
| **06** | [`specification/system-model-and-crypto.md`](website/docs/specification/system-model-and-crypto.md) | Stake quorums (`ζ_E`, `η_E`), asynchronous safety/liveness model, `BLS12-381` + PoP, `FROST` (`RFC 9591`), `Equi-X`, and DKG. |
| **07** | [`specification/sentinel-workers-and-routing.md`](website/docs/specification/sentinel-workers-and-routing.md) | Layer 1: `WorkerBatchProto`, Reed-Solomon `(k, N)` DA invariants, and Home-Pillar rendezvous anti-duplication routing. |
| **08** | [`specification/uncertified-meta-dag.md`](website/docs/specification/uncertified-meta-dag.md) | Layer 2: Uncertified `DagVertexProto`, clockless round engine, `2Δ` FastPath safety theorems, and `3Δ`/`5Δ` Mysticeti-C + Mahi-Mahi commit rules. |
| **09** | [`specification/virtual-momentum-projection.md`](website/docs/specification/virtual-momentum-projection.md) | Layer 3: **Algorithm 1 (`ProjectVirtualMomentum`)**, Kahn causal topological sort, inline `ContractReceive`, `Momentum` v3/v4, and `AccountBlock` v2 `Equi-X`. |
| **10** | [`bitcoin-l2/zeno-domain-settlement.md`](website/docs/bitcoin-l2/zeno-domain-settlement.md) | Project Zeno Domain Settlement Layer, Groth16/Plonk batch proofs, and unified L1/L2 depth-256 `SHA3-256` Sparse Merkle Tree. |
| **11** | [`bitcoin-l2/trust-minimized-btc-bridge.md`](website/docs/bitcoin-l2/trust-minimized-btc-bridge.md) | `L1_RELAYED` Bitcoin SPV peg-in, Dual-Tier `FROST` Taproot + `BitVM2` (`1-of-N` honest) peg-out, and Babylon Bitcoin PoW checkpoints. |
| **12** | [`implementation/go-zenon-v1-blueprint.md`](website/docs/implementation/go-zenon-v1-blueprint.md) | Concrete `0x3639/go-zenon-v1` blueprint (`L0`–`L9` DAG, `ConsensusSwitcher`, `OWNERSHIP.tsv` lock ranks, pure-Go crypto, 256-striped `AccountPool`). |
| **13** | [`implementation/formal-verification-and-fuzzing.md`](website/docs/implementation/formal-verification-and-fuzzing.md) | Bend 2.0.40 + Lean 4.34.0 Suites 12–14, native Go fuzzers, 3-way mixed-validator cluster phases 11–14, and 8 adversarial threat defenses. |
| **14** | [`roadmap/staged-spork-roadmap.md`](website/docs/roadmap/staged-spork-roadmap.md) | Phased spork rollout (Stage 0 → Phase A → Phase B → Phase C), node hardware/bandwidth budgets, and governance decision gates. |
| **15** | [`roadmap/llm-hostile-review-guide.md`](website/docs/roadmap/llm-hostile-review-guide.md) | Copy-paste prompts and protocol for running hostile LLM consensus audits and `go-zenon-v1` work-package planning. |
| **16** | [`references.md`](website/docs/references.md) | Master sourced bibliography & ecosystem attributions. |

---

## Local Development (Syrius-Styled Docusaurus Site)

```sh
cd website
npm ci
npm start        # Regenerates llms.txt + llms-full.txt and starts dev server on :3000
npm run typecheck
npm run build    # Regenerates llms.txt + llms-full.txt and builds static site into website/build/
```

---

## License

Released under the [MIT License](LICENSE).
