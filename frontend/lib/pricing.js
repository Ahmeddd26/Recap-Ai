export const TIERS = [
  {
    id: 'free',
    name: 'Free',
    price: '$0',
    period: '',
    tagline: 'Try it on your next call.',
    cta: 'Start Free',
    features: [
      '3 meetings / month',
      'Summaries & action items',
      'Search within a meeting',
      '1 team member',
    ],
    highlight: false,
  },
  {
    id: 'pro',
    name: 'Pro',
    price: '$19',
    period: '/mo',
    tagline: 'For consultants and founders on back-to-backs.',
    cta: 'Start Free',
    features: [
      'Unlimited meetings',
      'Semantic search across all meetings',
      'Slack & Notion sync',
      '1 team member',
      'Priority transcription',
    ],
    highlight: true,
  },
  {
    id: 'team',
    name: 'Team',
    price: '$49',
    period: '/mo',
    tagline: 'For teams who share a workspace.',
    cta: 'Start Free',
    features: [
      'Everything in Pro',
      'Unlimited team members',
      'Shared team workspace',
      'Role-based access',
      'Priority processing',
    ],
    highlight: false,
  },
];

export const COMPARISON_ROWS = [
  { label: 'Meetings per month', free: '3', pro: 'Unlimited', team: 'Unlimited' },
  { label: 'Summaries & action items', free: true, pro: true, team: true },
  { label: 'Search within a meeting', free: true, pro: true, team: true },
  { label: 'Semantic search across all meetings', free: false, pro: true, team: true },
  { label: 'Slack sync', free: false, pro: true, team: true },
  { label: 'Notion sync', free: false, pro: true, team: true },
  { label: 'Team members', free: '1', pro: '1', team: 'Unlimited' },
  { label: 'Shared team workspace', free: false, pro: false, team: true },
  { label: 'Priority processing', free: false, pro: true, team: true },
];

export const FAQ = [
  {
    q: 'Can I cancel anytime?',
    a: 'Yes. Cancel from your billing settings whenever you like — you\u2019ll keep access through the end of the period you\u2019ve already paid for, and you won\u2019t be charged again.',
  },
  {
    q: 'What happens to my data if I downgrade?',
    a: 'Nothing gets deleted. Past meetings, summaries, and action items stay exactly where they are — you\u2019ll just be limited to 3 new meetings a month on the Free plan.',
  },
  {
    q: 'Is my meeting data private?',
    a: 'Your recordings and transcripts are encrypted at rest and only accessible to members of your team. We never use your meeting content to train models, and you can request full deletion at any time.',
  },
  {
    q: 'Do you offer annual billing?',
    a: 'Yes — annual billing is available on Pro and Team plans at a discount. You can switch from monthly to annual at any time from billing settings.',
  },
  {
    q: 'What happens if I go over the Free plan limit?',
    a: 'You\u2019ll be prompted to upgrade before your 4th meeting of the month starts processing. Nothing is charged automatically — you stay in control.',
  },
];
