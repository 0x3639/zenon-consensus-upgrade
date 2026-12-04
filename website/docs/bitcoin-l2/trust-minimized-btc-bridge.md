---
id: trust-minimized-btc-bridge
title: Bitcoin SPV, FROST + BitVM2 Bridge & Checkpoints (v5)
sidebar_label: Bitcoin Bridge & Checkpoints
---

# Trust-Minimized Bitcoin L2 Interoperability (`BTC` ↔ `zBTC`)

:::tip TL;DR — How Zenon Scales Bitcoin (In Plain English)
* **The Core Idea:** Bitcoin is the world's safest digital vault (~10-minute blocks, ~7 transactions/sec, on-chain miner fees), while Zenon (`Momentum-Mahi v5`) is a **feeless**, asynchronously live express highway (~350 ms internal BFT commits, `1s` Momentums, unbounded edge TPS). Together, **`zBTC`** lets you move, trade, and program real Bitcoin instantly with **zero Zenon L1 transaction fees** (powered by regenerating `QSR` Plasma or lightweight `Equi-X` client PoW)—**without handing custody to a centralized company or exchange**. *(Standard Bitcoin L1 miner fees apply only when locking or withdrawing directly on the Bitcoin blockchain.)*
* **Bringing Bitcoin In (`BTC → zBTC`):** You lock BTC in a Bitcoin deposit box. Zenon verifies Bitcoin's Proof-of-Work math directly (`SPV`) and mints `1:1 zBTC` to your Zenon wallet. No middleman has to "approve" your deposit.
* **Getting Real Bitcoin Back (`zBTC → BTC`):** Instead of relying on a single fragile multisig, Zenon gives users **three exit lanes** matched to transaction size:
  1. **Express Atomic Swaps (`PTLC` / Lightning):** Instant wallet-to-wallet trades with **zero bridge vault custody** *(works standalone on L1 — zero Zeno dependency!)*.
  2. **Standard Threshold Vault (`FROST`):** Fast on-chain BTC withdrawals co-signed by **over two-thirds (`>67%`)** of staked Zenon Pillars *(works standalone on L1 — zero Zeno dependency!)*.
  3. **Institutional Fortress Vault (`BitVM2` + `Zeno-L2` ZK Proof):** Backed by Zero-Knowledge validity proofs (`d_btc` `ZK_VALIDITY`) where **even if 100% of Zenon Pillars colluded, just 1 honest watcher anywhere in the world can block a theft on Bitcoin** *(closes Hostile Review `C12`!)*.
* **Bitcoin Protects Zenon (`Checkpoints`):** Every ~10–30 minutes, Zenon embeds a **full 256-bit cryptographic seal** of its ledger into a Bitcoin Taproot output (`0` extra on-chain bytes!). Once buried under `6+` Bitcoin blocks, rewriting Zenon's history would require out-mining Bitcoin itself.
:::

---

## Plain-English Visual Guide: How the Architecture Works

Most crypto bridges in the past failed for one simple reason: **they worked like an unregulated bank.** Users sent real Bitcoin to a small group of 5-of-8 human keyholders who promised to mint a "wrapped" token on another chain. If those keyholders got hacked, coerced, or colluded, all the Bitcoin was gone.

Zenon's `Momentum-Mahi v5` Bitcoin Layer-2 replaces "trusting middlemen" with **verifiable cryptography** across three flows: **Deposits**, **Withdrawals**, and **History Checkpoints**.

### The Big Picture: The Armored Vault & The Express Highway

![The Big Picture: Bitcoin's Security Vault + Zenon's High-Speed Highway](/img/btc-bridge/01-big-picture-overview.svg)

Think of **Bitcoin Layer 1** as a gold-bullion vault buried under a mountain: intentionally slow, deliberate, and virtually impossible to break into. Think of **Zenon (`Momentum-Mahi v5`)** as the feeless fiber-optic payment rail built on top of it: once your BTC is represented as `1:1 zBTC` on Zenon, payments settle with **zero block rollbacks**, scaling outward to **unbounded edge TPS** via `PTLC`s, Lightning, and `Zenon Commit Channels`.

---

### Flow 1: Bringing Bitcoin In (`BTC → zBTC`) — Certified Receipts, Not Custodians

How does Zenon know you genuinely deposited Bitcoin without trusting an oracle company? **Zenon checks Bitcoin's math itself.**

![Step 1: Bringing Bitcoin In (BTC to zBTC Deposit Flow)](/img/btc-bridge/02-deposit-peg-in.svg)

1. **You lock BTC on Bitcoin:** You send BTC from any standard Bitcoin wallet to a Taproot deposit address mathematically tagged with your Zenon address (`z1...`).
2. **Bitcoin miners seal it:** After `K = 6` Bitcoin confirmations, your deposit is buried under global SHA-256 Proof-of-Work.
3. **Any courier delivers the public receipt:** A Zenon Sentinel node (or your own Syrius wallet) copies the public 80-byte Bitcoin block headers and Merkle proof over to Zenon. Think of the Sentinel like a **mail carrier delivering a notarized receipt**:
   * If a courier tries to fake a deposit receipt, the PoW math check rejects it immediately.
   * If a courier goes offline or tries to censor you, any other Sentinel—or you yourself over `D0`—can submit the exact same public receipt.
4. **Zenon mints `1:1 zBTC`:** Once verified, `zBTC` is credited 1:1 to your Zenon account-chain.

---

### Flow 2: Getting Real Bitcoin Back (`zBTC → BTC`) — Three Exit Lanes

Getting BTC *out* is historically the hardest problem in crypto because Bitcoin intentionally keeps its scripting language minimal. Rather than forcing everyone through a single bottleneck, Zenon provides **three distinct exit lanes**:

![Step 2: Getting Real Bitcoin Back (Three Exit Lanes)](/img/btc-bridge/03-withdraw-three-lanes.svg)

| Exit Lane | Needs `Zeno-L2`? | Best For | Security Guarantee | Everyday Analogy |
| :--- | :---: | :--- | :--- | :--- |
| **Lane A · Atomic Swaps (`PTLC` + Lightning)** | **No** *(Live in `go-zenon-v1`)* | Everyday payments, fast swaps, edge channels | **Zero vault risk** — cryptographic adaptor lock swaps `zBTC` for `BTC` atomically | A vending-machine handshake: either both sides swap at the exact same instant, or both keep their coins |
| **Lane B · Validator Vault (`FROST` Taproot)** | **No** *(Pure L1 Pillars)* | Medium direct L1 BTC withdrawals | **Honest supermajority** — requires `>67%` of staked Zenon Pillars to co-sign | A community bank vault requiring over two-thirds of independent directors to turn keys together |
| **Lane C · Fortress Vault (`BitVM2` + `Zeno` ZK Proof)** | **Yes** *(`d_btc` `ZK_VALIDITY`)* | Large reserves, institutions, treasuries | **`1-of-N` math guarantee** — safe even if `100%` of Pillars collude (`C12` closed!) | An armored vault with a math-verified alarm: an operator must prove a genuine PoW-backed `zBTC` burn via ZK SNARK, or **any 1 honest watcher** slashes them on Bitcoin |

---

### Flow 3: Carving Zenon's History into Bitcoin Stone (Checkpoints)

Proof-of-Stake networks move fast, but critics often ask: *"What if validators from years ago sell their old keys and try to rewrite old history?"*

![Step 3: Locking Zenon's History into Bitcoin Stone (Checkpoints)](/img/btc-bridge/04-bitcoin-checkpoints.svg)

Every **~10 to 30 minutes**, Zenon takes a **full 256-bit cryptographic seal** summarizing every account balance, smart contract, and `MomentumQC` on Zenon and tweaks it into a real Bitcoin Taproot transaction (`0` extra witness bytes!). Once 6 Bitcoin blocks are mined on top of that seal, **Zenon's history is permanently locked inside Bitcoin's Proof-of-Work**.

---

## Technical Specification: Cryptographic & Security Mechanics (`v5`)

The sections below specify the exact consensus prerequisites, liability rules, and cryptographic statements closing Hostile Review Findings **`C11`**, **`C12`**, **`H13`**, and **`H14`** (`[R9, R10, R12, R29, R36]`).

### 1. Eliminating Throwaway `Phase A` (`C11` Resolution)
In `v4`, an intermediate `Phase A` (`2s` linear DPoS + `ParentQC`) lacked a complete 2-chain view-change/lock safety proof (`C11`). **`Momentum-Mahi v5` retires `Phase A` completely**:
* `Stage 1` activates only the deterministic `StateRootSpork` (`Momentum v3`) atop unchanged `LegacyDposV1` (no BTC vault custody is placed on `Stage 1`).
* Bitcoin vaults (`FROST` and `BitVM2`) activate **only after `Stage 2` (`MetaDagSpork`, `Momentum v4`)**, where `Steelhead` / `Mahi-Mahi` provides proven asynchronous BFT agreement (`MaxReorgDepth = 0`) and mandatory asynchronous liveness ensures time-locked `PTLC` and `BitVM2` fraud challenges can never be censored past their deadlines!

---

### 2. Inbound Peg-In & Bitcoin Reorg Liability Policy (`H13` Resolution)

Following `Zeno-L2/zeno-docs/research/bridges.md` (`d_btc = (BRIDGE, L1_RELAYED, ZK_VALIDITY, LIGHT_CLIENT)` `[R36]`):

```mermaid
sequenceDiagram
    participant U as User (BTC + Zenon Wallet)
    participant BTC as Bitcoin L1
    participant R as Permissionless Sentinel / D0 Relayer
    participant Z as Zenon L1 (Momentum-Mahi v5)
    participant STF as Bitcoin SPV Verifier (d_btc ZK_VALIDITY)

    U->>BTC: Lock BTC to Taproot Deposit UTXO (tweaked with User z1... Address)
    Note over BTC: Wait K_conf Bitcoin confirmations (tiered by amount)
    R->>Z: Submit L1_RELAYED AccountBlock (80B BTC Headers + Tx + Merkle Branch)
    Z->>STF: Order canonical input in 1.0s Momentum v4 (0 reorgs)
    STF->>STF: Prove SHA-256d PoW, Cumulative Chainwork, K_conf, Taproot Script & Outpoint Replay Set
    STF->>U: Mint zBTC (MINTED ZTS) under MaxBatchMint & ProvenForeignLocks Invariant
```

* **Explicit Bitcoin Reorg Liability Policy (`H13` Fix):** Probabilistic PoW finality is **never** equated with deterministic BFT finality:
  1. **Tiered Confirmation Depth (`K_conf`):** Retail deposits (`<= 1 BTC`) require **`K_conf = 6` BTC blocks** (`~60 min`); large deposits (`> 1 BTC` / `> 10 BTC`) require **`K_conf = 12` / `36` BTC blocks** so the cost of a selfish-mining reorg strictly exceeds the deposit value.
  2. **Per-Batch Mint Ceiling & Quarantine (`Settlement` Core):** `MaxBatchMint` caps newly minted `zBTC` per batch. If a relayed competing heavier Bitcoin header branch ever orphans a previously credited outpoint, any honest relayer submits `ProveBitcoinReorg(orphanedHeader, heavierChain)`: `Settlement` automatically triggers `PAUSE_RELAY` (`0` further outbound BTC releases) and quarantines unredeemed batch reserves before vault solvency can be breached.

---

### 3. Outbound Peg-Out & Solving the `C12` `BitVM2` Supermajority Attack!

Hostile Review Finding **`C12`** uncovered a critical subtlety in `v4`:
> *If the `BitVM2` vault reimburses operators based **only** on a valid `MomentumQC` signature + `StateRoot` burn inclusion proof, then a corrupt `> 2/3` Pillar supermajority could sign a fabricated `StateRoot` (claiming `1,000 zBTC` was burned out of thin air) and drain the Bitcoin vault—reducing `BitVM2` from `1-of-N` security back to `2/3`-honest Pillar security!*

#### How `Momentum-Mahi v5` + `Zeno-L2` Phase 2 Closes `C12` Completely
In `v5`, **Lane C (`BitVM2` Institutional Vault)** binds directly to **`Zeno-L2` Phase 2's `d_btc` `ZK_VALIDITY` STF SNARK (`[R36]`)**:

1. **Lane A (`PTLC` + Lightning — Standalone L1):** Uses `go-zenon-v1/internal/vm/contracts/ptlc` (`BIP-340` adaptor signatures). Zero vault, zero Pillar custody, zero `Zeno-L2` dependency.
2. **Lane B (`FROST` RFC 9591 Taproot Vault — Standalone L1, Capped Reserve):** Active Pillars hold a strictly capped retail liquidity reserve under a `ζ_E`-of-`N` `FROST` key. Explicitly disclosed trust model: **honest `> 2/3` Pillar stake**.
3. **Lane C (`BitVM2` Clementine Vault `[R10]` — Unbounded Institutional Reserve, True `1-of-N` Security):**
   * Deposited BTC sits in pre-signed **BitVM2 Taproot connector graphs** (`1-of-N` setup key deletion).
   * User burns `zBTC` via `Redeem` in `Zeno-L2`'s `d_btc` domain, emitting canonical `PegOutAuthorization`:
     ```text
     outboxId = SHA3-256(domainId || batchId || inputIndex || outboxIndex)
     ```
   * A bonded operator fronts native BTC to the user immediately, then posts a **single succinct recursive `Groth16` SNARK** to claim vault reimbursement. **That SNARK proves BOTH statements simultaneously (`C12` Fix):**
     1. **L1 Consensus Finality:** Valid `MomentumQC` chain anchoring `SettlementContract`'s `inputChainValue` and `d_btc` `postStateRoot`.
     2. **`Zeno-L2` `d_btc` STF Execution Validity (`ZK_VALIDITY`):** Recursive verification of the `zeno-stf` zkVM validity proof establishing that every satoshi of `zBTC` ever minted was backed by a real `K_conf`-deep **Bitcoin SHA-256d Proof-of-Work header chain** (`authorizedForeignRelease <= burnedSupply <= provenForeignLocks`) and that `outboxId` is unspent!
   * **Result:** Even if **100% of Zenon Pillars collude**, they **cannot** forge Bitcoin SHA-256d Proof-of-Work inside the `d_btc` zkVM circuit or forge a `Groth16` proof! Any dishonest reimbursement claim is bisected and slashed on Bitcoin L1 by **any 1 honest watcher**.

---

### 4. Full-256-Bit Taproot-Tweaked Bitcoin Checkpoints (`H14` Resolution)

In `v4`, truncating `StateRoot` to `16 bytes` (`128 bits`) inside a `44-byte` `OP_RETURN` reduced birthday-collision security to `64 bits` (`H14`).

**`Momentum-Mahi v5` eliminates truncation completely at `0` extra on-chain bytes** using a **Taproot Tweaked Commitment (`BIP-341` `[R12]`)**:
1. Every `K_anchor = 900` Virtual Momentums (`15 minutes`), Pillars `FROST`-sign a checkpoint transaction (or piggyback on an active Lane B/C vault UTXO refresh) whose internal Taproot key `P_vault` commits to the **full, untruncated `88-byte` canonical checkpoint**:
   ```text
   ckptPreimage = "ZNN_CKPT_V5" (11B) || be_u32(ChainId) (4B) || be_u64(Epoch) (8B)
                  || be_u64(Height) (8B) || MomentumHash[32] || StateRoot[32]        // 95 bytes full!
   ckptTagHash  = SHA256_Tagged("TapTweak", P_internal[32] || SHA3-256(ckptPreimage)[32])
   Q_output     = P_internal + ckptTagHash * G
   ```
2. **Full `128-bit` Collision / `256-bit` Preimage Security:** Both `MomentumHash[32]` and `StateRoot[32]` are committed at full 256-bit width while occupying just a standard `32-byte` `P2TR` scriptPubKey on Bitcoin.
3. **Explicit Conflict & Omission Policy (`H14`):** Bootstrap nodes (`RFC-05`) accept a Bitcoin checkpoint at `(Epoch, Height)` **only** when (a) buried under `>= 6` Bitcoin PoW blocks, **and** (b) accompanied by the matching valid `MomentumQC` (`>= ζ_E` stake of the authenticated `CommitteeManifest(Epoch)`). An arbitrary third party posting a fake tweak on Bitcoin lacks `MomentumQC` and is deterministically ignored; if two conflicting valid `MomentumQC`s ever exist (>`1/3` Byzantine slashable fault), the earliest Bitcoin-buried valid checkpoint wins canonically.
