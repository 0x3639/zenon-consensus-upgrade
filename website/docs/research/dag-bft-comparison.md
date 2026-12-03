---
id: dag-bft-comparison
title: Narwhal/Tusk vs. Mysticeti vs. Mahi-Mahi
sidebar_label: DAG-BFT Comparison
---

# Comparative Evaluation: Narwhal & Tusk, Bullshark, Mysticeti, and Mahi-Mahi

This chapter evaluates the three generations of modern DAG-based Byzantine Fault Tolerant (BFT) consensus protocols and shows why **Zenon's Dual Ledger** unlocks a cleaner dual-path consensus design than even Sui's object model.

---

## 1. Generation 1: Certified DAGs (Narwhal & Tusk `[R2]`, Bullshark `[R3]`)

Traditional leader-based BFT protocols (PBFT, Tendermint, HotStuff) bundle bulk transaction gossip inside single-leader consensus rounds, bottlenecking bandwidth on one validator. **Narwhal** (Danezis, Kokoris-Kogias, Sonnino, Spiegelman — EuroSys 2022 `[R2]`) solved throughput scaling by splitting each validator into:
* **Workers:** Continuously stream raw transaction batches and emit 32-byte `BatchDigest` hashes.
* **Primary:** Constructs a round-indexed DAG of lightweight block headers referencing `BatchDigest`s.

However, Narwhal builds a **Certified DAG**:
1. In round `r`, each Primary broadcasts a `Header` referencing `≥ 2f + 1` **Certificates** from round `r - 1`.
2. Peers validate the header and return individual signatures to the author.
3. The author aggregates `2f + 1` signatures into an explicit **Quorum Certificate (`Certificate`)** and broadcasts that certificate before round `r + 1` can reference it.

### Why Certified DAGs Lose on Latency and CPU
* **2–3 Network Hops Per Single DAG Round:** Reliable Broadcast per vertex (`propose → vote → certificate`) costs `2–3Δ` message delays *per round*.
* **Tusk** (`[R2]`, asynchronous 3-round waves with threshold random coin) takes **`6–9Δ` (~2,500–3,000 ms WAN)** to commit.
* **Bullshark** (`[R3]`, ACM CCS 2022, 2-round deterministic anchor waves in partial synchrony) still takes **`4–6Δ` (~1,500–2,000 ms WAN)**.
* **Signature Amplification:** Every Pillar must sign and verify certificates for *every other Pillar* on *every round*, burning substantial CPU even at low transaction volume.

:::warning Verdict on Narwhal & Tusk
**Retain** Narwhal's Worker/Primary batch-digests separation (mapped natively onto **Sentinels** and **Pillars**). **Reject** explicit per-vertex Quorum Certificates, Tusk's 3-certified-round waves, and Bullshark.
:::

---

## 2. Generation 2: Uncertified Partially Synchronous DAGs (Mysticeti & Mysticeti-FPC `[R4, R5]`)

Deployed on Sui mainnet in 2024 `[R5]` and adopted by IOTA Rebased in 2025 `[R18]`, **Mysticeti** (Babel, Chursin, Danezis, Kichidis, Kokoris-Kogias, Koshy, Sonnino, Tian — NDSS 2025 `[R4]`) eliminated per-vertex Quorum Certificates completely:

### 2.1 How `Mysticeti-C` Reaches the `3Δ` Lower Bound
1. **Single-Signed Vertices (`1Δ` per DAG round):** Each validator signs its round-`r` block with **only its own `Ed25519` key** and broadcasts it immediately, referencing `≥ 2f + 1` vertices from round `r - 1` (including its own `r - 1` vertex).
2. **Implicit Virtual Voting via Graph Topology:**
   * **Round `r`:** Anchor leader `L` proposes block `B`.
   * **Round `r + 1` (Implicit Certificate or Skip Pattern):** Validators referencing `B` (with no conflicting equivocation from `L` in their causal past) *implicitly vote* for `B`. Once `≥ 2f + 1` stake in round `r + 1` supports `B`, they form an **implicit certificate**. Conversely, if `≥ 2f + 1` stake in round `r + 1` omits `B`, they form an irrevocable **`SkipPattern`** (proving by quorum intersection that `B` can never obtain a certificate).
   * **Round `r + 2` (`3Δ` Commit):** Once `≥ 2f + 1` stake in round `r + 2` references `≥ 2f + 1` supporters of `B`, `B` is **committed in `3Δ` (~390–500 ms WAN)**—the theoretical lower bound for partially synchronous BFT!
3. **Multi-Leader Pipelining:** Designating `k` anchor slots in **every** round commits multiple blocks per round smoothly, gracefully bypassing crashed leaders via `SkipPattern`.

### 2.2 How Sui Uses `Mysticeti-FPC` (Woven FastPath)
In Sui, state is partitioned into **Owned Objects** (mutated by a single owner address) and **Shared Objects** (DEX pools, orderbooks).
* Owned objects do **not** require global total ordering relative to other users—only **non-equivocation** (preventing the owner from double-spending the same object version).
* **Mysticeti-FPC** (`[R4, R5]`) weaves FastPath directly into the uncertified DAG: a client sends an owned-object transaction to one validator (*Transaction Driver*), which embeds it in round `r`. As soon as `≥ 2f + 1` stake in round `r + 1` references that vertex without seeing a conflicting spend, the transaction finalizes in **`2Δ` (~150–250 ms WAN)**—*before* `3Δ` shared consensus even finishes!

### 2.3 The One Limitation of Pure Mysticeti
Mysticeti's **safety** is 100% asynchronous (pure quorum intersection), **but its liveness assumes partial synchrony**. Because anchor leaders are deterministic and publicly known ahead of time, an adaptive asynchronous adversary (or targeted BGP/DDoS attacker) can delay each round's leaders until `2f + 1` other validators time out and form a `SkipPattern`—stalling shared-state commits and violating §IV-B of the Zenon whitepaper.

---

## 3. Generation 3: Uncertified Asynchronous DAGs (Mahi-Mahi `[R6]`)

Published at IEEE ICDCS 2025 (`arXiv:2410.08670` `[R6]`) by Jovanovic, Kokoris-Kogias, Kumara, Sonnino, Tennage, and Zablotchi, **Mahi-Mahi** solves the exact question Mysticeti left open: *Can an uncertified DAG achieve sub-second WAN latency and multi-leader throughput while guaranteeing liveness under worst-case full asynchrony?*

* **Clockless Round Advancement (`1Δ` per round):** Validators advance from `r` to `r + 1` immediately upon receiving `≥ 2f + 1` stake of valid round-`r` blocks—**zero timeouts needed**.
* **Overlapping 5-Round Waves + Retrospective Threshold Coin:**
  * Waves span 5 uncertified rounds: `5w` (Propose) → `5w + 1` (Vote) → `5w + 2` (Boost) → `5w + 3` (Ack) → `5w + 4` (Coin Reveal).
  * When blocks are proposed and linked across rounds `5w .. 5w + 3`, **nobody knows who the wave's coin leaders are**.
  * At round `5w + 4`—*after* causal reachability back to round `5w` is already locked in by `≥ 2f + 1` stake—validators attach `BLS` threshold signature shares to reconstruct an unpredictable **Global Common Coin (`Coin_w`)**.
  * `Coin_w` retrospectively elects **multiple wave leaders** at round `5w`, committing multiple blocks per wave in **`5Δ` (~650 ms WAN; `4Δ` in moderate mode)** at **100,000–350,000+ TPS** with guaranteed progress even under continuous asynchronous attack!

---

## 4. Why Zenon's Dual Ledger + Momentum-Mahi Is Cleaner Than Both

| Architectural Dimension | Sui (`Move` + `Mysticeti-FPC`) | Mahi-Mahi Standalone | **Zenon (`go-zenon-v1` + `Momentum-Mahi`)** |
| :--- | :--- | :--- | :--- |
| **How FastPath vs. Shared Path Is Separated** | Application developers must manually split smart-contract structs into `OwnedObject` vs. `SharedObject`. | No FastPath; all transactions wait `4–5Δ` (~650 ms) for wave commit. | **Protocol-Native Split:** User `AccountBlock` chains (`UserSend`, `UserReceive`) *are* single-owner lattices (`2Δ ≈ 200 ms`); Embedded Contract Mailboxes *are* shared queues (`3Δ / 5Δ`). |
| **Benign WAN Shared Latency** | **`3Δ` (~400 ms)** | `4–5Δ` (~650 ms) | **`3Δ` (~400 ms)** via Mysticeti-C optimistic anchors on rounds `5w+1..5w+3`. |
| **Under Targeted Leader DDoS / Asynchrony** | Liveness stalls or degrades during timeout backoff. | **`5Δ` (~650 ms)** clockless coin progress. | **`5Δ` (~650 ms)** seamless Mahi-Mahi `BLS12-381` coin commit on round `5w`—zero timeout tuning! |
| **Worker Dissemination Tier** | Validator-operated workers only. | Validator-colocated workers. | **Incentivized Sentinel Nodes** (`MempoolDisseminator` + 2D Reed-Solomon DAS shards). |
| **Legacy Compatibility** | Custom Move object runtime. | Raw DAG log. | Deterministic **`ProjectVirtualMomentum`** (`Momentum` v4) — 100% compatible with Zenon's VM, Dynamic Plasma, 12 contracts, and 78 RPCs. |
