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
    title: 'Steelhead, Mahi-Mahi, Bluestreak & Starfish',
    desc: 'Why mandatory asynchronous liveness selects Steelhead (Profile B) and Mahi-Mahi (Profile C-AS), alongside Bluestreak sparse DAGs and Frontier RFC-00–05.',
    to: '/docs/research/dag-bft-comparison',
    cta: 'Read DAG-BFT evaluation →',
  },
  {
    index: '02 · META-DAG SPEC',
    title: 'Momentum-Mahi v5 Normative Protocol',
    desc: 'Reconciled ZDC-MM-ER-01 spec: Steelhead LEDGER/CONTROL domains, ordered 50B parent bitmaps, quantized virtual-share BLS coin, and Q1 Sentinel relay.',
    to: '/docs/specification/uncertified-meta-dag',
    cta: 'Inspect v5 protocol spec →',
  },
  {
    index: '03 · PROJECTION',
    title: 'Engine-Neutral Adapter & 1s Momentums',
    desc: '3-horizon crash-safe adapter (HR-01..12), Order-Then-Execute (F1) serial equivalence, Zeno-L2 Momentum v3 StateRoot, and ZVM integer-second safety.',
    to: '/docs/specification/virtual-momentum-projection',
    cta: 'View projection engine →',
  },
  {
    index: '04 · BITCOIN L2 & EDGE',
    title: '5 Scaling Regimes to Unbounded Edge TPS',
    desc: 'Feeless L1 Block-Lattice, Zeno-L2 ZK Rollups, Sentinel 2D AVID + DAS, BitVM2 + Zeno ZK_VALIDITY vaults, and unbounded PTLC / Commit Channel edge TPS.',
    to: '/docs/research/throughput-and-scaling-math',
    cta: 'Explore 5 scaling regimes →',
  },
  {
    index: '05 · GO-ZENON-V1',
    title: 'go-zenon-v1 Blueprint & Pi 5 Envelope',
    desc: 'Exact L0–L9 package mapping onto 0x3639/go-zenon-v1: ZDC-MM-ER-01 adapter seam, 25 Mbps egress shaper, 256-striped AccountPool, and Bend + Lean laws.',
    to: '/docs/implementation/go-zenon-v1-blueprint',
    cta: 'Open code blueprint →',
  },
  {
    index: '06 · ROLLOUT & AUDIT',
    title: '4-Stage Rollout & 31-Finding Audit Ledger',
    desc: 'Zero-halt spork rollout independent of Zeno-L2, plus point-by-point v5 dispositions for all 31 findings in Hostile Review ZDC-FRONTIER-MM4-HR-001.',
    to: '/docs/roadmap/hostile-review-v4-disposition',
    cta: 'Read v4→v5 audit ledger →',
  },
];

export default function Home(): ReactNode {
  return (
    <Layout
      title="Momentum-Mahi v5 · Asynchronous Meta-DAG Consensus & Unbounded Edge Scaling"
      description="Reconciled v5 community specification for upgrading Zenon Network of Momentum (go-zenon-v1) to asynchronous uncertified Meta-DAG consensus (Steelhead / Mahi-Mahi) with unbounded edge TPS and trust-minimized Bitcoin L2 settlement.">
      <main className={styles.page}>
        {/* Hero Card */}
        <section className={styles.heroCard}>
          <div className={styles.heroTop}>
            <span className="znn-chip znn-chip-ok">
              <span className="znn-dot" />
              COMMUNITY RFC · ZNN-SPEC-CONSENSUS-V5
            </span>
            <span className="znn-chip znn-chip-wait">
              MANDATORY ASYNC LIVENESS · STEELHEAD + MAHI-MAHI
            </span>
            <span className="znn-chip znn-chip-pink">
              UNBOUNDED EDGE TPS · ZENO-INDEPENDENT
            </span>
          </div>

          <div className={styles.heroMain}>
            <div>
              <h1 className={styles.heroTitle}>
                Unleashing Zenon&apos;s Dual Ledger with{' '}
                <span className={styles.heroAccent}>Momentum-Mahi v5.</span>
              </h1>
              <p className={styles.heroSub}>
                Reconciled with{' '}
                <strong>Frontier Hostile Review &amp; ZDC-MM-ER-01</strong>:
                upgrading <strong>Network of Momentum</strong> (
                <code>go-zenon-v1</code>) to an{' '}
                <strong>
                  asynchronously live uncertified Meta-DAG (Steelhead /
                  Mahi-Mahi)
                </strong>
                —delivering <strong>~350 ms (3Δ) healthy commits</strong>,{' '}
                <strong>guaranteed 5Δ coin progress under attack</strong>,{' '}
                <strong>0-reorg finality</strong>, and{' '}
                <strong>unbounded TPS at the network edges</strong>.
              </p>
              <div className={styles.heroActions}>
                <Link className={styles.btnPrimary} to="/docs/intro">
                  Read v5 Proposal
                </Link>
                <Link
                  className={styles.btnSecondary}
                  to="/docs/roadmap/staged-spork-roadmap">
                  4-Stage Rollout
                </Link>
                <Link
                  className={styles.btnSecondary}
                  to="/docs/roadmap/hostile-review-v4-disposition">
                  31-Item Audit Ledger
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
                <span>FINALITY &amp; ASYNC RESILIENCE COMPARISON</span>
                <span>MANDATORY ASYNC</span>
              </div>
              <div className={styles.benchBody}>
                <div className={styles.barRow}>
                  <div className={styles.barMeta}>
                    <span className={styles.barName}>
                      LegacyDposV1 (30-blk reorg, sync slots)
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
                      Narwhal + Tusk (Certified Async DAG)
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
                      Mahi-Mahi Pure Async Fallback (Profile C-AS)
                    </span>
                    <span className={styles.barVal}>~650 ms exp. (5Δ)</span>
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
                      Steelhead Healthy Path (Profile B · 50B Bitmap)
                    </span>
                    <span className={styles.barVal}>~350 ms (3Δ)</span>
                  </div>
                  <div className={styles.barTrack}>
                    <div
                      className={`${styles.barFill} ${styles.fillZnn}`}
                      style={{width: '26%'}}
                    />
                  </div>
                </div>
                <div className={styles.barRow}>
                  <div className={styles.barMeta}>
                    <span className={styles.barName}>
                      Edge PTLCs, Lightning &amp; Commit Channels
                    </span>
                    <span className={styles.barVal}>1 RTT · Unbounded TPS</span>
                  </div>
                  <div className={styles.barTrack}>
                    <div
                      className={`${styles.barFill} ${styles.fillPlasma}`}
                      style={{width: '14%'}}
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
            <span className={styles.statLabel}>Healthy DAG Commit</span>
            <span className={`${styles.statValue} ${styles.statZnn}`}>
              ~350 ms (3Δ)
            </span>
          </div>
          <div className={styles.stat}>
            <span className={styles.statLabel}>Async Coin Progress</span>
            <span className={`${styles.statValue} ${styles.statQsr}`}>
              5Δ Guaranteed
            </span>
          </div>
          <div className={styles.stat}>
            <span className={styles.statLabel}>Public Momentum</span>
            <span className={styles.statValue}>1.0 s (0 Reorgs)</span>
          </div>
          <div className={styles.stat}>
            <span className={styles.statLabel}>Pillar Control Wire</span>
            <span className={`${styles.statValue} ${styles.statZnn}`}>
              0.75–3.55 Mbps
            </span>
          </div>
          <div className={styles.stat}>
            <span className={styles.statLabel}>Rollup / DAS DA Cap</span>
            <span className={`${styles.statValue} ${styles.statQsr}`}>
              10M – 400M+
            </span>
          </div>
          <div className={styles.stat}>
            <span className={styles.statLabel}>Edge Channel TPS</span>
            <span className={`${styles.statValue} ${styles.statPink}`}>
              Unbounded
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
              The 5 Concentric Scaling Regimes (Sovereign Core → Unbounded Edge
              TPS)
            </span>
            <span className={styles.cardTag}>FIRST-PRINCIPLES CAPACITY</span>
          </div>
          <div className={styles.tableScroll}>
            <table className={styles.matrixTable}>
              <thead>
                <tr>
                  <th>Scaling Regime</th>
                  <th>Hardware &amp; Active Physical Bound</th>
                  <th>First-Principles Equation</th>
                  <th>Capacity Ceiling</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>0. Feeless L1 Block-Lattice</td>
                  <td>
                    <strong>Pi 5 Sovereign Pillar</strong> (<code>25 Mbps</code>{' '}
                    up, <code>RFC-00</code>) → <code>1 Gbps</code> enterprise
                    ceiling
                  </td>
                  <td className={styles.mono}>
                    250–2,000 complete pay/s (Pi 5) · 250k–400k raw blocks/s (1
                    Gbps server)
                  </td>
                  <td>
                    <span className="znn-chip znn-chip-ok">
                      Sovereign → 400k blk/s
                    </span>
                  </td>
                </tr>
                <tr>
                  <td>1. Unsharded Zeno-L2 Rollup DA</td>
                  <td>
                    Single-node <code>1 Gbps = 125 MB/s</code> state-diff mirror
                    (<code>&lt;0.5%</code> L1 Pillar load)
                  </td>
                  <td className={styles.mono}>
                    (125 MB/s) ÷ (12 B/tx compressed ZK state-diff) [data-plane
                    bound]
                  </td>
                  <td>
                    <span className="znn-chip znn-chip-wait">
                      ~10,400,000 TPS
                    </span>
                  </td>
                </tr>
                <tr>
                  <td>2. Sharded Sentinel VID + DAS</td>
                  <td>
                    Provisioned Sentinels running <code>2D AVID (R6)</code> /{' '}
                    <code>RedStuff (R5)</code> + DAS
                  </td>
                  <td className={styles.mono}>
                    (100 shards × 50 MB/s) ÷ (12 B/tx) [scales linearly O(S)
                    with Sentinels]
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
                    Validium / Sovereign DA + L1 batch-pairing verify (prover
                    cluster bound)
                  </td>
                  <td className={styles.mono}>
                    Batch SNARK verify × (10k–100k txs per recursive proof)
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
                    Zero L1 consensus or DA bytes per off-chain hop (feeless L1
                    open/settle)
                  </td>
                  <td className={styles.mono}>
                    O(Active Peer-to-Peer PTLC, Lightning &amp; Agent Channel
                    Pairs)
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
