---
id: llm-hostile-review-guide
title: LLM-Friendly Context & v5 Re-Audit Guide
sidebar_label: LLM Review & Context Guide
---

# LLM-Friendly Context & `v5` Adversarial Re-Audit Protocol

This documentation repository is structured to be **machine-readable and LLM-friendly** (implementing the [`llms.txt` standard](https://llmstxt.org/)) so any engineer, Pillar operator, `Zenon Developer Commons` researcher, or community member can pass the complete **`Momentum-Mahi v5` (`ZNN-SPEC-CONSENSUS-v5`)** specification into **Claude, GPT, Gemini, DeepSeek, Grok, or local reasoning models** for adversarial re-evaluation (`Round 2` audit following `ZDC-FRONTIER-MM4-HR-001`) or clean-room work-package generation.

---

## 1. Single-File LLM Context Bundles (`llms.txt` & `llms-full.txt`)

| Endpoint | Purpose | Recommended Use |
| :--- | :--- | :--- |
| **[`llms.txt`](pathname:///llms.txt)** | Concise structured index of all 17 chapters with direct `0x3639.com` & raw GitHub Markdown URLs. | Agentic coding tools (T3 Code, Claude Code, Codex, Cursor) that fetch specific chapters on demand. |
| **[`llms-full.txt`](pathname:///llms-full.txt)** | **Complete single-file Markdown concatenation** of all 17 chapters (YAML frontmatter stripped, admonitions converted to clean GFM blockquotes, zero raw LaTeX in tables). | Upload or paste directly into any frontier reasoning LLM to verify closure of all 31 `v4` findings and stress-test `v5`! |

---

## 2. Copy-Paste Prompt 1: Adversarial `v4 → v5` Closure & Consensus Audit

Following `ZDC-FRONTIER-MM4-HR-001 §11` ("Re-review all blocking findings against an immutable new revision. Do not close a finding merely because the surrounding prose changed"), paste `/llms-full.txt` into an independent reasoning model with this prompt:

```text
You are an adversarial distributed-systems and applied-cryptography auditor performing a
Round-2 Hostile Review of "Momentum-Mahi v5 (ZNN-SPEC-CONSENSUS-v5)" for Zenon Network of
Momentum (0x3639/go-zenon-v1), verifying its dispositions against the 31 findings of
ZDC-FRONTIER-MM4-HR-001 (C01–C12, H01–H17, M01–M02) and ZDC-MM-ER-01 (HR-01–HR-12).

Assume a Byzantine adversary controlling F_E = floor((W_E - 1) / 3) stake under skewed
RFC-00 fixtures (A100/C200/B400), an adaptive asynchronous network scheduler before GST,
and sovereign Raspberry Pi 5 (4-core, 8 GB RAM, 100/25 Mbps, <=15 Mbps control) Pillars.

Do NOT summarize or praise. Report ONLY unresolved mathematical gaps, broken theorem
transfers, wire/adapter ambiguities, or Zeno-L2/ZVM incompatibilities, rated
[CRITICAL / HIGH / MEDIUM / LOW]:

1. ASYNCHRONOUS LIVENESS & STEELHEAD / MAHI-MAHI MAPPING (C01–C03, HR-07):
   Audit whether Profile B (Steelhead LEDGER vs CONTROL(scan_id)) and Profile C-AS
   (overlapping Mahi-Mahi) combined with the lossless 50B IZ/parents/v2 bitmap codec
   preserve exact source vote-traversal semantics and guaranteed prefix progress.

2. QUANTIZED VIRTUAL-SHARE ADKG & JOINT-EPOCH FREEZE (C07–C08):
   Try to construct a stake vector where W_byz < W_E / 3 either learns >= 1 bit of Coin_w
   early, blocks reconstruction, or exploits a stalled ADKG across the epoch cutoff.

3. 3-HORIZON ENGINE-NEUTRAL ADAPTER & 1-SECOND PROJECTION (C06, H02, H03, H15, H16, HR-01..12):
   Try to construct a crash, witness-subset difference, out-of-cut equivocation, or
   timestamp sequence where two honest nodes derive different Momentum v4 hashes or break
   Zeno-L2 (smt-v1 / follower.go) or ZVM (Paris Engine API strict Unix seconds).

4. SENTINEL Q1 RELAY, 2D AVID CUSTODY & 5-STATE CREDITS (C09, C10, H06, H07, H12):
   Try to cause an unrecoverable batch, inconsistent codeword, >600ms censorship with >=1
   honest Pillar reachable, or >6.5 GB RSS / >25 Mbps TX breach on a Pi 5 Pillar.

5. BITVM2 + ZENO d_btc ZK_VALIDITY & FULL-256B TAPROOT CHECKPOINTS (C11, C12, H13, H14):
   Try to steal BTC with a 100% corrupt Pillar coalition or exploit a deep Bitcoin reorg.
```

---

## 3. Copy-Paste Prompt 2: `0x3639/go-zenon-v1` Work-Package Planner (`WP0–WP7` / `G1–G8`)

```text
Given llms-full.txt (ZNN-SPEC-CONSENSUS-v5) and the 0x3639/go-zenon-v1 repository layout
(L0–L9 package DAG, OWNERSHIP.tsv lock hierarchy, ConsensusSwitcher, and Bend 2.0.40 +
Lean 4.34.0 proof harness), decompose Stage 0 (25 Mbps root shaper + Q1 Sentinel sidecar +
G1–G3 Steelhead/Mahi-Mahi harness) and Stage 1 (frozen Zeno-L2 smt-v1 StateRootSpork
Momentum v3) into concrete PR-sized Go engineering tasks with exact file paths, structs,
unit/fuzz tests, and golden conformance vectors.
```
