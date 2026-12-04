---
id: community-and-commons-synthesis
title: Roadmap, Frontier & Zeno-L2 Synthesis
sidebar_label: Frontier & Zeno-L2 Synthesis
---

# Synthesis of `roadmap.zenon.foo`, `Frontier` (`TminusZ`), and `Zeno-L2`

This specification builds directly upon—and credits—three major bodies of open Zenon engineering and research: [`roadmap.zenon.foo`](https://roadmap.zenon.foo/) `[R14]`, the **Frontier** research & reconciliation series in [`TminusZ/zenon-developer-commons`](https://github.com/TminusZ/zenon-developer-commons/tree/main/docs/research/frontier) `[R15–R19, R26–R30]`, and the live [`Zeno-L2`](https://github.com/Zeno-L2) implementation repositories (`DigitalSloth` `[R36, R37]`).

---

## 1. Key Takeaways from `roadmap.zenon.foo` ("The Road to Phase 1")

The October 2026 community roadmap draft `[R14]` evaluated the 2020 whitepaper and Mr. Kaine's 2021–2023 notes against 2024–2026 production lessons across the wider industry:

| Earlier Assumption (2020–2023) | Modernized Direction (`roadmap.zenon.foo`) | How `Momentum-Mahi v5` Integrates It |
| :--- | :--- | :--- |
| **Certified Narwhal & Tusk** | **Uncertified DAG (`Mysticeti` / `Mahi-Mahi`)** | Adopts uncertified DAGs via **`Steelhead` (`3Δ` + `5Δ` async `[R31]`)** and **pure `Mahi-Mahi` (`[R6]`)**, preserving mandatory asynchronous liveness without per-vertex QCs. |
| **RandomX Client PoW** | **`Equi-X` Asymmetric Puzzle** | RandomX requires **256 MiB RAM and ~15 ms** to verify `[R7]`. Tor's **`Equi-X`** (`HashX` + `Equihash(60,3)` `[R7, R8]`) verifies in **~50 µs with 2 MiB** (~20,000 feeless PoW checks/s/core). |
| **Pillar-Run Extension Chains** | **Proof-Checked Domains (`Project Zeno`)** | Pillars never execute external WASM/EVM bytecode; L1 orders inputs and verifies succinct `SubmitBatch` proofs (`INV-02`, `ZC-09`). |
| **Merge-Mining & GG20 ECDSA** | **BTC Checkpoints + `FROST` + `BitVM2`** | Full-256-bit Taproot-tweaked Bitcoin checkpoints `[R12]`, **`FROST` (`RFC 9591` `[R9]`)** Pillar Taproot vaults, and **`BitVM2` (`[R10]`)** + `Zeno-L2` `d_btc` `ZK_VALIDITY` vaults. |

---

## 2. The `Frontier` Research Corpus (`TminusZ/zenon-developer-commons`)

Across December 2026, `TminusZ` published five interlocking research volumes in [`docs/research/frontier`](https://github.com/TminusZ/zenon-developer-commons/tree/main/docs/research/frontier) that directly shaped `Momentum-Mahi v5`:

### 2.1 *Architectural Renaissance* (`RFC-00` through `RFC-05` `[R26]`)
Establishes **eight constitutional invariants (`INV-01` Safety, `INV-02` Sovereignty, `INV-03` Recoverability, `INV-04` Resource Boundedness, `INV-05` Economic Accessibility, `INV-06` Interoperability, `INV-07` Evolution, `INV-08` Falsifiability)** and freezes the **2026 Sovereign Pillar Hardware Target (`RFC-00`)**:
* **Physical Raspberry Pi 5:** `4× Cortex-A76`, `8 GB RAM` (`≤ 6.5 GB` RSS), `1 TB NVMe` (`≤ 150 TB/year` host writes), `100 Mbps` ingress / `25 Mbps` egress (`≤ 15 Mbps` framed control plane), `12 W DC` mean power.
* **Skewed Stake Regimes:** `A100` (`100` Pillars, top 10% hold 40% stake → `k_min = 9` honest identities in worst-case `< 1/3` fault quorum!), `C200` (`200` Pillars, `k_min = 42`), and `B400` (`400` Pillars, `k_min = 82`).

### 2.2 *DAG Engineering* Vol. I (`Papers 01–06`) & *Architectural Discrimination* Vol. II (`[R27]`)
* **Paper 02 (*Dense vs. Sparse*):** Proves that raw explicit Mysticeti parent hashes (`177–222 Mbps` at `N=400, 4 Hz`) fail residential uplinks, whereas **Compact-Dense (`50B` bitmap + `32B` binding root = `3.55 Mbps`)** and **Sparse `Bluestreak` (`~3.78 Mbps` mean)** both fit comfortably inside `15 Mbps`—meaning topology must be judged by recovery tails, leader bursts, and liveness guarantees rather than raw edge counts.
* **Volume II (`ZC-01` through `ZC-10` Compatibility Gates):** Inspects `Zeno-L2`'s `follower.go` and `ZVM`'s Paris Engine API timestamp rules, proving that sub-second public Momentums with integer Unix-second timestamps break 1:1 EVM block derivation (`-38003`) unless public Momentums emit at `≥ 1 s` cadence (or use an agreed versioned bucket rule).

### 2.3 *The Architecture of Dissemination* Vol. III (`[R28]`) & *Impulse-Z* (`[R30]`)
* Separates **Transport (`T`)**, **Broadcast (`B`)**, **Availability (`A`)**, and **Retention (`R`)**.
* Defines **`Q1` Untrusted Sentinel Sidecar (`D1`)** with mandatory **`D0` Direct Pillar Bypass** (`5–10%` reserved proposer quota) and **`go-zenon-v1` Root Bandwidth Shaper** (`25 Mbps` TX / `100 Mbps` RX sliding-window caps, fixing `internal/protocol/budget.go`'s `16 MiB/s` per-peer allowance).
* Compares **`R6` Low-Complexity 2D AVID (`3×` storage, `6×` dispersal)** and **`R5` Walrus/RedStuff (`4.5×` storage, `7×` dispersal)** across provisioned `~200 Mbps` Sentinel operators.
* Note on **`Impulse-Z` vs. `Momentum-Mahi v5`:** `Impulse-Z` (`ZDC-SPEC-IMPULSEZ-001`) deliberately restricts itself to partial synchrony (`Mysticeti-C` with *no* threshold coin, *no* DKG, and *no* asynchronous liveness under targeted leader delay). **`Momentum-Mahi v5` adopts `Impulse-Z`'s exact `Q1` shaper, `IZ/parents/v2` ordered-bitmap codec, and `PublicCut` median timestamp rules, while retaining mandatory asynchronous liveness via `ZDC-MM-ER-01`!**

### 2.4 *Hostile Review (`ZDC-FRONTIER-MM4-HR-001`)* & *Reconciliation Package 01 (`ZDC-MM-ER-01`)* (`[R29]`)
* **`ZDC-FRONTIER-MM4-HR-001`:** Audited `Momentum-Mahi v4` (`e59730a`) across **31 findings (`C01–C12`, `H01–H17`, `M01–M02`)**—all 31 are addressed point-by-point in [Hostile Review v4→v5 Disposition Ledger](/docs/roadmap/hostile-review-v4-disposition).
* **`ZDC-MM-ER-01` (Hardened Through 3 Rounds of `Neon` Hostile Review `HR-01–HR-12`):** Establishes the exact engineering architecture for **mandatory asynchronous liveness**:
  1. Demotes `v4`'s custom 5-round hybrid to negative-test `Profile A`.
  2. Elevates **source-native `Steelhead` (`Profile B`)** and **source-native `Mahi-Mahi` (`Profile C-AS`)** behind a 3-horizon crash-safe **Engine-Neutral Adapter Contract (`ingest / native_progress / derive_next / drain_prefix / ack_persisted`)**.

---

## 3. Live `Zeno-L2` Implementation Audit (`https://github.com/Zeno-L2`)

Inspecting [`Zeno-L2/zeno-docs`](https://github.com/Zeno-L2/zeno-docs), [`Zeno-L2/zeno-executor`](https://github.com/Zeno-L2/zeno-executor), [`Zeno-L2/zeno-devnet`](https://github.com/Zeno-L2/zeno-devnet), and [`digitalSloth/go-zenon`](https://github.com/digitalSloth/go-zenon/commit/2835c436b197fece5c76adf4ba8dc1decca2e3ea) (`[R36, R37]`) locks down four exact compatibility contracts integrated into `Momentum-Mahi v5`:

1. **Frozen `smt-v1` State Tree (`common/trie`):** Full-depth-256 binary `SHA3-256` SMT with `emptyHash = [32]byte{0}` at all levels, unprefixed `LeafHash = SHA3-256(path || value)` and `InternalHash = SHA3-256(L || R)` (`0` if both `0`), governed by `smt-v1-test-vectors.json`.
2. **`Momentum Version = 3` (`StateRootSpork`):** Already allocated in `digitalSloth/go-zenon` to append raw `StateRoot[32]` to `Momentum.ComputeHash()`. `Momentum-Mahi v5` preserves `Momentum v3` verbatim in `Stage 1` and allocates `Momentum Version = 4` for `Stage 2` Meta-DAG Virtual Momentums.
3. **`SettlementContract` (`z1qxemdeddedxsettlementxxxxxxxxxxqtmqrx9`):** The 13th embedded contract (`OffchainExecutionSpork`), transitioning from Phase 1 testnet `ATTESTATION` to Phase 2 mainnet **`ZK_VALIDITY`** (single Rust `zeno-stf` crate compiled natively and into an `SP1` / `RISC Zero` zkVM guest, where `SubmitBatch` proof verification = immediate finality).
4. **Zero Mutual Rollout Blocking:** L1 consensus (`Momentum-Mahi v5`) has **zero dependency on `Zeno-L2`**, while `Zeno-L2`'s `d_btc` (`(BRIDGE, L1_RELAYED, ZK_VALIDITY, LIGHT_CLIENT)`) domain later upgrades Zenon's institutional `BitVM2` Bitcoin vault to full `1-of-N` validity-proven security (`C12` fix).
