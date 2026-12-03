---
id: trust-minimized-btc-bridge
title: Bitcoin SPV, FROST + BitVM2 Bridge & Checkpoints
sidebar_label: Bitcoin Bridge & Checkpoints
---

# Trust-Minimized Bitcoin L2 Interoperability (`BTC` ↔ `zBTC`)

:::tip TL;DR — How Zenon Scales Bitcoin (In Plain English)
* **The Core Idea:** Bitcoin is the world's safest digital vault (~10-minute blocks, ~7 transactions/sec, on-chain miner fees), while Zenon (`Momentum-Mahi`) is a **feeless** high-speed express highway (~200 ms finality, millions of TPS). Together, **`zBTC`** lets you move, trade, and program real Bitcoin instantly with **zero Zenon L1 transaction fees** (powered by regenerating `QSR` Plasma or lightweight client PoW)—**without handing custody to a centralized company or exchange**. *(Standard Bitcoin L1 miner fees apply only when locking or withdrawing directly on the Bitcoin blockchain.)*
* **Bringing Bitcoin In (`BTC → zBTC`):** You lock BTC in a Bitcoin deposit box. Zenon has a built-in Bitcoin block reader (`SPV`) that verifies Bitcoin's Proof-of-Work math directly and mints `1:1 zBTC` to your Zenon wallet. No middleman has to "approve" your deposit.
* **Getting Real Bitcoin Back (`zBTC → BTC`):** Instead of relying on a single fragile multisig, Zenon gives users **three exit lanes** matched to transaction size:
  1. **Express Atomic Swaps (`PTLC` / Lightning):** Instant (~200 ms) wallet-to-wallet trades with **zero bridge vault custody**.
  2. **Standard Threshold Vault (`FROST`):** Fast on-chain BTC withdrawals co-signed by **over two-thirds (`>67%`)** of staked Zenon Pillars.
  3. **Institutional Fortress Vault (`BitVM2`):** Backed by Zero-Knowledge math proofs on Bitcoin where **even if 99% of Zenon validators colluded, just 1 honest watcher anywhere in the world can block a theft**.
* **Bitcoin Protects Zenon (`Checkpoints`):** Every ~10–30 minutes, Zenon stamps a tiny 44-byte fingerprint of its ledger into a Bitcoin block. Once buried on Bitcoin, rewriting Zenon's history would require out-mining the Bitcoin network itself.
:::

---

## Plain-English Visual Guide: How the Architecture Works

Most crypto bridges in the past failed for one simple reason: **they worked like an unregulated bank.** Users sent real Bitcoin to a small group of 5-of-8 human keyholders who promised to mint a "wrapped" token on another chain. If those keyholders got hacked, coerced, or colluded, all the Bitcoin was gone.

Zenon's `Momentum-Mahi` Bitcoin Layer-2 replaces "trusting middlemen" with **verifiable cryptography** across three flows: **Deposits**, **Withdrawals**, and **History Checkpoints**.

### The Big Picture: The Armored Vault & The Express Highway

![The Big Picture: Bitcoin's Security Vault + Zenon's High-Speed Highway](/img/btc-bridge/01-big-picture-overview.svg)

Think of **Bitcoin Layer 1** as a gold-bullion vault buried under a mountain: intentionally slow, deliberate, and virtually impossible to break into. Think of **Zenon (`Momentum-Mahi`)** as the fiber-optic payment rail built on top of it: once your BTC is represented as `1:1 zBTC` on Zenon, payments settle in **~200 milliseconds** with **zero block rollbacks**, powering decentralized exchanges, smart contracts, AI agents, and high-throughput `Project Zeno` rollups.

---

### Flow 1: Bringing Bitcoin In (`BTC → zBTC`) — Certified Receipts, Not Custodians

How does Zenon know you genuinely deposited Bitcoin without trusting an oracle company? **Zenon checks Bitcoin's math itself.**

![Step 1: Bringing Bitcoin In (BTC to zBTC Deposit Flow)](/img/btc-bridge/02-deposit-peg-in.svg)

1. **You lock BTC on Bitcoin:** You send BTC from any standard Bitcoin wallet to a Taproot deposit address mathematically tagged with your Zenon address (`z1...`).
2. **Bitcoin miners seal it:** After 3–6 Bitcoin blocks, your deposit is buried under global SHA-256 Proof-of-Work.
3. **Any courier delivers the public receipt:** A Zenon Sentinel node (or your own Syrius wallet) copies the public 80-byte Bitcoin block headers and proof receipt over to Zenon. Think of the Sentinel like a **mail carrier delivering a notarized receipt**:
   * If a courier tries to fake a deposit receipt, Zenon's math check rejects it immediately.
   * If a courier goes offline or tries to ignore you, any other Sentinel—or you yourself—can submit the exact same public receipt.
4. **Zenon mints `1:1 zBTC`:** Within **~400 ms**, Zenon verifies the Proof-of-Work chain and credits `zBTC` directly to your account-chain.

---

### Flow 2: Getting Real Bitcoin Back (`zBTC → BTC`) — Three Exit Lanes

Getting BTC *out* is historically the hardest problem in crypto because Bitcoin intentionally keeps its scripting language minimal. Rather than forcing everyone through a single bottleneck, Zenon provides **three distinct exit lanes**:

![Step 2: Getting Real Bitcoin Back (Three Exit Lanes)](/img/btc-bridge/03-withdraw-three-lanes.svg)

| Exit Lane | Best For | Speed | Security Guarantee | Everyday Analogy |
| :--- | :--- | :--- | :--- | :--- |
| **Lane A · Atomic Swaps (`PTLC` + Lightning)** | Coffee, retail payments, fast trades | **~200 ms** | **Zero vault risk** — cryptographic lock swaps `zBTC` for `BTC` atomically | A vending machine handshake: either both sides swap at the exact same instant, or both keep their own coins |
| **Lane B · Validator Vault (`FROST` Taproot)** | Medium direct L1 BTC withdrawals | **~10 mins** *(1 BTC block)* | **Honest supermajority** — requires `>67%` of staked Zenon Pillars to co-sign | A community bank vault requiring over two-thirds of independent directors to turn keys together |
| **Lane C · Fortress Vault (`BitVM2` ZK Proof)** | Large reserves, institutions, treasuries | **Fast** *(liquidity provider fronts BTC)* | **`1-of-N` math guarantee** — safe even if `99%` of Pillars collude | An armored vault with a public alarm: if an operator claims reimbursement without a valid Zenon burn proof, **any 1 honest watcher** pulls the alarm on Bitcoin and slashes their bond |

---

### Flow 3: Carving Zenon's History into Bitcoin Stone (Checkpoints)

Proof-of-Stake networks move fast, but critics often ask: *"What if validators from years ago sell their old keys and try to rewrite old history?"*

![Step 3: Locking Zenon's History into Bitcoin Stone (Checkpoints)](/img/btc-bridge/04-bitcoin-checkpoints.svg)

Every **~10 to 30 minutes**, Zenon takes a tiny **44-byte cryptographic fingerprint** (a digital wax seal summarizing every account balance and smart contract on Zenon) and embeds it inside a real Bitcoin transaction. Once 6 Bitcoin blocks are mined on top of that seal, **Zenon's history is permanently locked inside Bitcoin's Proof-of-Work**—no validator coalition, past or present, can ever rewrite it without out-mining Bitcoin itself.

---

## Technical Specification: Cryptographic & Consensus Mechanics

For protocol engineers, auditors, and LLM evaluators, the sections below specify the exact consensus prerequisites, wire flows, and cryptographic primitives (`[R9, R10, R12, R14, R15]`) that implement the three flows above:

1. **Zenon Verifies Bitcoin (Inbound `BTC → zBTC`):** Proving to Zenon that native BTC was locked on Bitcoin L1.
2. **Bitcoin Verifies Zenon (Outbound `zBTC → BTC`):** Proving to Bitcoin Script that finalized Zenon state authorized releasing native BTC.
3. **Bitcoin Anchors Zenon (Long-Range Security):** Binding Zenon's PoS history irreversibly to Bitcoin's cumulative SHA-256 Proof-of-Work.

---

### 1. Why Momentum-Mahi Finality Is the Prerequisite for Bitcoin L2

Under legacy `LegacyDposV1`, a `Momentum` carries a single `Ed25519` signature and can roll back up to 30 blocks. If a bridge released native BTC upon seeing a legacy Momentum, a 30-block partition or bribed slot producer could double-spend the vault.

**Momentum-Mahi** (`Version = 3` in Phase A, `Version = 4` in Phase B) eliminates this hazard completely:
* Every committed `Momentum` carries an irreversible `≥ ζ_E` (`> 2/3` stake) **`MomentumQC`** (`BLS12-381` + checkpoint `FROST` `BIP-340` signature) and `MaxReorgDepth = 0`.
* Every committed `Momentum` commits to `StateRoot` (depth-256 `SHA3-256` SMT), making every `zBTC` burn inside `Settlement.outboxRoot` provable via a compact `~4 KB` Merkle proof or succinct SNARK!

---

### 2. Inbound Peg-In (`BTC → zBTC` via `L1_RELAYED` SPV)

Following `Project Zeno/Research/03_BITCOIN_L1_RELAYED.md` and `Bridges/BTC-BRIDGE-RESEARCH.md` `[R15]`, Bitcoin deposit observation is **permissionless and custodian-free**:

```mermaid
sequenceDiagram
    participant U as User (BTC + Zenon Wallet)
    participant BTC as Bitcoin L1
    participant R as Permissionless Sentinel Relayer
    participant Z as Zenon L1 (Momentum-Mahi)
    participant SPV as Bitcoin SPV Verifier / Settlement

    U->>BTC: Lock BTC to Taproot Deposit Output (tweaked with User z1... Address)
    Note over BTC: Wait K Bitcoin confirmations (e.g., K = 3..6)
    R->>Z: Submit L1_RELAYED AccountBlock (80B BTC Headers + Tx + Merkle Proof)
    Z->>SPV: Finalize input in ~400 ms Virtual Momentum
    SPV->>SPV: Verify SHA-256d PoW, Chainwork, K-depth, Taproot Script & Replay Set
    SPV->>U: Mint zBTC (ZTS) 1:1 to User's Zenon AccountChain
```

* **Courier, Not Trusted Oracle:** Sentinel relayers are untrusted data couriers. Invalid headers or insufficient chainwork are deterministically rejected; censored relays can be submitted by any Sentinel or the user directly.

---

### 3. Outbound Peg-Out (`zBTC → BTC`): Dual-Tier Vault Architecture

Because Bitcoin Script today lacks native `BLS12-381` or Zenon light-client opcodes, Momentum-Mahi pairs **two complementary custody tiers** matching `roadmap.zenon.foo` `[R14]` and `BTC-BRIDGE-RESEARCH.md` `[R15]`:

#### Tier 1: Fast Retail Vault (`FROST` RFC 9591 Taproot + Native `PTLC` Swaps)
* **Mechanism:** Active Pillars hold a capped reserve in a Taproot address controlled by a `ζ_E`-of-`N` **`FROST` (`RFC 9591` `[R9]`)** threshold `BIP-340` Schnorr key (built directly atop `go-zenon-v1/internal/crypto/secp256k1` + `bip340`).
* **Why `FROST` Instead of GG20 ECDSA:** `FROST` requires only 2 signing rounds, supports **identifiable abort** (pinpointing any malicious Pillar that submits a bad signature share), avoids GG20's complex Paillier/Zero-Knowledge proof attack surface, and outputs a standard 64-byte Taproot key-path signature indistinguishable from a single-sig BTC spend.
* **Zero-Vault Fast Swaps (`PTLC` + Lightning):** For retail cross-chain swaps, users bypass vault custody completely using `go-zenon-v1`'s already-implemented **`PTLC` embedded contract** (`PointTypeBIP340` adaptor signatures) settled in `~200 ms` on Block-Lattice FastPath!

#### Tier 2: Institutional Unbounded Vault (`BitVM2` / Clementine Architecture `[R10]`)
For large BTC reserves where even a dishonest `> 2/3` Pillar supermajority **must not** be able to steal BTC, Tier 2 implements **BitVM2** (`1-of-N` honest security `[R10, R15]`):

1. **Taproot Graph Lock:** Deposited BTC sits in Taproot UTXOs whose spending paths are pre-signed **BitVM2 connector graphs** (with ephemeral setup keys deleted—if **even 1 of N** setup participants is honest, no arbitrary key-path spend exists!).
2. **Instant User Payout via Operator Fronting:**
   * User calls `Settlement.Redeem(amount, btcDest)` on Zenon → burns `zBTC` and commits `{burnId, amount, btcDest}` into `Settlement.outboxRoot` under finalized `Momentum` `H` (`~400 ms`, **zero reorg risk**).
   * A bonded liquidity operator immediately sends native BTC to `btcDest` on Bitcoin (fast UX).
3. **SNARK-Backed Reimbursement & `1-of-N` Challenge:**
   * The operator claims reimbursement from the BitVM2 Taproot vault by posting a **succinct Groth16 SNARK** proving:
     1. Valid chain of `MomentumQC` signatures from the latest Bitcoin-anchored Zenon checkpoint up to `Momentum` `H`.
     2. Valid `SHA3-256` Sparse Merkle proof of `{burnId, amount, btcDest}` inside `H.StateRoot → Settlement.outboxRoot`.
   * If an operator lies, **any single honest Sentinel or watcher** bisects the SNARK verifier execution on Bitcoin L1 via BitVM2, slashing the operator's bond and blocking theft!
4. **Future Tier 3 (Bitcoin Covenants):** When Bitcoin activates `OP_CAT` / `OP_CTV` / `OP_CSFS`, the exact same `Settlement` SNARK proof verifies directly inside Bitcoin Script with `0` operators.

---

### 4. Babylon-Style Bitcoin PoW Checkpoint Anchoring `[R12]`

Proof-of-Stake networks face a classical **long-range unbonding attack**: validators from 2 years ago whose stake has long been withdrawn could collude at zero cost to sign an alternate chain from genesis to deceive newly syncing nodes.

Momentum-Mahi closes this vector permanently without paying continuous merge-mining inflation (`[R12, R14, R15]`):
* Every `K_anchor` Virtual Momentums (e.g., every ~10–30 minutes, piggybacking on Tier 1/2 peg transactions or a dedicated Sentinel-relayed Taproot commitment), Pillars sign and broadcast a 44-byte Bitcoin `OP_RETURN` / Taproot tweak payload:
  ```text
  "ZNN1" (4B) || be_u32(Epoch) (4B) || be_u64(MomentumHeight) (8B) || StateRoot[0..16] (16B) || QC_Hash[0..12] (12B)
  ```
* Once buried under `6+` Bitcoin blocks, **rewriting finalized Zenon history prior to `MomentumHeight` requires rewriting Bitcoin's SHA-256 Proof-of-Work chain**. Both `go-zenon-v1` full nodes (`L1_RELAYED` SPV checkpoint tracker) and `Syrius` light clients enforce these checkpoints during bootstrap and fast-sync.
