---
id: whitepaper-vs-mainnet
title: 2020 Whitepaper vs. Mainnet Forensics
sidebar_label: Whitepaper vs. Mainnet
---

# 2020 Whitepaper Vision vs. Live Alphanet Reality

An accurate consensus upgrade specification must begin by separating what the **2020 Zenon whitepaper** proposed in theory from what **Alphanet (`chainId = 1`)** actually executes today across [`zenon-network/go-zenon`](https://github.com/zenon-network/go-zenon), [`0x3639/go-zenon-v1`](https://github.com/0x3639/go-zenon-v1), and [`0x3639/zenon-rs`](https://github.com/0x3639/zenon-rs).

---

## 1. What the 2020 Whitepaper Designed

The March 2020 whitepaper draft (*Network of Momentum — Leaderless BFT Dual Ledger Architecture* `[R1]`) diagnosed the core bottleneck of monolithic blockchains (§III-A): packing independent user transactions into a single sequentially executed chain forces unrelated accounts to contend for global blockspace.

To eliminate that bottleneck, the whitepaper specified four foundational mechanisms:

1. **Dual-Ledger Architecture (§III-A.4, §V-A):**
   * **Block-Lattice (Transactional Ledger):** Every user account maintains its own independent chain of `Send` and `Receive` blocks (extending the Nano block-lattice model `[R25]`). Non-conflicting account-chains grow asynchronously.
   * **Meta-DAG (Consensus Ledger):** Pillar consensus nodes maintain a leaderless Directed Acyclic Graph organized into virtual epochs that orders and finalizes account-chain updates.
2. **Stake-Weighted Virtual Voting (§I, §IV-A Def. 4, §V-C):**
   * Drawing on Moser & Melliar-Smith (1999), Hashgraph, PARSEC, Blockmania, and Aleph `[R1]`, Pillars deduce supermajority (`ζ = ⌊2·N / 3⌋ + 1`) agreement locally from causal DAG relationships without exchanging separate explicit vote messages.
3. **Unconditional Asynchronous Network Model + Coin Round (§IV-B, §V-C, §VII-D):**
   * Section IV-B explicitly specifies: *"the system is considered asynchronous i.e. there are no bounds on messages delivery."*
   * Algorithm 2 (lines 34–44) introduces a **shared random coin round** after `4–5` undecided epochs so that even an adversary controlling internet routing delays cannot prevent termination (`P = 1` as rounds progress).
4. **Three-Tier Node Separation (§IV-A Def. 3):**
   * **Pillars:** Stake-weighted consensus nodes constructing the Meta-DAG.
   * **Sentinels:** Public-IP trustless observer/verifier nodes filtering spam, constructing PoW links (§V-B), and serving ledger data without holding consensus voting power.
   * **Sentries:** Lightweight or wallet-embedded nodes verifying individual account-chains with bounded hardware.

---

## 2. What Alphanet Actually Shipped (`LegacyDposV1`)

Direct source inspection of both `zenon-network/go-zenon` and `0x3639/go-zenon-v1` confirms an important architectural reality: **the Block-Lattice half was built cleanly and faithfully, whereas the Meta-DAG half was replaced at Alphanet launch with a sequential single-leader DPoS chain.**

### 2.1 What Already Works Cleanly in `go-zenon-v1`

* **True Per-Address Block-Lattice Isolation:**
  * `internal/nom/account_block.go` defines five block types: `GenesisReceive (1)`, `UserSend (2)`, `UserReceive (3)`, `ContractSend (4)`, and `ContractReceive (5)`.
  * `internal/chain/account_pool.go` isolates uncommitted state per `types.Address`.
  * In `internal/vm/supervisor`, user blocks (`UserSend`, `UserReceive`) execute with **zero access to mutable global contract state**—mutating *only* their own `AccountStore` (formally proven by `debit_changes_one_balance` and `credit_changes_one_balance` in `test/bend/ledger`).
* **Zero-Re-Execution Momentum Commit:**
  * When a `Momentum` commits, `MomentumVM` does **not** re-run a global EVM over raw transactions. It iterates `Momentum.Content` (`60-byte` `AccountHeader`s: `Address[20] || Height[8] || Hash[32]`) and merges pre-computed `Patch`es into `MomentumStore`.
* **Deterministic FIFO Mailboxes for Shared Contracts:**
  * Calls to the 12 embedded contracts (`types.IsEmbeddedAddress(toAddr)`) append to a per-contract FIFO `Mailbox` (`internal/chain/mailbox.go`) and spawn `ContractReceive` + `DescendantBlocks` (`ContractSend`).
* **Multi-Core Storage, Sync & Upgrade Seam Already Ready in `go-zenon-v1`:**
  * `go-zenon-v1` already replaced `goleveldb` with multi-threaded **CockroachDB `pebble/v2`**, lock-free MVCC `*pebble.Snapshot` readers, zero-allocation `FlatOverlay` staging arenas, a 4-stage parallel sync pipeline, `O(1)` in-memory `SporkIndex` / `TimestampIndex` / `DelegationIndex`, and a spork-gated **`ConsensusSwitcher`** (`internal/consensus/engine/switcher.go`).

### 2.2 The Seven Consensus Bottlenecks Holding Zenon Back

| Bottleneck | Exact Location (`go-zenon` / `go-zenon-v1`) | Consequence for Performance & Bitcoin L2 |
| :--- | :--- | :--- |
| **1. Sequential 10s Single-Leader Slots** | `consensus/consensus.go` / `internal/consensus/engine/legacy_dpos.go` | `BlockTime = 10s`, `NodeCount = 30` slots per `300s` tick (15 top-weight + 15 random). Only 1 Pillar works while ~99% of Pillar bandwidth sits idle. |
| **2. Predictable PRNG Leader Schedule** | `election_algorithm.go:58` / `internal/consensus/gorand` | Election PRNG is seeded solely by `int64(proofBlock.Height)`. Upcoming slot producers are 100% predictable minutes ahead, enabling targeted DDoS. |
| **3. Single-Signer Momentums (No BFT QC)** | `chain/nom/momentum.go` / `internal/nom/momentum.go` | Each Momentum carries a single `Ed25519` signature from that slot's Pillar—no `≥ 2/3 + 1` stake Quorum Certificate exists. |
| **4. 30-Momentum Reorg Window & Split Risk** | `protocol/chain_bridge.go` / `LegacyMaxReorgDepth = 30` | Nodes roll back up to 30 momentums (5 minutes) on longer sidechains. Partitions lasting `> 30` momentums cause permanent network splits `[R14]` and make trustless BTC peg-outs unsafe. |
| **5. Momentum-Gated `Receive` Barrier** | `verifier/account_block.go:500` (`fromHash`) | A `UserReceive` is rejected unless `FromBlockHash` is already confirmed in a `Momentum` (`confirmationHeight <= MomentumAcknowledged.Height`), adding `10–20s` latency to every transfer. |
| **6. Two-Momentum Contract Latency** | `pillar/worker_contract_generator.go` / `internal/pillar` | An embedded contract `UserSend` confirms in Momentum `H`, then waits for the next Pillar to emit `ContractReceive` in Momentum `H + 1` (`20s+` round-trip). |
| **7. Coarse Live Pool Locking** | `chain/chain.go:67` (`c.insert`) / `apMu` | Live mempool admission and commit still serialize across accounts rather than striping user `AccountStore` execution across CPU cores. |

:::tip Key Takeaway
Upgrading Zenon's consensus does **not** require discarding Zenon's account-chain model, embedded contracts, Dynamic Plasma, or RPC surface. Everything needed on the transactional ledger (`Block-Lattice`) is already in place—what is missing is replacing `LegacyDposV1` behind `go-zenon-v1`'s `ConsensusSwitcher` with the **true asynchronous Meta-DAG**.
:::
