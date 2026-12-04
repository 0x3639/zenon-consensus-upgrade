---
id: references
title: Master Sourced Bibliography & Attribution (v5)
sidebar_label: Sourced Bibliography
---

# Master Sourced Bibliography & Ecosystem Attribution (`v5`)

Every protocol rule, latency bound, bandwidth screen, cryptographic primitive, and compatibility gate in **Momentum-Mahi v5 (`ZNN-SPEC-CONSENSUS-v5`)** is grounded in the peer-reviewed literature, IETF RFCs, and open Zenon engineering repositories cited below.

---

## 1. Foundational Zenon Protocol, `go-zenon-v1` & `Zeno-L2` Repositories

* **`[R1]` The Zenon Team.** *"Network of Momentum — Leaderless BFT Dual Ledger Architecture (Draft v0.1)."* March 31, 2020. Archived in [`TminusZ/zenon-developer-commons/References/2_ZENON_WHITEPAPER_(CORE_TEAM).pdf`](https://github.com/TminusZ/zenon-developer-commons/blob/main/References/2_ZENON_WHITEPAPER_(CORE_TEAM).pdf).
* **`[R14]` Zenon Community Draft.** *"The Road to Phase 1 | Network of Momentum."* October 2026 — [https://roadmap.zenon.foo/](https://roadmap.zenon.foo/)
* **`[R20]` `0x3639/go-zenon-v1`.** *Clean-Room Modern-Go (`Go 1.26+`) Full Node and Pillar Validator Implementation of Zenon Network of Momentum (`pebble/v2`, 4-Stage Parallel Sync, `ConsensusSwitcher`, 300 Bend + Lean Laws).* — [https://github.com/0x3639/go-zenon-v1](https://github.com/0x3639/go-zenon-v1)
* **`[R21]` `0x3639/zenon-rs`.** *Rust Implementation of the Zenon Network of Momentum Full Node & Validator.* — [https://github.com/0x3639/zenon-rs](https://github.com/0x3639/zenon-rs)
* **`[R22]` `zenon-network/go-zenon`.** *Reference Alphanet Go Implementation (Dynamic Plasma PR #73, libp2p, HTLC & PTLC sporks).* — [https://github.com/zenon-network/go-zenon](https://github.com/zenon-network/go-zenon)
* **`[R36]` `Zeno-L2` Organization (`DigitalSloth`).** *`zeno-docs` (Phase 1 & Phase 2 `ZK_VALIDITY` Specifications, `Settlement` Contract, `research/bridges.md`, `research/state-root.md`, `smt-v1-test-vectors.json`), `zeno-executor` (`internal/ledger/follower.go`, `decode.go`), `zeno-devnet`, `zeno-contract-sdk-rs`, `zeno-client-ts`, `zeno-console`.* — [https://github.com/Zeno-L2](https://github.com/Zeno-L2)
* **`[R37]` `digitalSloth/go-zenon` (`commit 2835c436b197fece5c76adf4ba8dc1decca2e3ea`).** *Reference Go Implementation of `StateRootSpork` (`Momentum v3`, `common/trie` `smt-v1`) and `OffchainExecutionSpork` (`SettlementContract` `z1qxemdeddedxsettlementxxxxxxxxxxqtmqrx9`).* — [https://github.com/digitalSloth/go-zenon/tree/2835c436b197fece5c76adf4ba8dc1decca2e3ea](https://github.com/digitalSloth/go-zenon/tree/2835c436b197fece5c76adf4ba8dc1decca2e3ea)

---

## 2. Zenon Developer Commons (`TminusZ`) & `Frontier` Research Corpus

Special attribution is given to [`TminusZ/zenon-developer-commons`](https://github.com/TminusZ/zenon-developer-commons) (authored and curated by **`TminusZ`**, with Domain Settlement formalization co-credited to **`DigitalSloth`**, independent review contributions from **`Neon`**, and archival reconstructions of **`Mr. Kaine`**):

* **`[R26]` TminusZ.** *"The Network of Momentum: Architectural Renaissance (v1.0, RFC-00 through RFC-05 & Implementation Reconciliation Report)."* December 2026 — [`docs/research/frontier/Zenon_Architectural_Renaissance_v1.0.md`](https://github.com/TminusZ/zenon-developer-commons/blob/main/docs/research/frontier/Zenon_Architectural_Renaissance_v1.0.md)
* **`[R27]` TminusZ.** *"Frontier: DAG Engineering Volume I (Papers 01–06: Evolution of the DAG, Dense vs. Sparse, Nature of Finality, Consensus Without Clocks, Architecture of Availability, Architectural Convergence) & Volume II: Architectural Discrimination (v1.0)."* December 3, 2026 — [`docs/research/frontier/DAG engineering/`](https://github.com/TminusZ/zenon-developer-commons/tree/main/docs/research/frontier/DAG%20engineering)
* **`[R28]` TminusZ.** *"The Architecture of Dissemination — Volume III: Sentinel Data Plane Architectural Selection and Recommendation (v1.0-RC1, Papers 01–06)."* December 3, 2026 — [`docs/research/frontier/The_Architecture_of_Dissemination_Volume_III_v1.0_tminusz.md`](https://github.com/TminusZ/zenon-developer-commons/blob/main/docs/research/frontier/The_Architecture_of_Dissemination_Volume_III_v1.0_tminusz.md)
* **`[R29]` TminusZ.** *"Momentum-Mahi v4 — Independent Hostile Review (`ZDC-FRONTIER-MM4-HR-001`, 31 Findings)"* & *"Momentum-Mahi Engineering Reconciliation — Package 01: Consensus Safety and Asynchronous Liveness (`ZDC-MM-ER-01` v1.0, incorporating Neon Hostile Review Rounds 1–3 `HR-01–HR-12`)."* December 3, 2026 — [`Momentum_Mahi_v4_Hostile_Review_v1.0_tminusz.md`](https://github.com/TminusZ/zenon-developer-commons/blob/main/docs/research/frontier/Momentum_Mahi_v4_Hostile_Review_v1.0_tminusz.md) · [`Momentum_Mahi_Consensus_Reconciliation_v1.0_tminusz.md`](https://github.com/TminusZ/zenon-developer-commons/blob/main/docs/research/frontier/Momentum_Mahi_Consensus_Reconciliation_v1.0_tminusz.md)
* **`[R30]` TminusZ.** *"Impulse-Z — Master Specification v1.0 (`ZDC-SPEC-IMPULSEZ-001`)."* December 3, 2026 — [`docs/research/frontier/Impulse-Z_Master_Specification_v1.0_tminusz.md`](https://github.com/TminusZ/zenon-developer-commons/blob/main/docs/research/frontier/Impulse-Z_Master_Specification_v1.0_tminusz.md)
* **`[R15]`–`[R19]` TminusZ & DigitalSloth.** *Earlier Commons Corpus:* [`The Interstellar Meta-DAG.md`](https://github.com/TminusZ/zenon-developer-commons/blob/main/essays/The%20Interstellar%20Meta-DAG.md), [`event_horizon_resurfacing_phase_1.md`](https://github.com/TminusZ/zenon-developer-commons/blob/main/essays/event_horizon_resurfacing_phase_1.md), [`MERKLE_STATE_L2_ALIGNMENT.md`](https://github.com/TminusZ/zenon-developer-commons/blob/main/Project%20Zeno/merkle-state/MERKLE_STATE_L2_ALIGNMENT.md), [`BTC-BRIDGE-RESEARCH.md`](https://github.com/TminusZ/zenon-developer-commons/blob/main/Project%20Zeno/Research/Bridges/BTC-BRIDGE-RESEARCH.md), and [`zenon-commit-channels.md` (v1.5)](https://github.com/TminusZ/zenon-developer-commons/blob/main/docs/specs/Interstellar-OS-stack-example/zenon-commit-channels.md).

---

## 3. Peer-Reviewed Consensus, Dissemination, Cryptography & Bitcoin L2 Literature

* **`[R2]` G. Danezis, L. Kokoris-Kogias, A. Sonnino, A. Spiegelman.** *"Narwhal and Tusk: A DAG-based Mempool and Efficient BFT Consensus."* *EuroSys '22*, `arXiv:2105.11827` — [https://arxiv.org/abs/2105.11827](https://arxiv.org/abs/2105.11827)
* **`[R3]` A. Spiegelman, N. Giridharan, A. Sonnino, L. Kokoris-Kogias.** *"Bullshark: DAG BFT Protocols Made Practical."* *ACM CCS '22*, `arXiv:2201.05677` — [https://arxiv.org/abs/2201.05677](https://arxiv.org/abs/2201.05677)
* **`[R4]` K. Babel, A. Chursin, G. Danezis, A. Kichidis, L. Kokoris-Kogias, A. Koshy, A. Sonnino, M. Tian.** *"Mysticeti: Reaching the Limits of Latency with Uncertified DAGs."* *NDSS 2025*, `arXiv:2310.14821v6` — [https://arxiv.org/abs/2310.14821](https://arxiv.org/abs/2310.14821)
* **`[R5]` Mysten Labs / Sui Foundation.** *"Mysticeti Consensus & FastPath Integration."* 2024–2025 — [https://www.sui.io/blog/mysticeti-consensus-reduce-latency](https://www.sui.io/blog/mysticeti-consensus-reduce-latency)
* **`[R6]` P. Jovanovic, L. Kokoris-Kogias, B. Kumara, A. Sonnino, P. Tennage, I. Zablotchi.** *"Mahi-Mahi: Low-Latency Asynchronous BFT DAG-Based Consensus."* *IEEE ICDCS 2025*, `arXiv:2410.08670v2` — [https://arxiv.org/abs/2410.08670](https://arxiv.org/abs/2410.08670)
* **`[R31]` L. de Angeli, P. Jovanovic, L. Kokoris-Kogias, R. Legner, A. Sonnino.** *"Steelhead: Interleaving Partially Synchronous and Asynchronous Commit Rules on a Shared DAG."* September 2026, `arXiv:2609.30163v2` — [https://arxiv.org/abs/2609.30163](https://arxiv.org/abs/2609.30163)
* **`[R32]` N. Polyanskii, I. Vorobyev, S. Müller (IOTA Research).** *"Bluestreak: Uncertified DAG BFT with Sparse Metadata."* IACR Cryptology ePrint `2026/898` (revised October 7, 2026) — [https://eprint.iacr.org/2026/898](https://eprint.iacr.org/2026/898)
* **`[R33]` N. Polyanskii, S. Müller, I. Vorobyev (IOTA Research).** *"Starfish: Making Uncertified DAG BFT Provably Live with Linear Payload and Quadratic Metadata Communication"* (`ePrint 2025/567`, Nov 2026) & *"Starfish Speed Consensus Protocol (`IIP-12`)."* — [https://eprint.iacr.org/2025/567](https://eprint.iacr.org/2025/567) · [https://github.com/iotaledger/starfish](https://github.com/iotaledger/starfish)
* **`[R34]` Q. Qiu, J. Xiao, Z. Shao.** *"Mechanized Safety and Liveness Proofs for the Mysticeti Consensus Protocol under the LiDO-DAG Framework."* *IEEE Symposium on Security & Privacy (S&P 2026)*; plus **G. Danezis, L. Kokoris-Kogias, A. Sonnino**, *"Dugong: Composing Uncertified DAG Consensus"*, `arXiv:2611.27473` (Nov 2026) and **N. Giridharan et al.**, *"Autobahn: Seamless High Speed BFT"*, *SOSP '24*, `arXiv:2401.10369`.
* **`[R35]` T. Locher, Y.-A. Pignolet.** *"Asynchronous Verifiable Information Dispersal with Low Space and Communication Complexity (2D AVID)."* *ACM SPAA 2026*, `arXiv:2608.24636`; plus **I. Abraham, R. Bacho, G. Stern**, *"Quadratic Asynchronous DKG from Plain Setup"*, *DISC 2026*, `ePrint 2026/1159`, and **V. Shoup**, *"Bandwidth-Balanced Reliable Broadcast in Stake-Weighted Networks"*, `ePrint 2026/2337`.
* **`[R38]` G. Danezis et al.** *"Walrus: An Efficient Decentralized Storage Network (`RedStuff`)."* *ACM CCS 2026*, `arXiv:2505.05370v4` — [https://arxiv.org/abs/2505.05370](https://arxiv.org/abs/2505.05370)
* **`[R39]` Consensys.** *`gnark-crypto`: Audited Pure-Go Elliptic Curve & Pairing Cryptography (`BLS12-381`, `BN254`).* — [https://github.com/Consensys/gnark-crypto](https://github.com/Consensys/gnark-crypto)
* **`[R40]` A. Evans, N. Mohnblatt, G. Angeris.** *"ZODA: Zero-Overhead Data Availability."* IACR ePrint `2025/034` — [https://eprint.iacr.org/2025/034](https://eprint.iacr.org/2025/034)
* **`[R7]`–`[R12]` Standards & Bitcoin L2:** **Tor Project / tevador**, *`Equi-X`* (`[R7, R8]`); **IETF RFC 9591**, *`FROST` Two-Round Schnorr Signatures* (`[R9]`); **Citrea**, *`Clementine: A Trust-Minimized BitVM2 Bridge`*, `ePrint 2025/776` (`[R10]`); **IETF CFRG**, *`BLS Signatures`* (`[R11]`); **Babylon Labs**, *`Bitcoin Timestamping`* (`[R12]`).
