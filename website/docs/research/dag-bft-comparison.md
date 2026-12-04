---
id: dag-bft-comparison
title: Steelhead, Mahi-Mahi, Bluestreak & Starfish Evaluation
sidebar_label: DAG-BFT & Bluestreak Comparison
---

# Comparative Evaluation: Narwhal/Tusk, Mysticeti, Starfish, Bluestreak, Mahi-Mahi & Steelhead

This chapter evaluates all four modern families of DAG-based Byzantine Fault Tolerant (BFT) consensus protocols against Zenon's **two mandatory requirements**:
1. **Asynchronous Liveness (`Whitepaper §IV-B`):** Guaranteed progress under adaptive network delays and targeted leader DDoS without timeout tuning.
2. **Sovereign Commodity Validation (`RFC-00`):** Operating within a **Raspberry Pi 5 (`100 Mbps` down / `25 Mbps` up, `≤ 15 Mbps` framed control plane)** across `100–400+` Pillars.

---

## 1. Dense vs. Compact-Dense vs. Sparse DAG Topologies

![DAG Ancestry Topologies: Raw Dense vs. Compact-Dense vs. Bluestreak Sparse](/img/dag/dense-vs-compact-vs-sparse.svg)

A pivotal insight from `Frontier` Paper 02 (*Dense vs. Sparse* `[R27]`) and IOTA's **Bluestreak** paper (`ePrint 2026/898` `[R32]`) is separating **logical causal ancestry** from **wire serialization**:

* **Why Raw Explicit Dense DAGs Fail at Scale (`H09`):** In upstream `MystenLabs/mysticeti`, each vertex serializes `q = floor(2N/3) + 1` parent references at `32–56 bytes` each. At `N = 400` Pillars and `4 Hz`, parent references alone consume **`125–222 Mbps` per Pillar**—exceeding a `25 Mbps` residential uplink by nearly `10×`.
* **Two Ways Below `4 Mbps` at `N = 400`:**
  1. **Authenticated Compact-Dense (`50B` Bitmap + `32B` Ordered Root):** Replaces `267` explicit hashes with a `50-byte` `r - 1` authority bitmap plus a `32-byte` `OrderedParentRoot` (`IZ/parents/v2` `[R30]`). Control bandwidth drops **`~50×` to `3.55 Mbps`** (`0.75 Mbps` at `N = 100`) with **zero change to logical dense quorum edges** and **zero single-leader burst**!
  2. **Leader-Concentrated Sparse (`Bluestreak`, `ePrint 2026/898` `[R32]`):** Ordinary blocks carry **at most 2 parent references** (`self` + optional vote for previous leader, `O(1)` `~256–320 B` regardless of committee size!), concentrating `O(N)` tip ancestry into **1 designated leader block per round** (`~75%` metadata cut on IOTA's committee size; `~97%` vs. raw explicit Mysticeti at `N = 400`).

---

## 2. Protocol-by-Protocol Technical Evaluation

### 2.1 Certified Asynchronous DAGs: `Narwhal + Tusk` `[R2]` & `Bullshark` `[R3]`
* **Mechanism:** Separates `Worker` payload streaming from `Primary` DAG headers, but requires **Reliable Broadcast (`2f + 1` Quorum Certificate signatures) on every vertex in every round** before round `r + 1` can reference round `r`.
* **Verdict (`Profile P1` Control Only):** Retain the **Worker/Primary payload split** (mapped to **Sentinels + Pillars**), but reject per-vertex certification (`2–3Δ` per round → **`6–9Δ ≈ 3,000 ms`** Tusk commit latency and heavy signature CPU overhead).

### 2.2 Partially Synchronous Uncertified DAGs: `Mysticeti-C` `[R4]`, `Starfish-Speed` `[R33]` & `Bluestreak` `[R32]`

| Candidate | Core Innovation | Strengths | Why Insufficient Alone for Zenon Mainnet |
| :--- | :--- | :--- | :--- |
| **`Compact Mysticeti-C`** *(NDSS '25 + IEEE S&P '26 `LiDO-DAG` fix `[R34]` + `50B` bitmap)* | Single-signed uncertified vertices (`1Δ/round`), `3Δ` (`~350 ms`) direct commit, native `u64` stake weights. | Simplest `Ed25519`-only engine; uniform `0.75–3.55 Mbps` wire load (`N=100..400`); live heritage on Sui. | **Partial synchrony only:** an adaptive BGP/DDoS attacker delaying pre-known round leaders forces repeated `Skip`s until GST (`ZDC-MM-ER-01 §1`). |
| **`Starfish` / `Starfish-Speed`** *(`ePrint 2025/567`, `IIP-12` `[R33]`, IOTA Mainnet)* | Replaces Mysticeti's pull recovery with a **Push Pacemaker** + inline Reed-Solomon shards + strong full-data votes (`IIP-12`). | Cuts missing-parent pull requests by **`86%`** and `p99` latency by **`27%`** on IOTA Mainnet; linear `O(N)` worst-case payload push. | **Partial synchrony only**; `~2.3×` higher bytes on small `4 KB` batches; requires virtual stake-slot shard mapping (`C09`). |
| **`Bluestreak`** *(`ePrint 2026/898` `[R32]`, Oct 2026)* | **`O(1)` (`~320 B`) ordinary block metadata** (`≤ 2` refs + cert claims); `1` leader/round holds `O(N)` tips; `~4.5Δ` avg latency. | Best-in-class metadata scaling for **`N = 500–1,000+` validators** using only standard hashes & `Ed25519`. | **1.** Partial synchrony only (no async coin proof yet).<br/>**2.** Equal-weight `n = 3f+1` preprint (no skewed-stake proof yet).<br/>**3.** Raw `13 KB` leader fanout takes `1.8–3.6s` on `25 Mbps` Pi 5 without relay tree, and pull-pacemaker can suffer withholding storms until `Sparse-Starfish-Speed` lands. |

:::warning Crucial Architectural Rule (`ZDC-MM-ER-01 §9.1`)
Because **asynchronous liveness is mandatory**, `Mysticeti-C`, `Starfish-Speed`, and `Bluestreak` **cannot** be activated standalone without an asynchronous progress mechanism. `Mysticeti-C` (`Profile C-PS`) serves as our Stage 0 partial-synchrony control, while `Bluestreak` / `Sparse-Starfish` serves as the `N > 400` sparse research track once paired with a proven weighted async coin!
:::

---

### 2.3 Pure Asynchronous Uncertified DAG: `Mahi-Mahi` (`Profile C-AS` `[R6]`)
Published at IEEE ICDCS 2025 (`arXiv:2410.08670v2` `[R6]`) by Jovanovic, Kokoris-Kogias, Kumara, Sonnino, Tennage, and Zablotchi, **Mahi-Mahi** achieves clockless asynchronous BFT on an **uncertified DAG**:
* **Clockless Round Advancement (`1Δ` per round):** Pillars advance from `r` to `r + 1` as soon as `≥ ζ_E` valid round-`r` stake arrives—zero timeouts.
* **Overlapping 5-Round Waves + Retrospective Threshold Coin:**
  * Waves overlap across 5 rounds (`Propose → Vote → Boost → Ack → Coin Reveal`).
  * Nobody knows who a wave's leaders are while causal edges are locked across the first 4 stages.
  * At the reveal round, threshold `BLS12-381` coin shares reconstruct an unpredictable **`Coin_w`**, retrospectively electing multiple wave leaders and committing in **`5Δ` (`~650 ms` expected on healthy WAN)** with **probability `1` termination under arbitrary asynchronous attack**.
* **Role in `Momentum-Mahi v5`:** Serves as **`Profile C-AS`**—both our mandatory pure-asynchronous qualification control and our **guaranteed mainnet fallback engine** if `Steelhead`'s adaptive layer ever fails a qualification gate.

---

### 2.4 Adaptive Shared-DAG Asynchronous Hybrid: `Steelhead` (`Profile B` `[R31]`)
Published in September 2026 (`arXiv:2609.30163v2` `[R31]`) **by the Mysticeti and Mahi-Mahi authors themselves** (de Angeli, Jovanovic, Kokoris-Kogias, Legner, Sonnino, accompanied by mechanized Lean 4 safety/liveness proofs), **Steelhead** solves the exact composition problem that `Momentum-Mahi v4` attempted by hand:

1. **Two Disjoint Reading Domains Over One Dense Uncertified DAG (`ZDC-MM-ER-01 §7`):**
   * **`LEDGER` Domain:** Assigns period `k_j ∈ [1, maxPeriod]` to each interval `j`. When the network is healthy (`k_j > 1`), `k_j - 1` out of `k_j` slots commit optimistically in **`3Δ` (`~350 ms`) via Mysticeti-C** with **zero threshold coin shares** on those rounds!
   * **`CONTROL(scan_id)` Domain:** Runs an isolated asynchronous Mahi-Mahi control scan over interval `j` that **never emits ledger transactions**. It purely observes whether the agreed `LEDGER` cursor advanced within the pivot's causal window.
2. **Deterministic, Clock-Free Adaptation:**
   * If an asynchronous attacker delays optimistic leaders so agreed `LEDGER` output stalls within interval `j`, `Steelhead` deterministically sets **`k_{j+1} = 1` (`100%` Mahi-Mahi asynchronous coin mode)** at the next interval boundary—without consulting local wall clocks, local execution queues, or extra mode-change votes!
   * Once healthy progress resumes, deterministic scoring + hysteresis step `k` back up smoothly.

---

## 3. Summary Decision Matrix (`Momentum-Mahi v5`)

| Candidate Profile | Healthy Latency | Under Async / BGP Attack | Control Wire (`N=400`, `50B` Bitmap) | `v5` Disposition |
| :--- | :--- | :--- | :--- | :--- |
| **`Profile B`: Source-Native `Steelhead`** + Ordered `50B` Bitmap | **`3Δ` (`~350 ms`)** | **`5Δ` Coin Guaranteed** (`k → 1`) | **`0.75 – 3.55 Mbps`** | **#1 Primary `Momentum-Mahi v5` Engine** |
| **`Profile C-AS`: Source-Native `Mahi-Mahi`** + Ordered `50B` Bitmap | `4–5Δ` (`~550–650 ms`) | **`5Δ` Coin Guaranteed** | **`0.75 – 3.55 Mbps`** | **#2 Guaranteed Pure-Async Fallback** *(ships if `B` fails any `G1–G8` gate)* |
| **`Profile C-PS` / `Q3`: `Mysticeti-C` & `Starfish-Speed`** | `3–4Δ` (`~350–450 ms`) | Stalls until GST | `0.75 – 3.55 Mbps` | **Stage 0 Testbed Controls Only** *(ineligible alone)* |
| **`Profile P3`: `Bluestreak` Sparse DAG** | `4.5Δ` (`~450 ms`) | Stalls until GST | `~3.78 Mbps` (`O(1)` ordinary) | **Stage 3 `N > 400` Research Horizon** *(awaits weighted async coin proof)* |
| **`Profile A`: Retired `v4` Custom Hybrid** | N/A | N/A (`C01–C05` defects) | `177+ Mbps` (explicit) | **Negative-Test Harness Only** |
