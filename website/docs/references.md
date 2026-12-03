---
id: references
title: Master Sourced Bibliography & Attribution
sidebar_label: Sourced Bibliography
---

# Master Sourced Bibliography & Ecosystem Attribution

Every claim, protocol rule, latency bound, cryptographic primitive, and architectural integration in **Momentum-Mahi (`ZNN-SPEC-CONSENSUS-v4`)** is grounded in the peer-reviewed literature, standards documents, and open Zenon research repositories cited below.

---

## 1. Foundational Zenon Protocol & Node Repositories

* **`[R1]` The Zenon Team.** *"Network of Momentum — Leaderless BFT Dual Ledger Architecture (Draft v0.1)."* March 31, 2020. Archived in [`TminusZ/zenon-developer-commons/References/2_ZENON_WHITEPAPER_(CORE_TEAM).pdf`](https://github.com/TminusZ/zenon-developer-commons/blob/main/References/2_ZENON_WHITEPAPER_(CORE_TEAM).pdf).
* **`[R14]` Zenon Community Draft.** *"The Road to Phase 1 | Network of Momentum."* October 2026 — [https://roadmap.zenon.foo/](https://roadmap.zenon.foo/)
* **`[R20]` `0x3639/go-zenon-v1`.** *Clean-Room Modern-Go (`Go 1.26+`) Full Node and Pillar Validator Implementation of Zenon Network of Momentum (`pebble/v2`, 4-Stage Parallel Sync, Pure-Go Crypto, `ConsensusSwitcher`, 300 Bend + Lean Formal Laws).* — [https://github.com/0x3639/go-zenon-v1](https://github.com/0x3639/go-zenon-v1)
* **`[R21]` `0x3639/zenon-rs`.** *Rust Implementation of the Zenon Network of Momentum Full Node & Validator.* — [https://github.com/0x3639/zenon-rs](https://github.com/0x3639/zenon-rs)
* **`[R22]` `zenon-network/go-zenon`.** *Reference Alphanet Go Implementation (including Dynamic Plasma PR #73, libp2p rollout, Bend `ledger`/`escrow` proof suites, HTLC & PTLC sporks).* — [https://github.com/zenon-network/go-zenon](https://github.com/zenon-network/go-zenon)

---

## 2. Zenon Developer Commons (`TminusZ`) Research Attributions

Special attribution is given to [`TminusZ/zenon-developer-commons`](https://github.com/TminusZ/zenon-developer-commons) (authored and curated by **`TminusZ`**, with Domain Settlement formalization co-credited to **`DigitalSloth`** and historical reconstructions of **`Mr. Kaine`**):

* **`[R15]` Project Zeno & Architectural Research (`TminusZ/zenon-developer-commons`):**
  * [`Project Zeno/spec/SPEC.md`](https://github.com/TminusZ/zenon-developer-commons/blob/main/Project%20Zeno/spec/SPEC.md) & [`Project Zeno/spec/ARCHITECTURE.md`](https://github.com/TminusZ/zenon-developer-commons/blob/main/Project%20Zeno/spec/ARCHITECTURE.md) — Normative Phase 1 off-chain WASM execution & L1 `Settlement` contract specification (*"Consensus orders. Executors compute. Settlement anchors."*).
  * [`Project Zeno/Research/01_DOMAIN_SETTLEMENT_LAYER.md`](https://github.com/TminusZ/zenon-developer-commons/blob/main/Project%20Zeno/Research/01_DOMAIN_SETTLEMENT_LAYER.md) — Domain Settlement (DS) Layer separation along `runtimeKind` and `inputSource` (`L1_NATIVE`, `L1_RELAYED`, `EXTERNAL_OBSERVED`).
  * [`Project Zeno/Research/03_BITCOIN_L1_RELAYED.md`](https://github.com/TminusZ/zenon-developer-commons/blob/main/Project%20Zeno/Research/03_BITCOIN_L1_RELAYED.md) — *Bitcoin Legibility Through `L1_RELAYED`* (permissionless relayer courier model & Bitcoin SPV domain).
  * [`Project Zeno/Research/Bridges/BTC-BRIDGE-RESEARCH.md`](https://github.com/TminusZ/zenon-developer-commons/blob/main/Project%20Zeno/Research/Bridges/BTC-BRIDGE-RESEARCH.md) — *Trustless BTC ↔ Zenon Bridging via the Settlement Layer* (Zenon-verifies-Bitcoin vs. Bitcoin-verifies-Zenon, Tier-1 `BitVM` 1-of-N honest pool + operator fronting, Tier-2 covenants, `outboxRoot` unification).
  * [`essays/The Interstellar Meta-DAG.md`](https://github.com/TminusZ/zenon-developer-commons/blob/main/essays/The%20Interstellar%20Meta-DAG.md) — Separation of entity-owned authoring streams (`Account-Chains`), global commitment ordering (`Meta-DAG`), and periodic `Bitcoin` PoW anchoring.
  * [`essays/event_horizon_resurfacing_phase_1.md`](https://github.com/TminusZ/zenon-developer-commons/blob/main/essays/event_horizon_resurfacing_phase_1.md) — Archival reconstruction of Mr. Kaine's Phase 1 design constraints (cheap independent verification, `Syrius` embedded full nodes, `libp2p` prerequisite, `PTLC > HTLC`, Pillar TSS BTC vaults, public-IP Sentinels).
  * [`docs/notes/sentinel-finalization-layer.md`](https://github.com/TminusZ/zenon-developer-commons/blob/main/docs/notes/sentinel-finalization-layer.md), [`docs/notes/pillars.md`](https://github.com/TminusZ/zenon-developer-commons/blob/main/docs/notes/pillars.md), & [`docs/notes/0x05_verification_frontiers_local_finality.md`](https://github.com/TminusZ/zenon-developer-commons/blob/main/docs/notes/0x05_verification_frontiers_local_finality.md) — Sentinel middle-layer filtering/DA boundary and bounded local verification frontiers.
* **`[R16]` L1/L2 Sparse Merkle State Tree Specifications (`TminusZ/zenon-developer-commons`):**
  * [`Project Zeno/merkle-state/MERKLE_STATE_L2_ALIGNMENT.md`](https://github.com/TminusZ/zenon-developer-commons/blob/main/Project%20Zeno/merkle-state/MERKLE_STATE_L2_ALIGNMENT.md) & [`MERKLE_STATE_ASYNC_BUILD.md`](https://github.com/TminusZ/zenon-developer-commons/blob/main/Project%20Zeno/merkle-state/MERKLE_STATE_ASYNC_BUILD.md) — Shared depth-256 `SHA3-256` Sparse Merkle Tree geometry, 256-bit sibling bitmap proofs, L1/L2 empty-value boundary, offline snapshot prebuild, and chain-insert lock invariants.
* **`[R17]` Commit Channels & Interstellar Stack (`TminusZ/zenon-developer-commons`):**
  * [`docs/specs/Interstellar-OS-stack-example/zenon-commit-channels.md`](https://github.com/TminusZ/zenon-developer-commons/blob/main/docs/specs/Interstellar-OS-stack-example/zenon-commit-channels.md) — *Zenon Commit Channels Protocol v1.5* (deterministic coordination claim ordering).
* **`[R19]` PoW & Chain-Weight Reconstructions (`TminusZ/zenon-developer-commons`):**
  * [`docs/research/bitcoin interop/merge-mining/05-Kaine_PoW_Bitcoin_Interoperability_Vision_Synthesis.md`](https://github.com/TminusZ/zenon-developer-commons/blob/main/docs/research/bitcoin%20interop/merge-mining/05-Kaine_PoW_Bitcoin_Interoperability_Vision_Synthesis.md) — Synthesis of usage-backed chain weight, Dynamic Plasma, and Bitcoin security anchoring.

---

## 3. Peer-Reviewed Consensus, Cryptography & Bitcoin L2 Literature

* **`[R2]` G. Danezis, L. Kokoris-Kogias, A. Sonnino, A. Spiegelman.** *"Narwhal and Tusk: A DAG-based Mempool and Efficient BFT Consensus."* In *Proceedings of EuroSys '22*, 2022. `arXiv:2105.11827` — [https://arxiv.org/abs/2105.11827](https://arxiv.org/abs/2105.11827)
* **`[R3]` A. Spiegelman, N. Giridharan, A. Sonnino, L. Kokoris-Kogias.** *"Bullshark: DAG BFT Protocols Made Practical."* In *Proceedings of ACM CCS '22*, 2022. `arXiv:2201.05677` — [https://arxiv.org/abs/2201.05677](https://arxiv.org/abs/2201.05677)
* **`[R4]` K. Babel, A. Chursin, G. Danezis, A. Kichidis, L. Kokoris-Kogias, A. Koshy, A. Sonnino, M. Tian.** *"Mysticeti: Reaching the Limits of Latency with Uncertified DAGs."* In *NDSS Symposium 2025*, 2025. `arXiv:2310.14821` — [https://arxiv.org/abs/2310.14821](https://arxiv.org/abs/2310.14821)
* **`[R5]` Mysten Labs / Sui Foundation.** *"Mysticeti Consensus: Reducing Latency on Sui"* (2024) & *"Mysticeti v2 / FastPath Integration"* (2025) — [https://www.sui.io/blog/mysticeti-consensus-reduce-latency](https://www.sui.io/blog/mysticeti-consensus-reduce-latency)
* **`[R6]` P. Jovanovic, L. Kokoris-Kogias, B. Kumara, A. Sonnino, P. Tennage, I. Zablotchi.** *"Mahi-Mahi: Low-Latency Asynchronous BFT DAG-Based Consensus."* In *IEEE ICDCS 2025*, 2025. `arXiv:2410.08670` — [https://arxiv.org/abs/2410.08670](https://arxiv.org/abs/2410.08670)
* **`[R7]` tevador & The Tor Project.** *"Equi-X: An Asymmetric Client Puzzle Based on Equihash and HashX"* & *"Equi-X Development Notes on RandomX Verification Cost."* 2023 — [https://github.com/tevador/equix](https://github.com/tevador/equix) · [https://tpo.pages.torproject.net/core/doc/tor/md_ext_equix_devlog.html](https://tpo.pages.torproject.net/core/doc/tor/md_ext_equix_devlog.html)
* **`[R8]` The Tor Project.** *"Introducing Proof-of-Work Defense for Onion Services."* August 2023 — [https://blog.torproject.org/introducing-proof-of-work-defense-for-onion-services](https://blog.torproject.org/introducing-proof-of-work-defense-for-onion-services)
* **`[R9]` D. Connolly, C. Komlo, I. Goldberg, C. A. Wood.** *"RFC 9591: The Flexible Round-Optimized Schnorr Threshold (FROST) Protocol for Two-Round Schnorr Signatures."* IETF RFC 9591, June 2024 — [https://www.rfc-editor.org/rfc/rfc9591.html](https://www.rfc-editor.org/rfc/rfc9591.html)
* **`[R10]` Citrea et al.** *"Clementine: A Trust-Minimized BitVM2 Bridge."* IACR Cryptology ePrint Archive `2025/776`, 2025 — [https://eprint.iacr.org/2025/776](https://eprint.iacr.org/2025/776)
* **`[R11]` D. Boneh, S. Gorbunov, R. S. Wahby, H. Wee, C. A. Wood, Z. Zhang.** *"BLS Signatures."* IETF Internet-Draft `draft-irtf-cfrg-bls-signature` — [https://datatracker.ietf.org/doc/html/draft-irtf-cfrg-bls-signature](https://datatracker.ietf.org/doc/html/draft-irtf-cfrg-bls-signature)
* **`[R12]` E. Tas, D. Tse, F. Yu, S. Kannan, M. A. Maddah-Ali, F. Zhang (Babylon Labs).** *"Bitcoin Timestamping: Securing Proof-of-Stake Chains via Bitcoin."* — [https://docs.babylonlabs.io/guides/research/btc_timestamping](https://docs.babylonlabs.io/guides/research/btc_timestamping)
* **`[R13]` M. Baudet, G. Danezis, A. Sonnino.** *"FastPay: High-Performance Byzantine Fault Tolerant Settlement."* In *ACM Advances in Financial Technologies (AFT '20)*, 2020. `arXiv:2003.11506` — [https://arxiv.org/abs/2003.11506](https://arxiv.org/abs/2003.11506)
* **`[R18]` IOTA Foundation.** *"IOTA Rebased: A Technical View (Mysticeti Adoption)."* 2025 — [https://blog.iota.org/iota-rebased-technical-view/](https://blog.iota.org/iota-rebased-technical-view/)
* **`[R23]` L. E. Moser, P. M. Melliar-Smith.** *"Byzantine-Resistant Total Ordering Algorithms."* *Information and Computation*, 150(1), 75–111, 1999.
* **`[R24]` M. Al-Bassam, A. Sonnino, V. Buterin.** *"Fraud and Data Availability Proofs: Maximising Light Client Security and Scaling Blockchains with Dishonest Majorities."* *Financial Cryptography (FC '21)*, `arXiv:1809.09044` — [https://arxiv.org/abs/1809.09044](https://arxiv.org/abs/1809.09044)
* **`[R25]` C. LeMahieu.** *"Nano: A Feeless Distributed Cryptocurrency Network (Block-Lattice)."* 2018.
