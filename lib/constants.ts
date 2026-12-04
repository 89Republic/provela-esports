import type { CommunityPulseContent, CommunityStat, Division, FeaturedMatch, ManagementMember, NewsArticle, SocialLink, Sponsor, Streamer, Tournament } from './types';

export const BRAND_SOCIALS: SocialLink[] = [
  { platform: 'x', url: 'https://x.com/provelaesports' },
  { platform: 'instagram', url: 'https://instagram.com/provelaesports' },
  { platform: 'facebook', url: 'https://facebook.com/provelaesports' },
  { platform: 'youtube', url: 'https://youtube.com/@provelaesports' },
];

export const BRAND_LOGO = '/images/LOGOS-03.png';
const CODM_IMAGE = '/images/codm.jpg';
const EAFC_IMAGE = '/images/eafc .jpg';
const EAFC_CLUBS_IMAGE = '/images/eafc-cover.jpeg';
const STREAMERS_IMAGE = '/images/streaming.jpg';
// 4:5 stream-card art: EA FC without the PS5 band and rating badge; CODM anchored to its title.
const EAFC_POSTER = '/images/eafc-poster.jpg';
const CODM_POSTER = '/images/codm-poster.jpg';
const TOURNAMENT_IMAGE = '/images/tournament.jpg';

export const DIVISIONS: Division[] = [
  {
    id: 'ea-fc-comp-squad',
    name: 'EA FC Comp Squad',
    game: 'EA SPORTS FC',
    tagline: 'Top-level one-vs-one competition in every major bracket.',
    description:
      'EA FC Comp Squad is Provela\'s flagship competitive roster focused on elite ladder play, cash cups, and invitational circuits.',
    icon: 'FC',
    teams: 1,
    players: 6,
    featured: true,
    roster: [
      {
        id: 'fc-1',
        tag: 'PVL Raze',
        name: 'Tariq Sadiq',
        role: 'Captain',
        location: 'UK',
        avatar: BRAND_LOGO,
        socialLinks: [
          { platform: 'x', url: 'https://x.com' },
          { platform: 'instagram', url: 'https://instagram.com' },
        ],
      },
      {
        id: 'fc-2',
        tag: 'PVL Kairo',
        name: 'Adam Farouk',
        role: 'Attacking Specialist',
        location: 'Morocco',
        avatar: BRAND_LOGO,
        socialLinks: [{ platform: 'x', url: 'https://x.com' }],
      },
      {
        id: 'fc-3',
        tag: 'PVL Vortex',
        name: 'Nathan Cole',
        role: 'Defensive Specialist',
        location: 'USA',
        avatar: BRAND_LOGO,
        socialLinks: [{ platform: 'instagram', url: 'https://instagram.com' }],
      },
    ],
    achievements: [
      { title: 'Regional Cup Winners', event: 'MENA FC Circuit', year: '2025' },
      { title: 'Top 4 Finish', event: 'Global FC Invitational', year: '2025' },
    ],
    media: [
      {
        id: 'ea-fc-media-1',
        type: 'image',
        title: 'Comp Squad Bootcamp',
        url: EAFC_IMAGE,
      },
      {
        id: 'ea-fc-media-2',
        type: 'clip',
        title: 'Grand Final Highlights',
        url: 'https://youtube.com',
      },
    ],
    schedule: [
      {
        id: 'ea-fc-sch-1',
        opponent: 'North Core FC',
        competition: 'FC Elite League',
        date: '2026-06-17T18:00:00.000Z',
        status: 'upcoming',
      },
      {
        id: 'ea-fc-sch-2',
        opponent: 'Pulse XI',
        competition: 'Rivals Invitational',
        date: '2026-05-02T20:00:00.000Z',
        status: 'completed',
      },
    ],
  },
  {
    id: 'provela-sp3',
    name: 'Provela Sp3',
    game: 'EA FC Clubs',
    tagline: 'High tempo clubs football with disciplined team shape.',
    description:
      'Provela Sp3 runs as a tactical eleven-player clubs project built around coordinated transitions, press control, and in-game communication.',
    icon: 'SP3',
    teams: 1,
    players: 16,
    roster: [
      {
        id: 'sp3-1',
        tag: 'PVL Asher',
        name: 'Isaac Rivera',
        role: 'Coach',
        location: 'Spain',
        avatar: BRAND_LOGO,
        socialLinks: [{ platform: 'x', url: 'https://x.com' }],
      },
      {
        id: 'sp3-2',
        tag: 'PVL Nova',
        name: 'Karim Benali',
        role: 'CAM',
        location: 'France',
        avatar: BRAND_LOGO,
        socialLinks: [{ platform: 'instagram', url: 'https://instagram.com' }],
      },
      {
        id: 'sp3-3',
        tag: 'PVL Brick',
        name: 'Jack Muir',
        role: 'CB',
        location: 'Scotland',
        avatar: BRAND_LOGO,
        socialLinks: [{ platform: 'x', url: 'https://x.com' }],
      },
    ],
    achievements: [
      { title: 'League Champions', event: 'Clubs Premier Weekend', year: '2025' },
      { title: 'Best Defensive Record', event: 'National Clubs Cup', year: '2025' },
    ],
    media: [
      {
        id: 'sp3-media-1',
        type: 'image',
        title: 'Tactical Session',
        url: EAFC_CLUBS_IMAGE,
      },
      {
        id: 'sp3-media-2',
        type: 'clip',
        title: 'Counter Attack Sequence',
        url: 'https://youtube.com',
      },
    ],
    schedule: [
      {
        id: 'sp3-sch-1',
        opponent: 'Dynasty Clubs',
        competition: 'Pro Clubs League',
        date: '2026-06-22T19:30:00.000Z',
        status: 'upcoming',
      },
      {
        id: 'sp3-sch-2',
        opponent: 'Rapid Eleven',
        competition: 'Clubs Cup',
        date: '2026-04-12T19:30:00.000Z',
        status: 'completed',
      },
    ],
  },
  {
    id: 'provela-shokunin',
    name: 'Provela Shokunin',
    game: 'Call of Duty Mobile',
    tagline: 'Mobile dominance through disciplined gunplay and map control.',
    description:
      'Provela Shokunin focuses on CODM majors with data-driven scrim prep and role-specific training for objective maps and search rotations.',
    icon: 'CODM',
    teams: 1,
    players: 8,
    featured: true,
    roster: [
      {
        id: 'shokunin-1',
        tag: 'PVL Onyx',
        name: 'Liam Ortega',
        role: 'IGL',
        location: 'Mexico',
        avatar: BRAND_LOGO,
        socialLinks: [{ platform: 'x', url: 'https://x.com' }],
      },
      {
        id: 'shokunin-2',
        tag: 'PVL Sumi',
        name: 'Ari Tan',
        role: 'Entry',
        location: 'Singapore',
        avatar: BRAND_LOGO,
        socialLinks: [{ platform: 'instagram', url: 'https://instagram.com' }],
      },
      {
        id: 'shokunin-3',
        tag: 'PVL Mako',
        name: 'Noah Chan',
        role: 'Anchor',
        location: 'Malaysia',
        avatar: BRAND_LOGO,
        socialLinks: [
          { platform: 'x', url: 'https://x.com' },
          { platform: 'youtube', url: 'https://youtube.com' },
        ],
      },
      {
        id: 'shokunin-4',
        tag: 'PVL Riku',
        name: 'Diego Santos',
        role: 'Support',
        location: 'Philippines',
        avatar: BRAND_LOGO,
        socialLinks: [
          { platform: 'twitch', url: 'https://twitch.tv' },
          { platform: 'discord', url: 'https://discord.com' },
        ],
      },
      {
        id: 'shokunin-5',
        tag: 'PVL Nova',
        name: 'Maya Singh',
        role: 'Slayer',
        location: 'India',
        avatar: BRAND_LOGO,
        socialLinks: [
          { platform: 'instagram', url: 'https://instagram.com' },
          { platform: 'tiktok', url: 'https://tiktok.com' },
        ],
      },
      {
        id: 'shokunin-6',
        tag: 'PVL Kite',
        name: 'Kenji Watanabe',
        role: 'Flex',
        location: 'Japan',
        avatar: BRAND_LOGO,
        socialLinks: [{ platform: 'x', url: 'https://x.com' }],
      },
      {
        id: 'shokunin-7',
        tag: 'PVL Hex',
        name: 'Omar Hassan',
        role: 'Sniper',
        location: 'UAE',
        avatar: BRAND_LOGO,
        socialLinks: [
          { platform: 'youtube', url: 'https://youtube.com' },
          { platform: 'instagram', url: 'https://instagram.com' },
        ],
      },
      {
        id: 'shokunin-8',
        tag: 'PVL Flux',
        name: 'Elena Petrova',
        role: 'Substitute',
        location: 'Poland',
        avatar: BRAND_LOGO,
        socialLinks: [{ platform: 'twitch', url: 'https://twitch.tv' }],
      },
    ],
    achievements: [
      { title: 'Grand Finals Qualification', event: 'CODM Challenger Series', year: '2025' },
      { title: 'Top 2 Finish', event: 'Mobile Masters', year: '2026' },
    ],
    media: [
      {
        id: 'shokunin-media-1',
        type: 'image',
        title: 'Matchday Stage Photo',
        url: CODM_IMAGE,
      },
      {
        id: 'shokunin-media-2',
        type: 'clip',
        title: 'Search and Destroy Ace',
        url: 'https://youtube.com',
      },
    ],
    schedule: [
      {
        id: 'shokunin-sch-1',
        opponent: 'Nightline Mobile',
        competition: 'CODM Regional Split 2',
        date: '2026-06-05T17:00:00.000Z',
        status: 'upcoming',
      },
      {
        id: 'shokunin-sch-2',
        opponent: 'Core Unity',
        competition: 'Mobile Masters',
        date: '2026-03-28T17:00:00.000Z',
        status: 'completed',
      },
    ],
  },
  {
    id: 'provela-e',
    name: 'Provela-e',
    game: 'eFootball',
    tagline: 'Technical eFootball play with fast transition decision making.',
    description:
      'Provela-e is a specialist eFootball lineup that blends possession structures with aggressive transition play in online and LAN formats.',
    icon: 'E',
    teams: 1,
    players: 5,
    roster: [
      {
        id: 'e-1',
        tag: 'PVL Prime',
        name: 'Yusuf Haleem',
        role: 'Lead Player',
        location: 'UAE',
        avatar: BRAND_LOGO,
        socialLinks: [{ platform: 'x', url: 'https://x.com' }],
      },
      {
        id: 'e-2',
        tag: 'PVL Link',
        name: 'Riko Tanaka',
        role: 'Midfield Control',
        location: 'Japan',
        avatar: BRAND_LOGO,
        socialLinks: [{ platform: 'instagram', url: 'https://instagram.com' }],
      },
      {
        id: 'e-3',
        tag: 'PVL Frost',
        name: 'Samir Nasser',
        role: 'Set Piece Analyst',
        location: 'Egypt',
        avatar: BRAND_LOGO,
        socialLinks: [{ platform: 'x', url: 'https://x.com' }],
      },
    ],
    achievements: [
      { title: 'Open Cup Winners', event: 'MENA eFootball Open', year: '2025' },
      { title: 'Top 8', event: 'International eFootball Series', year: '2026' },
    ],
    media: [
      {
        id: 'e-media-1',
        type: 'image',
        title: 'Team Strategy Brief',
        url: '/images/e-football.jpeg',
      },
      {
        id: 'e-media-2',
        type: 'clip',
        title: 'Top 10 Goals Montage',
        url: 'https://youtube.com',
      },
    ],
    schedule: [
      {
        id: 'e-sch-1',
        opponent: 'Volt eClub',
        competition: 'eFootball Elite Bracket',
        date: '2026-06-09T16:00:00.000Z',
        status: 'upcoming',
      },
      {
        id: 'e-sch-2',
        opponent: 'Orbit Pros',
        competition: 'Spring Elite Open',
        date: '2026-04-19T16:00:00.000Z',
        status: 'completed',
      },
    ],
  },
  {
    id: 'fcx',
    name: 'FCX',
    game: 'Tournament Division',
    tagline: 'Structured event operations for active, upcoming, and past events.',
    description:
      'FCX is Provela\'s tournament engine, organizing branded competitions with transparent formats, published schedules, and detailed standings.',
    icon: 'FCX',
    teams: 12,
    players: 96,
    featured: true,
    roster: [
      {
        id: 'fcx-ops-1',
        tag: 'FCX Mira',
        name: 'Mira Kazim',
        role: 'Tournament Director',
        location: 'UK',
        avatar: BRAND_LOGO,
        socialLinks: [{ platform: 'x', url: 'https://x.com' }],
      },
      {
        id: 'fcx-ops-2',
        tag: 'FCX Sol',
        name: 'Harun Malik',
        role: 'Bracket Operations',
        location: 'Germany',
        avatar: BRAND_LOGO,
        socialLinks: [{ platform: 'instagram', url: 'https://instagram.com' }],
      },
      {
        id: 'fcx-ops-3',
        tag: 'FCX Rune',
        name: 'Elena Petrova',
        role: 'Broadcast Producer',
        location: 'Poland',
        avatar: BRAND_LOGO,
        socialLinks: [{ platform: 'youtube', url: 'https://youtube.com' }],
      },
    ],
    achievements: [
      { title: '10+ Events Delivered', event: 'FCX Season 1', year: '2025' },
      { title: 'Average 75K Viewers', event: 'FCX Showcase Finals', year: '2026' },
    ],
    media: [
      {
        id: 'fcx-media-1',
        type: 'image',
        title: 'FCX Main Stage',
        url: TOURNAMENT_IMAGE,
      },
      {
        id: 'fcx-media-2',
        type: 'clip',
        title: 'Behind The Broadcast',
        url: 'https://youtube.com',
      },
    ],
    schedule: [
      {
        id: 'fcx-sch-1',
        opponent: 'N/A',
        competition: 'FCX Summer Cup',
        date: '2026-07-03T18:00:00.000Z',
        status: 'upcoming',
      },
      {
        id: 'fcx-sch-2',
        opponent: 'N/A',
        competition: 'FCX Spring Open',
        date: '2026-03-03T18:00:00.000Z',
        status: 'completed',
      },
    ],
  },
  {
    id: 'streamers',
    name: 'Streamers',
    game: 'Content Division',
    tagline: 'Live creators driving entertainment and community moments daily.',
    description:
      'The Provela Streamers division is where competitive entertainment meets personality, with daily broadcasts across EA FC, CODM, and variety content.',
    icon: 'LIVE',
    teams: 1,
    players: 9,
    roster: [
      {
        id: 'streamers-1',
        tag: 'PVL Lens',
        name: 'Nadia Rehan',
        role: 'Creator Lead',
        location: 'Saudi Arabia',
        avatar: BRAND_LOGO,
        socialLinks: [{ platform: 'youtube', url: 'https://youtube.com' }],
      },
      {
        id: 'streamers-2',
        tag: 'PVL Flip',
        name: 'Sami Ward',
        role: 'Host',
        location: 'UK',
        avatar: BRAND_LOGO,
        socialLinks: [{ platform: 'x', url: 'https://x.com' }],
      },
      {
        id: 'streamers-3',
        tag: 'PVL Riko',
        name: 'Yara Abbas',
        role: 'Community Creator',
        location: 'Jordan',
        avatar: BRAND_LOGO,
        socialLinks: [{ platform: 'instagram', url: 'https://instagram.com' }],
      },
    ],
    achievements: [
      { title: '1M Monthly Views', event: 'Provela Network', year: '2026' },
      { title: 'Community Choice Award', event: 'Creator Fest', year: '2025' },
    ],
    media: [
      {
        id: 'streamers-media-1',
        type: 'image',
        title: 'Live Watch Party',
        url: STREAMERS_IMAGE,
      },
      {
        id: 'streamers-media-2',
        type: 'clip',
        title: 'Best Stream Moments',
        url: 'https://youtube.com',
      },
    ],
    schedule: [
      {
        id: 'streamers-sch-1',
        opponent: 'N/A',
        competition: 'FCX Watchalong',
        date: '2026-05-30T21:00:00.000Z',
        status: 'upcoming',
      },
      {
        id: 'streamers-sch-2',
        opponent: 'N/A',
        competition: 'Creator Clash Night',
        date: '2026-04-26T21:00:00.000Z',
        status: 'completed',
      },
    ],
  },
];

export const TOURNAMENTS: Tournament[] = [
  {
    id: 'fcx-pro-series-s2',
    name: 'FCX Pro Series S2',
    game: 'EA SPORTS FC',
    division: 'FCX',
    status: 'active',
    overview:
      'FCX Pro Series S2 is a multi-week competition featuring top-tier FC lineups across group and playoff stages.',
    format: '8 teams, double round-robin groups, top 4 to single elimination playoffs.',
    startDate: '2026-05-01T18:00:00.000Z',
    endDate: '2026-06-15T22:00:00.000Z',
    prizePool: 'GH₵5,000',
    registrationOpen: false,
    image: TOURNAMENT_IMAGE,
    participants: [
      { id: 'p1', name: 'Provela EA FC', type: 'team', record: '6-1' },
      { id: 'p2', name: 'North Core', type: 'team', record: '5-2' },
      { id: 'p3', name: 'Rapid XI', type: 'team', record: '4-3' },
      { id: 'p4', name: 'Volt Prime', type: 'team', record: '4-3' },
    ],
    standings: [
      { rank: 1, name: 'Provela EA FC', played: 7, points: 18 },
      { rank: 2, name: 'North Core', played: 7, points: 15 },
      { rank: 3, name: 'Rapid XI', played: 7, points: 12 },
      { rank: 4, name: 'Volt Prime', played: 7, points: 12 },
    ],
    schedule: [
      { id: 's1', label: 'Semi Final 1', stage: 'Playoffs', date: '2026-06-10T20:00:00.000Z' },
      { id: 's2', label: 'Semi Final 2', stage: 'Playoffs', date: '2026-06-11T20:00:00.000Z' },
      { id: 's3', label: 'Grand Final', stage: 'Playoffs', date: '2026-06-15T21:00:00.000Z' },
    ],
    results: ['Matchday 7: Provela EA FC 4-1 Volt Prime', 'Matchday 7: North Core 2-2 Rapid XI'],
  },
  {
    id: 'fcx-open-cup-july',
    name: 'FCX Open Cup July',
    game: 'Cross-title Community Cup',
    division: 'FCX',
    status: 'upcoming',
    overview:
      'A community-first FCX event with open registration for rising players and teams looking for exposure.',
    format: '32 entrants, seeded single elimination bracket with best-of-three rounds.',
    startDate: '2026-07-08T19:00:00.000Z',
    endDate: '2026-07-19T22:00:00.000Z',
    prizePool: 'GH₵1,000',
    registrationOpen: true,
    capacity: 32,
    image: '/images/tournament2.jpg',
    participants: [],
    standings: [],
    schedule: [
      { id: 'u-s1', label: 'Registration Closes', stage: 'Pre-event', date: '2026-07-05T23:59:00.000Z' },
      { id: 'u-s2', label: 'Round of 32', stage: 'Bracket', date: '2026-07-08T19:00:00.000Z' },
      { id: 'u-s3', label: 'Final', stage: 'Bracket', date: '2026-07-19T21:00:00.000Z' },
    ],
    results: [],
  },
  {
    id: 'fcx-spring-invitational',
    name: 'FCX Spring Invitational',
    game: 'EA SPORTS FC',
    division: 'FCX',
    status: 'past',
    overview:
      'A closed invitational to open the FCX calendar, featuring eight invited teams and a LAN final.',
    format: 'Two groups of four, top two from each group to playoffs.',
    startDate: '2026-03-01T18:00:00.000Z',
    endDate: '2026-03-18T22:00:00.000Z',
    prizePool: 'GH₵5,000',
    registrationOpen: false,
    image: TOURNAMENT_IMAGE,
    participants: [
      { id: 'i1', name: 'Provela EA FC', type: 'team', record: '7-1' },
      { id: 'i2', name: 'Apex Eleven', type: 'team', record: '6-2' },
      { id: 'i3', name: 'North Core', type: 'team', record: '5-3' },
      { id: 'i4', name: 'Orbit United', type: 'team', record: '4-4' },
    ],
    standings: [
      { rank: 1, name: 'Provela EA FC', played: 8, points: 21 },
      { rank: 2, name: 'Apex Eleven', played: 8, points: 18 },
      { rank: 3, name: 'North Core', played: 8, points: 15 },
      { rank: 4, name: 'Orbit United', played: 8, points: 12 },
    ],
    schedule: [
      { id: 'i-s1', label: 'Semi Final 1', stage: 'Playoffs', date: '2026-03-16T20:00:00.000Z' },
      { id: 'i-s2', label: 'Semi Final 2', stage: 'Playoffs', date: '2026-03-16T21:00:00.000Z' },
      { id: 'i-s3', label: 'Grand Final', stage: 'Playoffs', date: '2026-03-18T21:00:00.000Z' },
    ],
    results: [
      'Grand Final: Provela EA FC 3-2 Apex Eleven',
      'Third Place: North Core 4-2 Orbit United',
    ],
  },
];

export const STREAMERS: Streamer[] = [
  {
    id: 'lens',
    name: 'PVL Lens',
    game: 'EA SPORTS FC',
    avatar: EAFC_POSTER,
    status: 'live',
    platform: 'youtube',
    followers: 112000,
    bio: 'Daily FC gameplay, review sessions, and FCX watch parties.',
    embedUrl: 'https://www.youtube.com/embed/jfKfPfyJRdk',
    liveUrl: 'https://youtube.com/@provelaesports/live',
    socialLinks: [
      { platform: 'youtube', url: 'https://youtube.com/@provelaesports' },
      { platform: 'x', url: 'https://x.com/provelaesports' },
    ],
    highlights: ['Top 10 FCX goals recap', 'Live tactical review with Pro Squad'],
    schedule: ['Mon-Fri 20:00 UTC', 'Sun FCX Watchalong 18:00 UTC'],
  },
  {
    id: 'flip',
    name: 'PVL Flip',
    game: 'Call of Duty Mobile',
    avatar: CODM_POSTER,
    status: 'live',
    platform: 'youtube',
    followers: 84000,
    bio: 'CODM ranked grinds and team comms breakdowns with Shokunin players.',
    embedUrl: 'https://www.youtube.com/embed/5qap5aO4i9A',
    liveUrl: 'https://youtube.com/@provelaesports/live',
    socialLinks: [
      { platform: 'youtube', url: 'https://youtube.com/@provelaesports' },
      { platform: 'instagram', url: 'https://instagram.com/provelaesports' },
    ],
    highlights: ['Shokunin scrim night', 'Search and Destroy solo clutch review'],
    schedule: ['Tue-Thu 19:00 UTC', 'Sat Community Customs 17:00 UTC'],
  },
  {
    id: 'nova-live',
    name: 'PVL Nova',
    game: 'EA FC Clubs',
    avatar: EAFC_POSTER,
    status: 'offline',
    platform: 'youtube',
    followers: 67000,
    bio: 'Creator-led clubs analysis with tactical overlays and team reviews.',
    embedUrl: 'https://www.youtube.com/embed/kxopViU98Xo',
    liveUrl: 'https://youtube.com/@provelaesports/live',
    socialLinks: [
      { platform: 'x', url: 'https://x.com/provelaesports' },
      { platform: 'youtube', url: 'https://youtube.com/@provelaesports' },
    ],
    highlights: ['SP3 tactical camera deep dive', 'Clubs ladder grind week 12'],
    schedule: ['Mon, Wed, Fri 18:00 UTC'],
  },
  {
    id: 'rune',
    name: 'PVL Rune',
    game: 'FCX Broadcast Desk',
    avatar: '/placeholder-user.jpg',
    status: 'offline',
    platform: 'youtube',
    followers: 58000,
    bio: 'Event host for FCX tournaments, interviews, and post-match breakdowns.',
    embedUrl: 'https://www.youtube.com/embed/DWcJFNfaw9c',
    liveUrl: 'https://youtube.com/@provelaesports/live',
    socialLinks: [
      { platform: 'x', url: 'https://x.com/provelaesports' },
      { platform: 'instagram', url: 'https://instagram.com/provelaesports' },
    ],
    highlights: ['FCX finals desk reactions', 'Player spotlight interviews'],
    schedule: ['Tournament Days 19:00 UTC'],
  },
];

export const NEWS_ARTICLES: NewsArticle[] = [
  {
    id: 'fcx-pro-series-live',
    title: 'FCX Pro Series S2 enters playoff week',
    excerpt: 'The top four teams are locked in for the FCX Pro Series playoff run.',
    image: EAFC_IMAGE,
    date: '2026-05-10',
    author: 'Provela Editorial',
    category: 'Tournaments',
    published: true,
    content: [
      'The FCX Pro Series S2 regular season has concluded, and the playoff bracket is now finalized.',
      'Provela EA FC, North Core, Rapid XI, and Volt Prime will compete over three days in a single-elimination format.',
      'Broadcast coverage starts at 19:30 UTC daily with player interviews, tactical desk segments, and live social engagement.',
    ],
  },
  {
    id: 'shokunin-mobile-masters',
    title: 'Provela Shokunin secure top-two at Mobile Masters',
    excerpt: 'A breakout run sees Shokunin finish second and qualify for next split finals.',
    image: CODM_IMAGE,
    date: '2026-05-03',
    author: 'Match Ops Desk',
    category: 'Results',
    published: true,
    content: [
      'Provela Shokunin delivered one of their strongest tournament performances to date at Mobile Masters.',
      'The team dropped only one map before the final and closed out the semifinal with a 3-0 sweep.',
      'This finish secures a direct place in the upcoming regional split finals and improves seeding for cross-region events.',
    ],
  },
  {
    id: 'streamer-network-update',
    title: 'Provela streamer network crosses one million monthly views',
    excerpt: 'Creator-led programming is scaling with stronger watch parties and original shows.',
    image: 'https://images.unsplash.com/photo-1574375927938-d5a98e8ffe85?w=1200&h=600&fit=crop',
    date: '2026-04-28',
    author: 'Community Team',
    category: 'Community',
    published: true,
    content: [
      'Provela stream programming has reached a major milestone with over one million monthly live and VOD views.',
      'The biggest growth came from FCX watch parties, post-match breakdown formats, and co-streamed creator events.',
      'New collaboration windows with players and partners will roll out over the next quarter.',
    ],
  },
  {
    id: 'open-cup-registration',
    title: 'Registration opens for FCX Open Cup July',
    excerpt: 'Applications are now live for teams and players looking to compete in FCX.',
    image: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?w=1200&h=600&fit=crop',
    date: '2026-04-20',
    author: 'Tournament Team',
    category: 'Announcements',
    published: true,
    content: [
      'FCX Open Cup July is now accepting registrations across all supported regions.',
      'The bracket is open to 32 entries, with seeding based on recent competitive activity and qualifier performance.',
      'Interested entrants can register through the tournament page and review the event handbook before confirmation.',
    ],
  },
];

/* ============================================================
   Landing-page "broadcast" data — homepage scenes only.
   ============================================================ */

export interface LiveSignalItem {
  kind: 'live' | 'next' | 'stat';
  label: string;
  value: string;
}

export const LIVE_SIGNAL: LiveSignalItem[] = [
  { kind: 'live', label: 'Live Now', value: 'FCX Open Qualifier' },
  { kind: 'next', label: 'Next Match', value: 'Shokunin vs Atlas · 20:00 GMT' },
  { kind: 'stat', label: 'Total Players', value: '110' },
  { kind: 'stat', label: 'Active Divisions', value: '4' },
  { kind: 'stat', label: 'Stream Network', value: '1M+ Monthly Views' },
];

export interface DivisionVisual {
  id: string;
  shortName: string;
  wordmark: string;
  tag: string;
  keyArt: string;
  /** oklch tint used for the per-scene ambient grade + accents */
  tint: string;
  accentText: string;
  accentBorder: string;
}

/** Ordered featured divisions for the "Worlds, Not Cards" rail. */
export const DIVISION_VISUALS: DivisionVisual[] = [
  {
    id: 'ea-fc-comp-squad',
    shortName: 'EA FC',
    wordmark: 'EAFC',
    tag: 'EA SPORTS FC',
    keyArt: EAFC_IMAGE,
    tint: 'oklch(0.7 0.16 160)',
    accentText: 'text-emerald-300',
    accentBorder: 'border-emerald-300/60',
  },
  {
    id: 'provela-shokunin',
    shortName: 'Shokunin',
    wordmark: 'CODM',
    tag: 'Call of Duty Mobile',
    keyArt: CODM_IMAGE,
    tint: 'oklch(0.66 0.17 256)',
    accentText: 'text-provela',
    accentBorder: 'border-provela/60',
  },
  {
    id: 'fcx',
    shortName: 'FCX',
    wordmark: 'FCX',
    tag: 'Tournament Division',
    keyArt: TOURNAMENT_IMAGE,
    tint: 'oklch(0.84 0.142 85)',
    accentText: 'text-victory',
    accentBorder: 'border-victory/60',
  },
  {
    id: 'provela-e',
    shortName: 'Provela-e',
    wordmark: 'EFTBL',
    tag: 'eFootball',
    keyArt: '/images/e-football.jpeg',
    tint: 'oklch(0.84 0.12 218)',
    accentText: 'text-ion',
    accentBorder: 'border-ion/60',
  },
];

export const FEATURED_MATCH: FeaturedMatch = {
  teamA: 'Shokunin',
  teamB: 'Vanguard',
  division: 'CODM · FCX Open Qualifier',
  when: 'Tonight · 20:00 GMT',
  streamUrl: 'https://youtube.com/@provelaesports/live',
  enabled: true,
};

export type { CommunityStat };

export const COMMUNITY_STATS: CommunityStat[] = [
  { label: 'Players Registered', value: 1240 },
  { label: 'Teams Formed', value: 86 },
  { label: 'Matches Played', value: 3120 },
  { label: 'Monthly Viewers', value: 1, suffix: 'M+' },
];

export const COMMUNITY_FEED: string[] = [
  'PVL Raze advanced to FCX Quarters',
  'North Core 2 — 2 Rapid XI',
  'New team registered: Atlas Mobile',
  'Shokunin clinch Map 3 on Search',
  'PVL Nova hit 67K followers',
  'Volt Prime eliminated · Round of 16',
  'FCX Open Cup: 12 slots remaining',
  'PVL Lens live — FCX Watchalong',
];

export const DEFAULT_COMMUNITY_PULSE: CommunityPulseContent = {
  eyebrow: 'Community Pulse',
  titleLines: ['Inside The', 'Network'],
  stats: COMMUNITY_STATS,
  feed: COMMUNITY_FEED,
  ctaLabel: 'Join The Network',
  ctaHref: '/about',
};

export const SPONSORS: Sponsor[] = [
  {
    id: 'gaming-hub',
    name: "Let's Hang Out Game Hub",
    logo: '/sponsors/gaming-hub.png',
    description:
      "Let's Hang Out Game Hub is a proud partner of Provela Esports, supporting our community, divisions, and events. More about this partnership is coming soon.",
  },
  {
    id: 'mr-klass',
    name: 'MR KLASS ONLINE',
    logo: '/sponsors/mr-klass.png',
    description:
      'MR KLASS ONLINE is a proud partner of Provela Esports, supporting our community, divisions, and events. More about this partnership is coming soon.',
  },
  {
    id: 'esports-ghana',
    name: 'Esports Association Ghana',
    logo: '/sponsors/esports-ghana.png',
    description:
      'The Association works to support and promote esports in Ghana by bringing gamers and other stakeholders together, raising awareness and providing expertise.',
  },
  {
    id: 'the-bear',
    name: 'The Bear Fufu and Grill',
    logo: '/sponsors/the-bear.png',
    description:
      'The Bear Fufu and Grill is a proud partner of Provela Esports, supporting our community, divisions, and events. More about this partnership is coming soon.',
  },
];

/** Placeholder team seeded on first run — replace from Admin → Management. */
export const MANAGEMENT: ManagementMember[] = [
  {
    id: 'mgmt-founder',
    name: 'Name Surname',
    role: 'Founder & CEO',
    photo: BRAND_LOGO,
    bio: 'Sets the vision for Provela Esports and leads the organization across divisions, tournaments, and partnerships.',
    socialLinks: [],
    order: 1,
  },
  {
    id: 'mgmt-operations',
    name: 'Name Surname',
    role: 'Head of Esports Operations',
    photo: BRAND_LOGO,
    bio: 'Runs day-to-day competitive operations — rosters, scheduling, and the FCX tournament engine.',
    socialLinks: [],
    order: 2,
  },
  {
    id: 'mgmt-partnerships',
    name: 'Name Surname',
    role: 'Head of Partnerships',
    photo: BRAND_LOGO,
    bio: 'Builds and looks after the brands that back Provela, from sponsors to community partners.',
    socialLinks: [],
    order: 3,
  },
];

/**
 * The FCX WhatsApp channel. Links to it stay hidden while this is empty, so set it only
 * once the channel exists.
 */
export const FCX_WHATSAPP_CHANNEL_URL = '';
