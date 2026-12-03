import type {ReactNode} from 'react';
import Link from '@docusaurus/Link';
import Layout from '@theme/Layout';
import styles from './index.module.css';

interface DocCard {
  index: string;
  title: string;
  desc: string;
  to: string;
  cta: string;
}

const CARDS: DocCard[] = [
  {
    index: '01 · RESEARCH',
    title: 'Whitepaper, Commons & DAG-BFT Evaluation',
    desc: 'Forensics comparing the 2020 Zenon Whitepaper, roadmap.zenon.foo, TminusZ/zenon-developer-commons, Narwhal & Tusk, Mysticeti, and Mahi-Mahi.',
    to: '/docs/research/dag-bft-comparison',
    cta: 'Read research evaluation →',
  },
  {
    index: '02 · META-DAG SPEC',
    title: 'Momentum-Mahi Normative Protocol',
    desc: 'Full RFC-2119 specification: 2Δ woven Block-Lattice FastPath, 3Δ Mysticeti-C + 5Δ Mahi-Mahi coin fallback, BLS12-381 + FROST DKG, and Equi-X.',
    to: '/docs/specification/uncertified-meta-dag',
    cta: 'Inspect protocol spec →',
  },
  {
    index: '03 · PROJECTION',
    title: 'Virtual Momentums & Kahn Topo-Sort',
    desc: 'Algorithm 1 deterministic SubDAG-to-Momentum projection, causal intra-wave Send → Receive ordering, inline ContractReceive, and v3/v4 schemas.',
    to: '/docs/specification/virtual-momentum-projection',
    cta: 'View projection engine →',
  },
  {
    index: '04 · BITCOIN L2',
    title: 'Project Zeno & FROST / BitVM2 Bridge',
    desc: 'Multi-million TPS Domain Settlement Layer, L1_RELAYED Bitcoin SPV, Dual-Tier FROST Taproot + BitVM2 ZK bridge, and Babylon BTC checkpoints.',
    to: '/docs/bitcoin-l2/trust-minimized-btc-bridge',
    cta: 'Explore Bitcoin L2 →',
  },
  {
    index: '05 · GO-ZENON-V1',
    title: 'go-zenon-v1 Implementation Blueprint',
    desc: 'Exact package mapping onto 0x3639/go-zenon-v1: L0–L9 DAG, ConsensusSwitcher, 256-striped AccountPool, Bend + Lean laws, and 3-way fuzzing.',
    to: '/docs/implementation/go-zenon-v1-blueprint',
    cta: 'Open code blueprint →',
  },
  {
    index: '06 · GOVERNANCE',
    title: 'Staged Spork Roadmap & LLM Audit Guide',
    desc: 'Four additive spork phases (Stage 0 → Phase A → Phase B → Phase C), operator hardware budgets, decision gates, and hostile LLM review checklist.',
    to: '/docs/roadmap/staged-spork-roadmap',
    cta: 'Review upgrade roadmap →',
  },
];

export default function Home(): ReactNode {
  return (
    <Layout
      title="Momentum-Mahi · Zenon Consensus Upgrade & Bitcoin L2 Specification"
      description="Community guide, research synthesis, and implementation specification for upgrading Zenon Network of Momentum (go-zenon-v1) to Momentum-Mahi asynchronous uncertified DAG-BFT consensus.">
      <main className={styles.page}>
        {/* Hero Card */}
        <section className={styles.heroCard}>
          <div className={styles.heroTop}>
            <span className="znn-chip znn-chip-ok">
              <span className="znn-dot" />
              COMMUNITY RFC · ZNN-SPEC-CONSENSUS-V4
            </span>
            <span className="znn-chip znn-chip-wait">
              MYSTICETI-FPC + MAHI-MAHI ASYNC DAG
            </span>
            <span className="znn-chip znn-chip-pink">
              TARGET: 0X3639/GO-ZENON-V1
            </span>
          </div>

          <div className={styles.heroMain}>
            <div>
              <h1 className={styles.heroTitle}>
                Unleashing Zenon&apos;s Dual Ledger with{' '}
                <span className={styles.heroAccent}>Momentum-Mahi.</span>
              </h1>
              <p className={styles.heroSub}>
                A complete research evaluation, formal specification, and staged
                spork roadmap for upgrading{' '}
                <strong>Network of Momentum</strong> (<code>go-zenon-v1</code>)
                to an uncertified, clockless asynchronous Meta-DAG—delivering{' '}
                <strong>~200 ms Block-Lattice FastPath</strong>,{' '}
                <strong>zero-reorg BFT finality</strong>, and{' '}
                <strong>multi-million TPS Bitcoin Layer-2 settlement</strong>.
              </p>
              <div className={styles.heroActions}>
                <Link className={styles.btnPrimary} to="/docs/intro">
                  Read the Proposal
                </Link>
                <Link
                  className={styles.btnSecondary}
                  to="/docs/roadmap/staged-spork-roadmap">
                  Upgrade Roadmap
                </Link>
                <Link
                  className={styles.btnSecondary}
                  to="/docs/implementation/go-zenon-v1-blueprint">
                  go-zenon-v1 Blueprint
                </Link>
                <Link
                  className={styles.btnSecondary}
                  href="pathname:///llms-full.txt">
                  LLM Bundle (llms-full.txt) ↗
                </Link>
              </div>
            </div>

            <div className={styles.benchCard}>
              <div className={styles.benchHd}>
                <span>WAN BFT FINALITY LATENCY (LOG SCALE)</span>
                <span>LOWER = FASTER</span>
              </div>
              <div className={styles.benchBody}>
                <div className={styles.barRow}>
                  <div className={styles.barMeta}>
                    <span className={styles.barName}>
                      LegacyDposV1 (30-blk reorg window)
                    </span>
                    <span className={styles.barVal}>10s – 300s</span>
                  </div>
                  <div className={styles.barTrack}>
                    <div
                      className={`${styles.barFill} ${styles.fillErr}`}
                      style={{width: '100%'}}
                    />
                  </div>
                </div>
                <div className={styles.barRow}>
                  <div className={styles.barMeta}>
                    <span className={styles.barName}>
                      Narwhal + Tusk (Certified DAG)
                    </span>
                    <span className={styles.barVal}>~3,000 ms (6–9Δ)</span>
                  </div>
                  <div className={styles.barTrack}>
                    <div
                      className={`${styles.barFill} ${styles.fillWarn}`}
                      style={{width: '68%'}}
                    />
                  </div>
                </div>
                <div className={styles.barRow}>
                  <div className={styles.barMeta}>
                    <span className={styles.barName}>
                      Mahi-Mahi Async Coin Fallback
                    </span>
                    <span className={styles.barVal}>~650 ms (5Δ)</span>
                  </div>
                  <div className={styles.barTrack}>
                    <div
                      className={`${styles.barFill} ${styles.fillQsr}`}
                      style={{width: '40%'}}
                    />
                  </div>
                </div>
                <div className={styles.barRow}>
                  <div className={styles.barMeta}>
                    <span className={styles.barName}>
                      Momentum-Mahi Shared Path
                    </span>
                    <span className={styles.barVal}>~400 ms (3Δ)</span>
                  </div>
                  <div className={styles.barTrack}>
                    <div
                      className={`${styles.barFill} ${styles.fillZnn}`}
                      style={{width: '29%'}}
                    />
                  </div>
                </div>
                <div className={styles.barRow}>
                  <div className={styles.barMeta}>
                    <span className={styles.barName}>
                      Momentum-Mahi Lattice FastPath
                    </span>
                    <span className={styles.barVal}>~200 ms (2Δ)</span>
                  </div>
                  <div className={styles.barTrack}>
                    <div
                      className={`${styles.barFill} ${styles.fillPlasma}`}
                      style={{width: '18%'}}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Quote Callout Box */}
        <figure className={styles.quoteCallout}>
          <div className={styles.quoteMark} aria-hidden="true">
            &ldquo;
          </div>
          <div className={styles.quoteBody}>
            <blockquote className={styles.quoteText}>
              &ldquo;Only the vision and the architecture design will matter.
              The implementation will be done by AI.&rdquo;
            </blockquote>
            <figcaption className={styles.quoteMeta}>
              <span className={styles.quoteAuthor}>&mdash; Mr. Kaine</span>
              <span className={styles.quoteTag}>ARCHITECTURAL THESIS</span>
            </figcaption>
          </div>
        </figure>

        {/* Telemetry Metric Strip */}
        <section
          className={styles.stripCard}
          aria-label="Target protocol metrics">
          <div className={styles.stat}>
            <span className={styles.statLabel}>Lattice FastPath</span>
            <span className={`${styles.statValue} ${styles.statZnn}`}>
              ~200 ms (2Δ)
            </span>
          </div>
          <div className={styles.stat}>
            <span className={styles.statLabel}>Shared BFT Commit</span>
            <span className={`${styles.statValue} ${styles.statQsr}`}>
              ~400 ms (3Δ)
            </span>
          </div>
          <div className={styles.stat}>
            <span className={styles.statLabel}>Async Coin Fallback</span>
            <span className={styles.statValue}>~650 ms (5Δ)</span>
          </div>
          <div className={styles.stat}>
            <span className={styles.statLabel}>Raw L1 Lattice TPS</span>
            <span className={`${styles.statValue} ${styles.statZnn}`}>
              250k – 400k
            </span>
          </div>
          <div className={styles.stat}>
            <span className={styles.statLabel}>Rollup / DAS L2 TPS</span>
            <span className={`${styles.statValue} ${styles.statQsr}`}>
              10M – 400M+
            </span>
          </div>
          <div className={styles.stat}>
            <span className={styles.statLabel}>Max Reorg Depth</span>
            <span className={`${styles.statValue} ${styles.statPink}`}>
              0 Blocks
            </span>
          </div>
        </section>

        {/* Documentation Navigation Cards */}
        <section className={styles.grid}>
          {CARDS.map((card) => (
            <Link key={card.to} className={styles.card} to={card.to}>
              <div className={styles.cardHd}>
                <span>{card.title}</span>
                <span className={styles.cardTag}>{card.index}</span>
              </div>
              <div className={styles.cardBd}>
                <p className={styles.cardDesc}>{card.desc}</p>
                <span className={styles.cardLink}>{card.cta}</span>
              </div>
            </Link>
          ))}
        </section>

        {/* 5 Physical Scaling Regimes Matrix Card */}
        <section className={styles.matrixCard}>
          <div className={styles.cardHd}>
            <span>
              What Actually Bounds Theoretical Throughput? (5 Physical Scaling
              Regimes)
            </span>
            <span className={styles.cardTag}>FIRST-PRINCIPLES CAPACITY</span>
          </div>
          <div className={styles.tableScroll}>
            <table className={styles.matrixTable}>
              <thead>
                <tr>
                  <th>Scaling Regime</th>
                  <th>Active Physical Bottleneck</th>
                  <th>First-Principles Equation</th>
                  <th>Theoretical Ceiling</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>0. Raw L1 Block-Lattice</td>
                  <td>
                    Pillar/Sentinel verify + 256-striped{' '}
                    <code>AccountPool</code> Pebble IOPS
                  </td>
                  <td className={styles.mono}>
                    ~250 B/tx across 32-core striped AccountPool + 32B Sentinel
                    BatchDigests
                  </td>
                  <td>
                    <span className="znn-chip znn-chip-ok">
                      250,000 – 400,000 TPS
                    </span>
                  </td>
                </tr>
                <tr>
                  <td>1. Unsharded Rollup DA</td>
                  <td>
                    Single-node NIC ingress (<code>1 Gbps = 125 MB/s</code>{' '}
                    mirroring 100% of state-diffs)
                  </td>
                  <td className={styles.mono}>
                    (125 MB/s) ÷ (12 B/tx compressed ZK state-diff) [&lt;0.5% L1
                    load]
                  </td>
                  <td>
                    <span className="znn-chip znn-chip-wait">
                      ~10,400,000 TPS
                    </span>
                  </td>
                </tr>
                <tr>
                  <td>2. Sharded Sentinel DAS</td>
                  <td>
                    Aggregate Sentinel network bandwidth (<code>S</code> shards
                    × <code>B_shard</code>)
                  </td>
                  <td className={styles.mono}>
                    (100 shards × 50 MB/s) ÷ (12 B/tx) [scales linearly O(S)]
                  </td>
                  <td>
                    <span className="znn-chip znn-chip-ok">
                      400,000,000+ TPS
                    </span>
                  </td>
                </tr>
                <tr>
                  <td>3. Recursive ZK Proof Anchor</td>
                  <td>
                    Pillar batch-pairing CPU (<code>Groth16</code> ~0.2 ms
                    amortized/core; Sovereign DA)
                  </td>
                  <td className={styles.mono}>
                    80,000 proofs/s (16 cores) × (10k–100k txs/recursive proof)
                  </td>
                  <td>
                    <span className="znn-chip znn-chip-pink">
                      800M – 8B+ TPS
                    </span>
                  </td>
                </tr>
                <tr>
                  <td>4. Edge PTLCs &amp; Commit Channels</td>
                  <td>
                    Zero L1/DA bytes per off-chain hop (~200 ms FastPath channel
                    open/close)
                  </td>
                  <td className={styles.mono}>
                    O(Active Peer-to-Peer Channel Pairs)
                  </td>
                  <td>
                    <span className="znn-chip znn-chip-ok">Unbounded Edge</span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </Layout>
  );
}
