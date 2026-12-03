---
id: community-and-commons-synthesis
title: Roadmap & Developer Commons Synthesis
sidebar_label: Roadmap & Commons Research
---

# Synthesis of `roadmap.zenon.foo` & `TminusZ/zenon-developer-commons`

This specification builds directly upon—and credits—the body of architectural research compiled by the Zenon community across [`roadmap.zenon.foo`](https://roadmap.zenon.foo/) `[R14]` and [`TminusZ/zenon-developer-commons`](https://github.com/TminusZ/zenon-developer-commons) `[R15–R19]`.

---

## 1. Key Takeaways from `roadmap.zenon.foo` ("The Road to Phase 1")

The October 2026 community roadmap draft `[R14]` evaluated the 2020 whitepaper and Mr. Kaine's 2021–2023 notes against 2024–2026 production lessons across the wider industry, identifying four pivotal technology updates:

| Earlier Assumption (2020–2023) | Modernized Direction (`roadmap.zenon.foo`) | Technical Justification Adopted in This Spec |
| :--- | :--- | :--- |
| **Narwhal & Tusk Consensus** | **Mysticeti** or **Mahi-Mahi** | Sui replaced Narwhal/Bullshark with Mysticeti in 2024 `[R5]`; IOTA Rebased followed in 2025 `[R18]`; Mahi-Mahi (ICDCS 2025 `[R6]`) is Tusk's uncertified sub-second asynchronous successor. |
| **RandomX Client PoW** | **`Equi-X` Asymmetric Puzzle** | RandomX requires **256 MiB RAM and up to ~15 ms** to verify a single hash `[R7]`, capping PoW verification at ~65 tx/s/core. Tor's **`Equi-X`** (`HashX` + `Equihash(60,3)` `[R7, R8]`) verifies in **~50 µs with 2 MiB** (~20,000 checks/s/core). |
| **Pillar-Run Extension Chains** | **Base-Layer-Checked Rollups (Domains)** | Cosmos Hub deprecated replicated Interchain Security in 2026 after high validator operational burden and poor economics; succinct proof-checked settlement domains keep Pillars lightweight. |
| **Paid Merge-Mined PoW & GG20 TSS** | **Bitcoin Checkpoints + `FROST` + `BitVM2`** | Babylon-style BTC timestamping `[R12]` stops long-range PoS forks without miner inflation. **FROST (`RFC 9591` `[R9]`)** replaces GG20 ECDSA (whose flaw cost THORChain $10.7M), paired with **BitVM2 (Clementine `[R10]`)** for 1-of-N honest large-vault security. |

Crucially, `roadmap.zenon.foo` also established **dependency ordering**:
1. Unlock upgrades via **Pillar Governance** (replacing single admin spork keys).
2. Activate **`DynamicPlasma`** and **`libp2p`** (already implemented and fuzz-verified in `0x3639/go-zenon-v1`).
3. Ship **Fast BFT Finality + Light-Wallet State Summaries** *before* launching the **`zBTC` Peg**, because a bridge cannot safely custody BTC atop a chain that can reorg 30 blocks or permanently split.

---

## 2. Foundational Research from `TminusZ/zenon-developer-commons`

The open engineering archive at [`TminusZ/zenon-developer-commons`](https://github.com/TminusZ/zenon-developer-commons) (authored and curated by `TminusZ`, with Domain Settlement contributions credited to `DigitalSloth` and archival reconstructions of `Mr. Kaine`) provides five load-bearing architectural pillars integrated into **Momentum-Mahi**:

### 2.1 Separate Authoring from Ordering (*The Interstellar Meta-DAG* `[R15]`)
In [`essays/The Interstellar Meta-DAG.md`](https://github.com/TminusZ/zenon-developer-commons/blob/main/essays/The%20Interstellar%20Meta-DAG.md), `TminusZ` formalizes why Zenon's dual ledger is structurally distinct from monolithic DeFi chains:
* **Account-Chains (Entity-Owned Streams):** Answer *"What did this entity publish, and in what order?"* Authoring is immediate, append-only, and resource-gated via Plasma/QSR rather than blocked behind a global fee auction.
* **Meta-DAG (Global Ordering):** Answers *"When did the network agree this commitment became final?"* Consensus orders commitments and resolves conflicts without executing heavy global VM logic.
* **Bitcoin (Ultimate Settlement Anchor):** Periodic deterministic checkpoints embedded into Bitcoin transactions make rewriting finalized Zenon history economically equivalent to rewriting Bitcoin PoW.

### 2.2 Cheap Independent Verification (*Event Horizon: Resurfacing Phase 1* & *Bounded Verification* `[R15]`)
Reconstructing hundreds of 2021–2022 technical statements from Mr. Kaine (`essays/event_horizon_resurfacing_phase_1.md`, `docs/notes/0x00..0x10`), `zenon-developer-commons` highlights Zenon's non-negotiable verification constraint:
* **Syrius Embedded Full Nodes & Sovereign Verifiers:** Full nodes are first-class citizens, backed by public-IP **Sentinel** nodes and lightweight browser/mobile **Sentries** (`docs/notes/browser-light-client-architecture.md`, `docs/notes/0x05_verification_frontiers_local_finality.md`).
* **Implication for Consensus Design:** Scaling to millions of TPS **must not** be achieved by forcing every Pillar and full node to ingest 10 Gbps of raw L1 execution state. High-frequency execution and bulk Data Availability must be modularized so L1 verification remains bounded and deterministic.

### 2.3 Project Zeno — The Domain Settlement (DS) Layer `[R15]`
Across `Project Zeno/spec/SPEC.md`, `Project Zeno/spec/ARCHITECTURE.md`, and `Project Zeno/Research/01_DOMAIN_SETTLEMENT_LAYER.md`, `TminusZ` and `DigitalSloth` define Zenon's programmability and L2 scaling model:

> **Core Invariant:** *"Consensus orders. Executors compute. Settlement anchors."*

* **Settlement Is the Platform; Domains Are Tenants:** Rather than embedding a single monolithic VM into `znnd`, an on-chain **`Settlement` embedded contract** registers isolated execution domains defined along two independent axes:
  * `runtimeKind` (*what executes*): WASM (Phase 1), EVM, Move, SVM, Cairo, zkVMs, or custom orderbooks.
  * `inputSource` (*where truth comes from*): `L1_NATIVE` (ordered Zenon `AccountBlock` inputs), `L1_RELAYED` (external chain headers/proofs posted to Zenon L1), and `EXTERNAL_OBSERVED`.
* **Balance-Blind Aggregate Custody + Proof Ladder:** `Settlement` enforces strict per-`(domainId, asset)` conservation caps and anchors `preStateRoot`, `postStateRoot`, `inputRoot`, `receiptRoot`, `eventRoot`, `outboxRoot`, and `DAHash`—allowing domains to climb cleanly from **bonded attestation** → **fraud proofs** → **succinct ZK validity proofs (`proofData`)** with zero L1 redesign.

### 2.4 Unified L1/L2 Sparse Merkle Tree & Locking Rules (`merkle-state/` `[R16]`)
In `Project Zeno/merkle-state/MERKLE_STATE_L2_ALIGNMENT.md` and `MERKLE_STATE_ASYNC_BUILD.md`, `zenon-developer-commons` specifies:
* A single canonical **full-depth-256 binary `SHA3-256` Sparse Merkle Tree** (`LeafHash = SHA3(path || value)`, `InternalHash = SHA3(L || R)`, constant-zero empty subtrees, 256-bit non-zero sibling bitmap proofs) shared between Zenon L1 `Momentum` state roots and L2 domain state roots.
* An offline snapshot prebuild workflow (`znnd state-tree prebuild`) and strict chain-lock serialization rules preventing cross-lock reorg races during tree construction—directly informing Phase A of our [`go-zenon-v1` blueprint](/docs/implementation/go-zenon-v1-blueprint).

### 2.5 Bitcoin Legibility, BitVM2 Bridging, Sentinel Services & Commit Channels `[R15, R17]`
* **Bitcoin Interop (`03_BITCOIN_L1_RELAYED.md` & `Bridges/BTC-BRIDGE-RESEARCH.md`):** Separates **Deposit Verification** (permissionless relayers posting BTC headers + Merkle proofs to an SPV domain) from **Withdrawal Custody** (exporting finalized `Settlement` `outboxRoot` burn proofs to **BitVM2** 1-of-N operators today and Bitcoin covenants tomorrow).
* **Sentinel Service Layer (`sentinel-finalization-layer.md` & `Frontier/10_SENTINEL_SERVICE_BOUNDARY.md`):** Defines Sentinels as middle-layer verifiers, `DAHash` bundle/erasure-shard servers, and permissionless cross-chain relayers.
* **Zenon Commit Channels v1.5 (`zenon-commit-channels.md` `[R17]`):** Defines a deterministic claim-ordering protocol for autonomous agents and off-chain state streams that benefits directly from ~200 ms Block-Lattice FastPath finality.
