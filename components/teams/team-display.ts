import type { Division, DivisionAchievement } from '@/lib/types';

/**
 * FCX (the tournament division) and Streamers (the content division) are stored as
 * divisions but aren't competing teams, so team grids leave them out.
 */
const NOT_TEAMS = new Set(['fcx', 'streamers']);
const CREATOR_DIVISION_IDS = new Set(['streamers', 'provela-live']);
const CREATOR_DIVISION_NAMES = new Set(['provela live', 'provela-live']);

export function isCompetingTeam(division: Pick<Division, 'id'>): boolean {
  return !NOT_TEAMS.has(division.id);
}

export function isCreatorsDivisionId(id: string): boolean {
  return CREATOR_DIVISION_IDS.has(id.trim().toLowerCase());
}

/**
 * Divisions representing Provela Live / Creators (e.g. `streamers` or a division
 * named "Provela Live") route to `/streamers` instead of a team detail page.
 */
export function isCreatorsDivision(
  division: Pick<Division, 'id' | 'name'> & Partial<Pick<Division, 'icon'>>,
): boolean {
  const name = division.name.trim().toLowerCase().replace(/\s+/g, ' ');
  const icon = division.icon?.trim().toLowerCase() ?? '';
  return isCreatorsDivisionId(division.id) || CREATOR_DIVISION_NAMES.has(name) || icon === 'live';
}

export function divisionHref(
  division: Pick<Division, 'id' | 'name'> & Partial<Pick<Division, 'icon'>>,
): string {
  return isCreatorsDivision(division) ? '/streamers' : `/divisions/${division.id}`;
}

/** "Top 2 Finish · Mobile Masters 2026" */
export function honourLine(achievement: DivisionAchievement): string {
  const event = [achievement.event, achievement.year].filter(Boolean).join(' ');
  return [achievement.title, event].filter(Boolean).join(' · ');
}

/** The team's headline honour, or '' when it has none yet. */
export function topHonour(division: Division): string {
  const first = division.achievements.find((achievement) => achievement.title.trim());
  return first ? honourLine(first) : '';
}

/** "PVL Onyx" → "ON", "Asher" → "AS". Shown on squad tiles until photos exist. */
export function tagInitials(tag: string): string {
  const name = tag.replace(/^pvl\s+/i, '').replace(/[^a-z0-9]/gi, '');
  return (name.slice(0, 2) || '–').toUpperCase();
}
