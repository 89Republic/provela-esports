'use client';

import * as React from 'react';
import { CheckboxField } from '@/components/controls/choice-fields';
import { SelectField } from '@/components/controls/select-field';
import { controlCaptionClass } from '@/components/controls/styles';
import { RegistrationUnavailable, type UnavailableReason } from '@/components/forms/registration-unavailable';
import { TeamRegistration } from '@/components/forms/team-registration';
import type { FormResult } from '@/lib/forms';
import { toRegistrationView } from '@/lib/registration';
import type { Tournament } from '@/lib/types';

const DAY_MS = 24 * 60 * 60 * 1000;

/** The demo Open Cup, moved so it is open today: closes in 12 days, starts in 15. */
function openEvent(now: Date, withExtras: boolean): Tournament {
  const at = (days: number, hour: number, minute = 0) => {
    const date = new Date(now.getTime() + days * DAY_MS);
    date.setUTCHours(hour, minute, 0, 0);
    return date.toISOString();
  };
  return {
    id: 'fcx-open-cup-july',
    name: 'FCX Open Cup July',
    game: 'Cross-title Community Cup',
    division: 'FCX',
    status: 'upcoming',
    overview: '',
    format: '32 entrants, seeded single elimination bracket with best-of-three rounds.',
    startDate: at(15, 19),
    endDate: at(26, 22),
    prizePool: 'GH₵1,000',
    registrationOpen: true,
    capacity: 32,
    image: '',
    participants: Array.from({ length: 12 }, (_, i) => ({ id: `t${i}`, name: `Team ${i + 1}`, type: 'team' as const })),
    standings: [],
    schedule: [
      { id: 's1', label: 'Registration Closes', stage: 'Pre-event', date: at(12, 23, 59) },
      { id: 's2', label: 'Round of 32', stage: 'Bracket', date: at(15, 19) },
      { id: 's3', label: 'Final', stage: 'Bracket', date: at(26, 21) },
    ],
    results: [],
    ...(withExtras && {
      entryFee: 'GH₵ 50 per team',
      rounds: 'Best of three',
      rosterSize: 5,
      rulesUrl: '/files/open-cup-rules.pdf',
      rulesSizeBytes: 1_258_291,
    }),
  };
}

const OUTCOMES = [
  { value: 'ok', label: 'Entry is received' },
  { value: 'network', label: 'No connection' },
  { value: 'rejected', label: 'Entry is rejected' },
  { value: 'not-configured', label: 'Form not switched on' },
];

const UNAVAILABLE: UnavailableReason[] = ['full', 'closed', 'not-open', 'live', 'past'];

export function FormsPreview() {
  const [outcome, setOutcome] = React.useState('ok');
  const [extras, setExtras] = React.useState(false);
  const [payload, setPayload] = React.useState<Record<string, unknown> | null>(null);
  const [run, setRun] = React.useState(0);
  const view = React.useMemo(() => toRegistrationView(openEvent(new Date(), extras)), [extras]);

  // Stands in for the network: waits long enough to see "Sending…", then gives the chosen answer.
  const submit = React.useCallback(
    async (sent: Record<string, unknown>): Promise<FormResult> => {
      setPayload(sent);
      await new Promise((resolve) => setTimeout(resolve, 1200));
      return outcome === 'ok' ? { ok: true } : { ok: false, reason: outcome as 'network' | 'rejected' | 'not-configured' };
    },
    [outcome],
  );

  return (
    <main className="mx-auto max-w-7xl space-y-12 px-4 py-12 sm:px-6 lg:px-8">
      <section className="flex flex-wrap items-end gap-x-8 gap-y-4 border border-cold/10 p-4">
        <SelectField label="When sent" showLabel options={OUTCOMES} value={outcome} onChange={setOutcome} className="w-56" />
        <CheckboxField label="Event has a fee, roster size and rules PDF" checked={extras} onChange={setExtras} />
        <button
          type="button"
          onClick={() => {
            setRun((count) => count + 1);
            setPayload(null);
          }}
          className="h-11 border border-cold/10 px-4 font-sans text-sm font-medium text-cold transition-colors hover:bg-[#293342]"
        >
          Start again
        </button>
        <p className={controlCaptionClass}>Preview only · nothing is sent</p>
      </section>

      <TeamRegistration
        key={`${run}-${extras}`}
        view={view}
        submit={submit}
        whatsappChannelUrl="https://whatsapp.com/channel/preview"
      />

      {payload && (
        <section className="space-y-3">
          <p className={controlCaptionClass}>What would be sent</p>
          <pre className="overflow-x-auto border border-cold/10 bg-[#0b1017] p-4 font-mono text-xs leading-5 text-body-copy">
            {JSON.stringify({ kind: 'registration', ...payload }, null, 2)}
          </pre>
        </section>
      )}

      <section className="space-y-8">
        <p className={controlCaptionClass}>When the event cannot be entered</p>
        {UNAVAILABLE.map((reason) => (
          <div key={reason} className="border border-cold/10 p-6">
            <RegistrationUnavailable view={view} reason={reason} capacity={32} />
          </div>
        ))}
      </section>
    </main>
  );
}
