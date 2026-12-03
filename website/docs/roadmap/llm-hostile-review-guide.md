---
id: llm-hostile-review-guide
title: LLM-Friendly Context & Hostile-Review Guide
sidebar_label: LLM Review & Context Guide
---

# LLM-Friendly Context & Hostile-Review Protocol

This documentation repository is explicitly structured to be **machine-readable and LLM-friendly** (supporting the [`llms.txt` standard](https://llmstxt.org/)) so any engineer, Pillar operator, or community member can hand the entire specification to **Claude, GPT, Gemini, DeepSeek, Grok, or local reasoning models** for adversarial evaluation or clean-room code generation.

---

## 1. Single-File LLM Context Bundles (`llms.txt` & `llms-full.txt`)

Rather than copying 15 pages one by one, use the pre-built static context endpoints generated automatically during every Docusaurus build:

| Endpoint | Purpose | Recommended Use |
| :--- | :--- | :--- |
| **[`llms.txt`](pathname:///llms.txt)** | Concise structured index with page summaries and direct URLs (`~4 KB`). | Agentic coding tools (Cursor, Claude Code, T3 Code, Codex) that fetch sub-pages on demand. |
| **[`llms-full.txt`](pathname:///llms-full.txt)** | **Complete single-file Markdown concatenation** of all 16 specification, research, Bitcoin L2, `go-zenon-v1`, roadmap, and bibliography chapters (`~90 KB`). | Upload or paste directly into any frontier reasoning LLM's context window for a comprehensive hostile audit! |

---

## 2. Copy-Paste Prompt 1: Hostile Consensus & Cryptography Audit

Following the **Hostile Review** tradition established in [`TminusZ/zenon-developer-commons`](https://github.com/TminusZ/zenon-developer-commons/tree/main/docs/specs/phase%201/hostile%20reviews), paste `/llms-full.txt` into an independent reasoning LLM with the following prompt:

```text
You are an adversarial distributed-systems and applied-cryptography auditor reviewing
"ZNN-SPEC-CONSENSUS-v4 (Momentum-Mahi)" for the Zenon Network of Momentum (go-zenon-v1).

Assume a Byzantine adversary controlling up to F_E = floor((W_E - 1) / 3) stake, an
adaptive asynchronous network scheduler capable of arbitrary message delays before GST,
and rational/malicious external clients and Sentinels.

Audit the specification hostilely across these 7 dimensions. Do NOT summarize or praise;
report ONLY concrete mathematical flaws, edge-case ambiguities, liveness deadlocks,
serialization mismatches, or DoS vectors, rated [CRITICAL / HIGH / MEDIUM / LOW]:

1. SAFETY COMPOSITION (3Δ Mysticeti-C + 5Δ Mahi-Mahi):
   Try to construct a counterexample DAG trace where Honest Node A decides SKIP (via
   DirectSkip or Indirect) on slot S_m while Honest Node B decides COMMIT(v) (via
   DirectCommit, MahiCommit, or Indirect via a later coin anchor).

2. 2Δ BLOCK-LATTICE FASTPATH & PIPELINED RECEIVE:
   Try to break Theorem 1 or Theorem 2: can a FastPath-certified UserSend ever be
   dropped or reordered after a dependent UserReceive in ProjectVirtualMomentum?

3. KAHN CAUSAL TOPOLOGICAL PROJECTION (Algorithm 1):
   Check for non-determinism across nodes, intra-wave balance underflows, failed
   mid-chain user blocks with downstream dependents, and DynamicPlasma NextPrice math.

4. CRYPTOGRAPHY & DKG (BLS12-381 + FROST + Equi-X):
   Check domain separation, rogue-key PoP, threshold coin unpredictability at round
   5w+5, DKG churn/abort fallback across epoch boundaries, and Equi-X 24B nonce binding.

5. UNCERTIFIED DAG DoS & DATA AVAILABILITY:
   Try to exhaust Pillar RAM, disk, or bandwidth via uncertified equivocation spam,
   deep missing-parent chains, Home-Pillar bypasses, or Sentinel shard withholding.

6. BITCOIN L2 & PROJECT ZENO SETTLEMENT:
   Audit L1_RELAYED BTC SPV reorg handling, FROST vs BitVM2 vault assumptions, and
   Babylon checkpoint long-range fork protection.

7. GO-ZENON-V1 ARCHITECTURE FIT:
   Verify compliance with go-zenon-v1's L0–L9 acyclic package graph, OWNERSHIP.tsv
   lock ranks (L0–L7), 256-striped AccountPool + Pebble v2 MVCC snapshots, and
   historical Alphanet replay across ConsensusSwitcher cutover heights.
```

---

## 3. Copy-Paste Prompt 2: `go-zenon-v1` Work-Package Implementation Planner

When moving from governance approval to implementation inside [`0x3639/go-zenon-v1`](https://github.com/0x3639/go-zenon-v1), provide `/llms-full.txt` alongside `go-zenon-v1/OWNERSHIP.tsv` and `go-zenon-v1/internal/consensus/engine/seam.go`:

```text
Using ZNN-SPEC-CONSENSUS-v4 (llms-full.txt) and the existing 0x3639/go-zenon-v1
codebase, decompose Phase A (FastFinalitySpork + EquiXSpork, Momentum v3, AccountBlock v2)
into self-contained PR work packages that:
1. Preserve `CGO_ENABLED=0` and the 4-dependency limit in `go.mod`.
2. Pass `go test ./test/dag/...` (strict L0–L9 acyclic imports) and `go test -race ./...`.
3. Obey all lock-rank invariants in `OWNERSHIP.tsv`.
4. Maintain 0 diffs on historical Alphanet replay (`1 -> H_cutover`).
5. Include unit vectors, `testing.F` fuzzers, and `test/bend/` laws + mutant witnesses.
```

---

## 4. Submitting Findings & Revisions

* Open an issue or pull request on [`0x3639/zenon-consensus-upgrade`](https://github.com/0x3639/zenon-consensus-upgrade) tagged `[Hostile-Review]` with the model name, prompt used, exact section reference, and reproduction trace or counterexample.
* Confirmed findings **MUST** be resolved in the normative specification *and* added as permanent regression mutants in `test/bend/` (`Suite 12–14`) before Phase A/B code freeze.
