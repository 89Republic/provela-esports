import type { Division, DivisionAchievement } from '@/lib/types';

/**
 * FCX (the tournament division) and Streamers (the content division) are stored as
 * divisions but aren't competing teams, so team grids leave them out.
 */
const NOT_TEAMS = new Set(['fcx', 'streamers']);

export function isCompetingTeam(division: Division): boolean {
  return !NOT_TEAMS.has(division.id);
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
