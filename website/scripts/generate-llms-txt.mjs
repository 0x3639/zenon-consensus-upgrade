import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const websiteDir = path.resolve(__dirname, '..');
const repoRoot = path.resolve(websiteDir, '..');
const docsDir = path.join(websiteDir, 'docs');
const staticDir = path.join(websiteDir, 'static');

const PAGES_BASE = 'https://0x3639.com/zenon-consensus-upgrade';
const RAW_BASE =
  'https://raw.githubusercontent.com/0x3639/zenon-consensus-upgrade/main/website/docs';

const ORDERED_DOCS = [
  {
    rel: 'intro.md',
    route: '/docs/intro',
    title: 'Executive Overview',
    summary:
      'High-level architectural summary of Momentum-Mahi, comparison matrix, and end-to-end stack.',
  },
  {
    rel: 'research/whitepaper-vs-mainnet.md',
    route: '/docs/research/whitepaper-vs-mainnet',
    title: '2020 Whitepaper vs. Mainnet Forensics',
    summary:
      'Forensic audit of the 2020 Zenon whitepaper vs. live Alphanet (go-zenon, go-zenon-v1, zenon-rs).',
  },
  {
    rel: 'research/community-and-commons-synthesis.md',
    route: '/docs/research/community-and-commons-synthesis',
    title: 'Roadmap & Developer Commons Synthesis',
    summary:
      'Synthesis of roadmap.zenon.foo and TminusZ/zenon-developer-commons (Project Zeno, Interstellar Meta-DAG, SMT, Sentinels).',
  },
  {
    rel: 'research/dag-bft-comparison.md',
    route: '/docs/research/dag-bft-comparison',
    title: 'Narwhal/Tusk vs. Mysticeti vs. Mahi-Mahi',
    summary:
      'Technical evaluation across certified vs. uncertified DAG-BFT protocols and Sui vs. Zenon dual-ledger mapping.',
  },
  {
    rel: 'research/throughput-and-scaling-math.md',
    route: '/docs/research/throughput-and-scaling-math',
    title: 'First-Principles Capacity & The 5 Physical Scaling Regimes',
    summary:
      'Bandwidth, CPU, NVMe, and Data Availability derivations from 250k L1 TPS to 10.4M Rollup DA and 400M+ Sharded DAS TPS.',
  },
  {
    rel: 'specification/system-model-and-crypto.md',
    route: '/docs/specification/system-model-and-crypto',
    title: 'System Model, Quorums & Cryptography (ZNN-SPEC-CONSENSUS-v4 §4)',
    summary:
      'Stake quorum math (ζ_E, η_E), asynchronous safety/liveness model, Ed25519, BLS12-381 + PoP, FROST (RFC 9591), Equi-X, and DKG.',
  },
  {
    rel: 'specification/sentinel-workers-and-routing.md',
    route: '/docs/specification/sentinel-workers-and-routing',
    title: 'Layer 1: Sentinel Workers, Erasure-Coded DA & Home-Pillar Routing (§5)',
    summary:
      'WorkerBatchProto, BatchCertificateProto, Reed-Solomon (k, N) DA invariants, and Home-Pillar rendezvous anti-duplication routing.',
  },
  {
    rel: 'specification/uncertified-meta-dag.md',
    route: '/docs/specification/uncertified-meta-dag',
    title: 'Layer 2: Uncertified Meta-DAG, 2Δ FastPath & 3Δ/5Δ Hybrid Commit (§6)',
    summary:
      'DagVertexProto rules, clockless round progression, 2Δ Block-Lattice FastPath safety theorems, and 3Δ Mysticeti-C + 5Δ Mahi-Mahi coin rules.',
  },
  {
    rel: 'specification/virtual-momentum-projection.md',
    route: '/docs/specification/virtual-momentum-projection',
    title: 'Layer 3: Virtual Momentum Projection, Kahn Topo-Sort & Wire Schemas (§7)',
    summary:
      'Algorithm 1 deterministic SubDAG projection, Kahn causal topological sort, inline ContractReceive, Momentum v3/v4, and AccountBlock v2 Equi-X.',
  },
  {
    rel: 'bitcoin-l2/zeno-domain-settlement.md',
    route: '/docs/bitcoin-l2/zeno-domain-settlement',
    title: 'Project Zeno Domain Settlement Layer & L1/L2 SMT Alignment',
    summary:
      'Off-chain domain execution, L1 Settlement contract, Groth16/Plonk validity proofs, and full-depth-256 SHA3-256 Sparse Merkle Tree.',
  },
  {
    rel: 'bitcoin-l2/trust-minimized-btc-bridge.md',
    route: '/docs/bitcoin-l2/trust-minimized-btc-bridge',
    title: 'Bitcoin SPV (L1_RELAYED), FROST + BitVM2 Custody & Babylon Checkpoints',
    summary:
      'Permissionless BTC SPV peg-ins, Dual-Tier FROST Taproot + BitVM2 (1-of-N honest) peg-outs, and Bitcoin PoW checkpoint timestamping.',
  },
  {
    rel: 'implementation/go-zenon-v1-blueprint.md',
    route: '/docs/implementation/go-zenon-v1-blueprint',
    title: '0x3639/go-zenon-v1 Implementation Blueprint',
    summary:
      'Exact mapping onto go-zenon-v1 L0–L9 package DAG, ConsensusSwitcher seam, OWNERSHIP.tsv lock ranks, pure-Go crypto, and 256-striped AccountPool.',
  },
  {
    rel: 'implementation/formal-verification-and-fuzzing.md',
    route: '/docs/implementation/formal-verification-and-fuzzing',
    title: 'Bend + Lean Formal Proofs, Fuzzing & Hostile-Review Threat Matrix',
    summary:
      'Bend 2.0.40 + Lean 4.34.0 Suites 12–14, coverage-guided fuzzers, mixed-validator cluster phases 11–14, and 8 adversarial threat defenses.',
  },
  {
    rel: 'roadmap/staged-spork-roadmap.md',
    route: '/docs/roadmap/staged-spork-roadmap',
    title: '4-Stage Decoupled Spork Rollout & Sovereign Pi 5 Hardware Envelope (v5)',
    summary:
      'Zero-halt 4-stage spork rollout independent of Zeno-L2, Raspberry Pi 5 sovereign validator envelope, and parallel ecosystem tracks.',
  },
  {
    rel: 'roadmap/hostile-review-v4-disposition.md',
    route: '/docs/roadmap/hostile-review-v4-disposition',
    title: 'Hostile Review Disposition Ledger (ZDC-FRONTIER-MM4-HR-001 & ZDC-MM-ER-01: All 31 IDs)',
    summary:
      'Point-by-point v5 mathematical repairs, scoping dispositions, and G1–G8 qualification gates for C01–C12, H01–H17, M01–M02, and HR-01–HR-12.',
  },
  {
    rel: 'roadmap/llm-hostile-review-guide.md',
    route: '/docs/roadmap/llm-hostile-review-guide',
    title: 'LLM-Friendly Context & v5 Re-Audit Protocol',
    summary:
      'Instructions and copy-paste prompts for Round-2 adversarial LLM consensus audits and go-zenon-v1 work-package planning.',
  },
  {
    rel: 'references.md',
    route: '/docs/references',
    title: 'Master Sourced Bibliography & Attribution (v5)',
    summary:
      'Complete academic citations, Frontier corpus (RFC-00–05, Vol. I–III, ZDC-MM-ER-01, Impulse-Z), Bluestreak, Starfish, Steelhead, Zeno-L2, and go-zenon-v1.',
  },
];

function stripFrontmatterAndAdmonitions(raw) {
  // Strip YAML frontmatter
  let text = raw.replace(/^---\n[\s\S]*?\n---\n+/, '');
  // Convert Docusaurus :::type Title ... ::: admonitions into clean GFM blockquotes for LLMs
  text = text.replace(
    /^:::(info|tip|warning|danger|note)(?:[ \t]+([^\n]+))?\n([\s\S]*?)^:::\s*$/gm,
    (_m, kind, title, body) => {
      const label = title ? `${kind.toUpperCase()}: ${title}` : kind.toUpperCase();
      const quoted = body
        .trim()
        .split('\n')
        .map((l) => `> ${l}`)
        .join('\n');
      return `> **[${label}]**\n${quoted}\n`;
    },
  );
  // Expand root-relative /img/ and /docs/ links to full Pages URLs for standalone LLM consumption
  text = text.replace(/\]\(\/(img|docs)\//g, `](${PAGES_BASE}/$1/`);
  return text.trim();
}

const llmsIndexLines = [
  '# Momentum-Mahi v5: Asynchronous Meta-DAG Consensus, Unbounded Edge TPS & Bitcoin L2 Specification (ZNN-SPEC-CONSENSUS-v5)',
  '',
  '> Reconciled v5 community specification, research synthesis, 31-finding Hostile Review disposition ledger (`ZDC-FRONTIER-MM4-HR-001` + `ZDC-MM-ER-01`), and `0x3639/go-zenon-v1` blueprint for upgrading Zenon Network of Momentum to mandatory asynchronous uncertified Meta-DAG consensus (`Steelhead` Profile B / `Mahi-Mahi` Profile C-AS, 50B ordered parent bitmaps) with unbounded edge TPS across 5 concentric scaling regimes and Zeno-L2 / ZVM / BitVM2 compatibility.',
  '',
  '## Single-File Complete Context (Recommended for LLMs)',
  '',
  `- [Complete Concatenated Specification (llms-full.txt)](${PAGES_BASE}/llms-full.txt): Single plain-Markdown bundle containing all 17 chapters (~150 KB) with YAML frontmatter stripped and zero JSX clutter.`,
  '- Repository: https://github.com/0x3639/zenon-consensus-upgrade',
  '- Target Implementation Repository: https://github.com/0x3639/go-zenon-v1',
  '',
  '## Chapters (Ordered for Sequential Reading & Hostile Re-Audit)',
  '',
];

const fullParts = [
  '# MOMENTUM-MAHI V5: COMPLETE SPECIFICATION, RECONCILIATION & RESEARCH BUNDLE (ZNN-SPEC-CONSENSUS-v5)',
  '',
  'Repository: https://github.com/0x3639/zenon-consensus-upgrade',
  `Documentation Portal: ${PAGES_BASE}/`,
  'Target Node Codebase: https://github.com/0x3639/go-zenon-v1',
  '',
  'This single-file Markdown bundle contains all 17 chapters of the Momentum-Mahi v5 consensus upgrade,',
  'incorporating Frontier Volumes I–III, Hostile Review ZDC-FRONTIER-MM4-HR-001 (31/31 findings),',
  'Engineering Reconciliation ZDC-MM-ER-01 (Steelhead + Mahi-Mahi + 3-horizon adapter), Bluestreak,',
  'Starfish-Speed, Zeno-L2 / ZVM / BitVM2 alignment, and the 5 concentric regimes to unbounded edge TPS.',
  '',
];

for (let i = 0; i < ORDERED_DOCS.length; i++) {
  const doc = ORDERED_DOCS[i];
  const fullPath = path.join(docsDir, doc.rel);
  const raw = fs.readFileSync(fullPath, 'utf8');
  const cleaned = stripFrontmatterAndAdmonitions(raw);

  llmsIndexLines.push(
    `- [${doc.title}](${PAGES_BASE}${doc.route}) ([Raw Markdown](${RAW_BASE}/${doc.rel})): ${doc.summary}`,
  );

  fullParts.push(
    '================================================================================',
  );
  fullParts.push(
    `CHAPTER ${String(i + 1).padStart(2, '0')} / ${ORDERED_DOCS.length}: ${doc.title}`,
  );
  fullParts.push(`SOURCE: website/docs/${doc.rel}`);
  fullParts.push(
    '================================================================================',
  );
  fullParts.push('');
  fullParts.push(cleaned);
  fullParts.push('');
}

const llmsTxt = llmsIndexLines.join('\n') + '\n';
const llmsFullTxt = fullParts.join('\n') + '\n';

fs.mkdirSync(staticDir, {recursive: true});
fs.writeFileSync(path.join(staticDir, 'llms.txt'), llmsTxt, 'utf8');
fs.writeFileSync(path.join(staticDir, 'llms-full.txt'), llmsFullTxt, 'utf8');
fs.writeFileSync(path.join(repoRoot, 'llms.txt'), llmsTxt, 'utf8');
fs.writeFileSync(path.join(repoRoot, 'llms-full.txt'), llmsFullTxt, 'utf8');

console.log(
  `Generated llms.txt (${llmsTxt.length} bytes) and llms-full.txt (${llmsFullTxt.length} bytes) across ${ORDERED_DOCS.length} chapters.`,
);
