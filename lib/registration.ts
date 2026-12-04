/**
 * Team registration for an FCX event: what the form asks, what counts as a valid answer,
 * what is sent, and the event facts the page shows beside it. No React and no network,
 * so every rule here is tested on its own.
 */
import { z } from 'zod';
import { registrationCloseTime } from './event-status.ts';
import { gmtDayLabel, gmtDayTimeLabel, gmtSpanLabel, gmtTimeLabel } from './gmt.ts';
import type { Tournament } from './types.ts';

/** The most players a team can list when the event doesn't state a roster size. */
export const DEFAULT_ROSTER_SIZE = 10;

/** Player inputs shown before "Add player" is used. */
export const STARTING_PLAYER_ROWS = 3;

export function maxPlayers(rosterSize?: number): number {
  return rosterSize && rosterSize >= 1 ? Math.floor(rosterSize) : DEFAULT_ROSTER_SIZE;
}

/** A phone number with any spacing or punctuation taken out: "+233 24-000 0000" → "+233240000000". */
export function normalizePhone(value: string): string {
  const trimmed = value.trim();
  return (trimmed.startsWith('+') ? '+' : '') + trimmed.replace(/\D/g, '');
}

/** Eight to fifteen digits, the range real numbers fall in, with nothing but spacing between them. */
function isPhoneNumber(value: string): boolean {
  return /^\+?[\d\s().-]+$/.test(value.trim()) && /^\+?\d{8,15}$/.test(normalizePhone(value));
}

const short = (max: number) => `Keep this under ${max} characters`;

/** The form's rules. Each message says what to do, and is the text shown under the field. */
export function registrationSchema(rosterSize?: number) {
  return z
    .object({
      teamName: z.string().trim().min(2, 'Enter your team name').max(40, short(40)),
      captainName: z.string().trim().min(2, 'Enter the captain’s name').max(60, short(60)),
      email: z.string().trim().email('Enter a valid email address').max(120, short(120)),
      whatsapp: z.string().refine(isPhoneNumber, 'Enter a WhatsApp number with its country code'),
      gameId: z.string().trim().min(1, 'Enter the captain’s game or platform ID').max(60, short(60)),
      players: z
        .array(z.object({ name: z.string().trim().max(40, short(40)) }))
        .min(1)
        .max(maxPlayers(rosterSize)),
      rulesAccepted: z.boolean().refine((accepted) => accepted, 'Confirm that you have read the rules'),
      /** Hidden from people. Only a script fills it in, which marks the entry as spam. */
      website: z.string().optional(),
    })
    .superRefine((values, context) => {
      if (!values.players[0]?.name) {
        context.addIssue({ code: 'custom', path: ['players', 0, 'name'], message: 'Enter player 1, the captain' });
      }
    });
}

export type RegistrationValues = z.infer<ReturnType<typeof registrationSchema>>;

/** What is posted for one entry. Empty player rows are left out. */
export function toRegistrationPayload(values: RegistrationValues, event: { eventId: string; eventName: string }) {
  return {
    eventId: event.eventId,
    eventName: event.eventName,
    teamName: values.teamName,
    captainName: values.captainName,
    email: values.email,
    whatsapp: normalizePhone(values.whatsapp),
    gameId: values.gameId,
    players: values.players.map((player) => player.name).filter(Boolean),
    rulesAccepted: values.rulesAccepted,
  };
}

/** "840 KB", "1.2 MB". Empty when the size isn't known. */
export function formatFileSize(bytes: number | undefined): string {
  if (!bytes || bytes <= 0) return '';
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  const megabytes = bytes / (1024 * 1024);
  return `${megabytes >= 10 ? Math.round(megabytes) : Math.round(megabytes * 10) / 10} MB`;
}

/** Everything the registration page shows about the event, as plain text ready to print. */
export type RegistrationView = {
  eventId: string;
  eventName: string;
  eventHref: string;
  /** One line under the name: the game, and the round format when the event states it. */
  description: string;
  /** "Sun 5 Jul, 23:59", and the day alone. Registration closes at the start when no time is set. */
  closesAt: string;
  closesOn: string;
  facts: { label: string; value: string }[];
  rosterSize?: number;
  rules: { href: string; label: string };
  /** "Round of 32 starts Wed 8 Jul at 19:00 GMT." */
  firstFixture: string;
};

export function toRegistrationView(event: Tournament): RegistrationView {
  const closes = registrationCloseTime(event) || event.startDate;
  const eventHref = `/fcx/${event.id}`;

  const facts = [
    { label: 'Dates', value: gmtSpanLabel(event.startDate, event.endDate) },
    { label: 'Registration closes', value: gmtDayTimeLabel(closes) },
    { label: 'Entry fee', value: event.entryFee ?? '' },
    {
      label: 'Teams',
      value: event.capacity ? `${event.participants.length} of ${event.capacity}` : `${event.participants.length}`,
    },
  ].filter((fact) => fact.value);

  const size = formatFileSize(event.rulesSizeBytes);
  const rules = event.rulesUrl
    ? { href: event.rulesUrl, label: `Download rules (PDF${size ? `, ${size}` : ''})` }
    : { href: eventHref, label: 'Read the event rules' };

  // The first thing on the schedule after registration: usually the opening round.
  const opener = event.schedule
    .filter((item) => !/registration/i.test(item.label) && gmtDayLabel(item.date))
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())[0];
  const first = opener ? { name: opener.label, at: opener.date } : { name: event.name, at: event.startDate };
  const firstFixture = gmtDayLabel(first.at)
    ? `${first.name} starts ${gmtDayLabel(first.at)} at ${gmtTimeLabel(first.at)} GMT.`
    : '';

  return {
    eventId: event.id,
    eventName: event.name,
    eventHref,
    description: [event.game, event.rounds].filter(Boolean).join(' · '),
    closesAt: gmtDayTimeLabel(closes),
    closesOn: gmtDayLabel(closes),
    facts,
    rosterSize: event.rosterSize,
    rules,
    firstFixture,
  };
}
