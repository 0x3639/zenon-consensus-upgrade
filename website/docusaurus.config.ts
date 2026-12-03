import {themes as prismThemes} from 'prism-react-renderer';
import type {Config} from '@docusaurus/types';
import type * as Preset from '@docusaurus/preset-classic';

const config: Config = {
  title: 'Momentum-Mahi',
  tagline:
    'Asynchronous Dual-Path Uncertified Meta-DAG Consensus & Multi-Million TPS Bitcoin Layer-2 Specification for Zenon Network of Momentum (go-zenon-v1).',
  favicon: 'img/favicon.svg',

  url: 'https://0x3639.github.io',
  baseUrl: '/zenon-consensus-upgrade/',

  organizationName: '0x3639',
  projectName: 'zenon-consensus-upgrade',

  onBrokenLinks: 'throw',
  onBrokenAnchors: 'warn',

  markdown: {
    mermaid: true,
    hooks: {
      onBrokenMarkdownLinks: 'throw',
    },
  },

  i18n: {
    defaultLocale: 'en',
    locales: ['en'],
  },

  stylesheets: [
    {
      href: 'https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600;700&family=Space+Grotesk:wght@400;500;600;700&display=swap',
      type: 'text/css',
    },
  ],

  themes: ['@docusaurus/theme-mermaid'],

  presets: [
    [
      'classic',
      {
        docs: {
          sidebarPath: './sidebars.ts',
          editUrl:
            'https://github.com/0x3639/zenon-consensus-upgrade/tree/main/website/',
          showLastUpdateAuthor: false,
          showLastUpdateTime: false,
        },
        blog: false,
        theme: {
          customCss: './src/css/custom.css',
        },
      } satisfies Preset.Options,
    ],
  ],

  themeConfig: {
    colorMode: {
      defaultMode: 'dark',
      disableSwitch: false,
      respectPrefersColorScheme: true,
    },
    navbar: {
      title: 'Momentum-Mahi',
      logo: {
        alt: 'Zenon Consensus Upgrade mark',
        src: 'img/logo.svg',
        width: 28,
        height: 28,
      },
      items: [
        {
          type: 'docSidebar',
          sidebarId: 'docsSidebar',
          position: 'left',
          label: 'Guide',
        },
        {
          to: '/docs/research/dag-bft-comparison',
          label: 'Research',
          position: 'left',
        },
        {
          to: '/docs/specification/uncertified-meta-dag',
          label: 'Protocol Spec',
          position: 'left',
        },
        {
          to: '/docs/bitcoin-l2/trust-minimized-btc-bridge',
          label: 'Bitcoin L2',
          position: 'left',
        },
        {
          to: '/docs/implementation/go-zenon-v1-blueprint',
          label: 'go-zenon-v1',
          position: 'left',
        },
        {
          to: '/docs/roadmap/staged-spork-roadmap',
          label: 'Roadmap',
          position: 'left',
        },
        {
          to: '/docs/references',
          label: 'Sources',
          position: 'left',
        },
        {
          href: 'pathname:///llms-full.txt',
          label: 'llms-full.txt',
          position: 'right',
        },
        {
          href: 'https://github.com/0x3639/zenon-consensus-upgrade',
          label: 'GitHub',
          position: 'right',
        },
      ],
    },
    footer: {
      style: 'dark',
      links: [
        {
          title: 'Research & Specification',
          items: [
            {label: 'Executive Overview', to: '/docs/intro'},
            {
              label: '2020 Whitepaper vs Mainnet',
              to: '/docs/research/whitepaper-vs-mainnet',
            },
            {
              label: 'Mysticeti vs Mahi-Mahi Evaluation',
              to: '/docs/research/dag-bft-comparison',
            },
            {
              label: 'Uncertified Meta-DAG Spec',
              to: '/docs/specification/uncertified-meta-dag',
            },
            {
              label: 'Virtual Momentum Projection',
              to: '/docs/specification/virtual-momentum-projection',
            },
          ],
        },
        {
          title: 'Bitcoin L2 & Implementation',
          items: [
            {
              label: '5 Physical Scaling Regimes',
              to: '/docs/research/throughput-and-scaling-math',
            },
            {
              label: 'Project Zeno Domain Settlement',
              to: '/docs/bitcoin-l2/zeno-domain-settlement',
            },
            {
              label: 'FROST + BitVM2 BTC Bridge',
              to: '/docs/bitcoin-l2/trust-minimized-btc-bridge',
            },
            {
              label: 'go-zenon-v1 Blueprint',
              to: '/docs/implementation/go-zenon-v1-blueprint',
            },
            {
              label: 'Bend + Lean Formal Proofs',
              to: '/docs/implementation/formal-verification-and-fuzzing',
            },
          ],
        },
        {
          title: 'Ecosystem & Sources',
          items: [
            {
              label: 'Staged Spork Roadmap',
              to: '/docs/roadmap/staged-spork-roadmap',
            },
            {
              label: 'Hostile LLM Review Protocol',
              to: '/docs/roadmap/llm-hostile-review-guide',
            },
            {
              label: '0x3639/go-zenon-v1',
              href: 'https://github.com/0x3639/go-zenon-v1',
            },
            {
              label: 'TminusZ/zenon-developer-commons',
              href: 'https://github.com/TminusZ/zenon-developer-commons',
            },
            {
              label: 'roadmap.zenon.foo',
              href: 'https://roadmap.zenon.foo/',
            },
          ],
        },
      ],
      copyright: `Momentum-Mahi Consensus Upgrade Specification · Community Draft for Network of Momentum (go-zenon-v1)`,
    },
    prism: {
      theme: prismThemes.github,
      darkTheme: prismThemes.vsDark,
      additionalLanguages: ['go', 'bash', 'json', 'yaml', 'protobuf'],
    },
    mermaid: {
      theme: {light: 'neutral', dark: 'dark'},
    },
    tableOfContents: {
      minHeadingLevel: 2,
      maxHeadingLevel: 4,
    },
  } satisfies Preset.ThemeConfig,
};

export default config;
