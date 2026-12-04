import type {SidebarsConfig} from '@docusaurus/plugin-content-docs';

const sidebars: SidebarsConfig = {
  docsSidebar: [
    {
      type: 'doc',
      id: 'intro',
      label: 'Executive Overview (v5)',
    },
    {
      type: 'category',
      label: 'Research & Evaluation',
      collapsed: false,
      items: [
        'research/whitepaper-vs-mainnet',
        'research/community-and-commons-synthesis',
        'research/dag-bft-comparison',
        'research/throughput-and-scaling-math',
      ],
    },
    {
      type: 'category',
      label: 'Normative Specification (v5)',
      collapsed: false,
      items: [
        'specification/system-model-and-crypto',
        'specification/sentinel-workers-and-routing',
        'specification/uncertified-meta-dag',
        'specification/virtual-momentum-projection',
      ],
    },
    {
      type: 'category',
      label: 'Bitcoin L2 & Zeno Alignment',
      collapsed: false,
      items: [
        'bitcoin-l2/zeno-domain-settlement',
        'bitcoin-l2/trust-minimized-btc-bridge',
      ],
    },
    {
      type: 'category',
      label: 'go-zenon-v1 Implementation',
      collapsed: false,
      items: [
        'implementation/go-zenon-v1-blueprint',
        'implementation/formal-verification-and-fuzzing',
      ],
    },
    {
      type: 'category',
      label: 'Rollout, Audit & Governance',
      collapsed: false,
      items: [
        'roadmap/staged-spork-roadmap',
        'roadmap/hostile-review-v4-disposition',
        'roadmap/llm-hostile-review-guide',
      ],
    },
    {
      type: 'doc',
      id: 'references',
      label: 'Sourced Bibliography',
    },
  ],
};

export default sidebars;
