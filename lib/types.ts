export interface SocialLink {
  platform: 'x' | 'instagram' | 'youtube' | 'twitch' | 'tiktok' | 'discord' | 'facebook';
  url: string;
}

export interface Sponsor {
  id: string;
  name: string;
  logo: string;
  website?: string;
  description?: string;
}

export interface ManagementMember {
  id: string;
  name: string;
  role: string;
  photo: string;
  bio: string;
  socialLinks: SocialLink[];
  order: number;
}

export interface FeaturedMatch {
  teamA: string;
  teamB: string;
  division: string;
  when: string;
  streamUrl: string;
  enabled: boolean;
}

export interface CommunityStat {
  label: string;
  value: number;
  suffix?: string;
}

export interface CommunityPulseContent {
  eyebrow: string;
  titleLines: string[];
  stats: CommunityStat[];
  feed: string[];
  ctaLabel: string;
  ctaHref: string;
}

export interface PlayerProfile {
  id: string;
  tag: string;
  name: string;
  role: string;
  location: string;
  avatar: string;
  socialLinks: SocialLink[];
}

export interface DivisionAchievement {
  title: string;
  event: string;
  year: string;
}

export interface DivisionMediaItem {
  id: string;
  type: 'image' | 'clip';
  title: string;
  url: string;
}

export interface MatchScheduleItem {
  id: string;
  opponent: string;
  competition: string;
  date: string;
  status: 'upcoming' | 'completed';
  score?: MatchScore;
  streamUrl?: string;
}

export interface StaffMember {
  name: string;
  photo?: string;
}

/** Shown in the team page's Staff block. A role without a name is left off the page. */
export interface DivisionStaff {
  headCoach?: StaffMember;
  teamManager?: StaffMember;
}

export interface Division {
  id: string;
  name: string;
  game: string;
  tagline: string;
  description: string;
  icon: string;
  teams: number;
  players: number;
  featured?: boolean;
  roster: PlayerProfile[];
  achievements: DivisionAchievement[];
  media: DivisionMediaItem[];
  schedule: MatchScheduleItem[];
  staff?: DivisionStaff;
}

export interface TournamentParticipant {
  id: string;
  name: string;
  type: 'team' | 'player';
  record?: string;
}

export interface TournamentStandingsEntry {
  rank: number;
  name: string;
  played: number;
  points: number;
}

export interface TournamentScheduleItem {
  id: string;
  label: string;
  stage: string;
  date: string;
}

export interface Tournament {
  id: string;
  name: string;
  game: string;
  division: 'FCX';
  status: 'upcoming' | 'active' | 'past';
  overview: string;
  format: string;
  startDate: string;
  endDate: string;
  prizePool: string;
  registrationOpen: boolean;
  /** Number of team slots. Slots left = capacity − registered participants. Unset for invitationals. */
  capacity?: number;
  image: string;
  participants: TournamentParticipant[];
  standings: TournamentStandingsEntry[];
  schedule: TournamentScheduleItem[];
  results: string[];

  // Optional facts the FCX pages show when present. Nothing stores or edits them yet.
  /** UTC ISO. When absent, the schedule item labelled "Registration closes" is used. */
  registrationClosesAt?: string;
  /** Display text, e.g. "GH₵ 50 per team" or "Free". */
  entryFee?: string;
  prizeSplit?: TournamentPrizeSplit;
  /** e.g. "Best of three". */
  rounds?: string;
  rulesUrl?: string;
  rulesSizeBytes?: number;
  /** The most players one team may register. */
  rosterSize?: number;
  champion?: TournamentChampion;
  /** Knockout rounds in playing order, the final last. */
  bracket?: TournamentBracketRound[];
}

/** Display text per place, e.g. "GH₵ 600". */
export interface TournamentPrizeSplit {
  first: string;
  second: string;
  third: string;
}

export interface TournamentChampion {
  name: string;
  photo?: string;
}

export interface TournamentBracketMatch {
  id: string;
  teamA: string;
  teamB: string;
  /** Absent until the match is played. */
  scoreA?: number;
  scoreB?: number;
}

export interface TournamentBracketRound {
  /** "Round of 32", "Semi-finals", "Final". */
  name: string;
  matches: TournamentBracketMatch[];
}

export const STREAMER_PLATFORMS = [
  'youtube',
  'twitch',
  'tiktok',
  'kick',
  'facebook',
  'discord',
  'instagram',
] as const;

export type StreamerPlatform = (typeof STREAMER_PLATFORMS)[number];

export interface Streamer {
  id: string;
  name: string;
  game: string;
  avatar: string;
  status: 'live' | 'offline';
  platform: StreamerPlatform;
  followers: number;
  bio: string;
  embedUrl: string;
  liveUrl: string;
  socialLinks: SocialLink[];
  highlights: string[];
  schedule: string[];
}

export interface NewsArticle {
  id: string;
  title: string;
  excerpt: string;
  image: string;
  date: string;
  author: string;
  category: 'Announcements' | 'Results' | 'Tournaments' | 'Community';
  content: string[];
  published: boolean;
}

export type MatchStatus = 'upcoming' | 'live' | 'past';

/** Provela's score first. */
export interface MatchScore {
  us: number;
  them: number;
}

/** One fixture of a Provela team, as stored. */
export interface MatchRecord {
  id: string;
  /** Division id of the Provela side. */
  teamId: string;
  opponent: string;
  /** Display line, e.g. "CODM · FCX Open Qualifier". */
  competition: string;
  /** UTC ISO start time. Shown in GMT. */
  startsAt: string;
  /** The final score. Its presence is what marks a match as played. */
  score?: MatchScore;
  streamUrl?: string;
  /** FCX event this fixture belongs to, when it is one of ours. */
  eventId?: string;
  /** How long the match counts as live after its start. Defaults to two hours. */
  durationMinutes?: number;
}

/** A fixture with its status. Status is computed from the time and score, never stored. */
export interface Match extends MatchRecord {
  status: MatchStatus;
}

export interface MatchFilters {
  /** Division id. */
  teamId?: string;
  /** A division's `game` value, e.g. "EA SPORTS FC". */
  game?: string;
  status?: MatchStatus;
  /** First day to include, "YYYY-MM-DD" in GMT. */
  from?: string;
  /** Last day to include, "YYYY-MM-DD" in GMT. */
  to?: string;
  limit?: number;
}
