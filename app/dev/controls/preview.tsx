'use client';

import * as React from 'react';
import { CheckboxField, RadioField } from '@/components/controls/choice-fields';
import { DateRangeField, DateRangePanel } from '@/components/controls/date-range-field';
import { FilterSheet } from '@/components/controls/filter-sheet';
import { SelectField } from '@/components/controls/select-field';
import { controlCaptionClass, controlLinkClass } from '@/components/controls/styles';
import { TextField } from '@/components/controls/text-field';
import { presetRange, type DayRange } from '@/lib/date-range';
import { filterMatches } from '@/lib/match-filters';
import { matchFixtures } from '@/lib/match-fixtures';
import { withStatus } from '@/lib/match-status';
import type { MatchStatus } from '@/lib/types';

// The teams the development fixtures use, so the result count below is real.
const TEAMS = [
  { id: 'ea-fc-comp-squad', name: 'Provela EA FC', game: 'EA SPORTS FC' },
  { id: 'provela-shokunin', name: 'Provela Shokunin', game: 'Call of Duty Mobile' },
  { id: 'provela-e', name: 'Provela-e', game: 'eFootball' },
  { id: 'provela-sp3', name: 'Provela Sp3', game: 'EA SPORTS FC' },
];
const TEAM_OPTIONS = TEAMS.map((team) => ({ value: team.id, label: team.name }));
const GAME_OPTIONS = [...new Set(TEAMS.map((team) => team.game))].map((game) => ({ value: game, label: game }));
const STATUS_OPTIONS = [
  { value: 'live', label: 'Live' },
  { value: 'upcoming', label: 'Upcoming' },
  { value: 'past', label: 'Results' },
];
const COUNTRY_OPTIONS = [
  'Algeria', 'Benin', 'Cameroon', 'Côte d’Ivoire', 'Egypt', 'Ghana', 'Kenya', 'Mali', 'Morocco', 'Nigeria',
  'Rwanda', 'Senegal', 'South Africa', 'Tanzania', 'Togo', 'Tunisia', 'Uganda', 'Zambia',
].map((country) => ({ value: country, label: country }));
const PLATFORM_OPTIONS = [
  { value: 'playstation', label: 'PlayStation' },
  { value: 'xbox', label: 'Xbox' },
  { value: 'pc', label: 'PC' },
];

function Heading({ children }: { children: React.ReactNode }) {
  return <p className={controlCaptionClass}>{children}</p>;
}

function Readout({ range }: { range: DayRange }) {
  return (
    <p className={controlCaptionClass}>
      from {range.from ?? '—'} · to {range.to ?? '—'}
    </p>
  );
}

function DateExample({ title, initial }: { title: string; initial: DayRange }) {
  const [range, setRange] = React.useState(initial);
  return (
    <div className="space-y-3">
      <Heading>{title}</Heading>
      <DateRangeField value={range} onChange={setRange} align="start" />
      <Readout range={range} />
    </div>
  );
}

/** The Matches filters as the page will lay them out: a row from 768 px, a sheet below. */
function FilterBar() {
  const [team, setTeam] = React.useState('');
  const [game, setGame] = React.useState('');
  const [status, setStatus] = React.useState('');
  const [range, setRange] = React.useState<DayRange>({});

  const matches = React.useMemo(() => {
    const now = new Date();
    return matchFixtures(now).map((record) => withStatus(record, now));
  }, []);
  const shown = filterMatches(
    matches,
    { teamId: team || undefined, game: game || undefined, status: (status || undefined) as MatchStatus | undefined, ...range },
    TEAMS,
  );
  const activeCount = [team, game, status, range.from || range.to].filter(Boolean).length;
  const clear = () => {
    setTeam('');
    setGame('');
    setStatus('');
    setRange({});
  };

  const controls = (inSheet: boolean) => (
    <>
      <SelectField label="Team" allLabel="All teams" options={TEAM_OPTIONS} value={team} onChange={setTeam} showLabel={inSheet} />
      <SelectField label="Game" allLabel="All games" options={GAME_OPTIONS} value={game} onChange={setGame} showLabel={inSheet} />
      <SelectField label="Status" allLabel="All statuses" options={STATUS_OPTIONS} value={status} onChange={setStatus} showLabel={inSheet} />
      <DateRangeField value={range} onChange={setRange} showLabel={inSheet} align={inSheet ? 'start' : 'end'} />
    </>
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="font-gaming text-5xl font-bold uppercase leading-none tracking-tight text-cold">Matches</h1>
        <div className="flex items-center gap-4">
          <div className="hidden items-center gap-2 md:flex">
            {controls(false)}
            {activeCount > 0 && (
              <button type="button" onClick={clear} className={`${controlLinkClass} ml-2`}>
                Clear filters
              </button>
            )}
          </div>
          <div className="md:hidden">
            <FilterSheet
              activeCount={activeCount}
              applyLabel={`Show ${shown.length} ${shown.length === 1 ? 'match' : 'matches'}`}
              onClear={clear}
            >
              {controls(true)}
            </FilterSheet>
          </div>
          <span className={controlCaptionClass}>All times GMT</span>
        </div>
      </div>
      <p className={controlCaptionClass}>
        {shown.length} of {matches.length} fixtures match · {shown.map((match) => match.opponent).join(', ') || 'none'}
      </p>
    </div>
  );
}

export function ControlsPreview() {
  const [inline, setInline] = React.useState<DayRange>({});
  const [country, setCountry] = React.useState('');
  const [required, setRequired] = React.useState('');
  const [rules, setRules] = React.useState(false);
  const [updates, setUpdates] = React.useState(true);
  const [platform, setPlatform] = React.useState('xbox');
  const [teamName, setTeamName] = React.useState('Volt Prime');
  const week = presetRange('week');
  const month = presetRange('month');
  // Two working weeks inside this month, like the drawn "8 – 19 Jun" example.
  const custom = { from: `${month.from.slice(0, 8)}08`, to: `${month.from.slice(0, 8)}19` };

  return (
    <main className="mx-auto max-w-[1216px] space-y-16 px-4 py-16 md:px-8">
      <section className="space-y-6">
        <Heading>Filter bar · a row from 768 px, a sheet below</Heading>
        <FilterBar />
      </section>

      <section className="space-y-6">
        <Heading>Pull-down · states</Heading>
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3">
            <Heading>Value set</Heading>
            <SelectField label="Team" allLabel="All teams" options={TEAM_OPTIONS} value="provela-sp3" onChange={() => {}} />
          </div>
          <div className="space-y-3">
            <Heading>Disabled</Heading>
            <SelectField label="Team" allLabel="All teams" options={TEAM_OPTIONS} value="" onChange={() => {}} disabled />
          </div>
          <div className="space-y-3">
            <Heading>Long list, one row disabled</Heading>
            <SelectField
              label="Country"
              allLabel="Any country"
              options={COUNTRY_OPTIONS.map((option) => ({ ...option, disabled: option.value === 'Mali' }))}
              value={country}
              onChange={setCountry}
            />
          </div>
          <div className="space-y-3">
            <Heading>Required, nothing chosen, failed</Heading>
            <SelectField
              label="Platform"
              placeholder="Choose a platform"
              options={PLATFORM_OPTIONS}
              value={required}
              onChange={setRequired}
              invalid={required === ''}
            />
          </div>
        </div>
      </section>

      <section className="space-y-6">
        <Heading>Date range · closed states</Heading>
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <DateExample title="Nothing set" initial={{}} />
          <DateExample title="This week" initial={week} />
          <DateExample title="Custom range" initial={custom} />
          <DateExample title="Open ended" initial={{ from: custom.from }} />
        </div>
      </section>

      <section className="space-y-6">
        <Heading>Date range · the panel on its own</Heading>
        <div className="w-fit max-w-full border border-cold/10 bg-[#1d2531]">
          <DateRangePanel value={inline} onChange={setInline} />
        </div>
        <Readout range={inline} />
      </section>

      <section className="grid gap-12 lg:grid-cols-[auto_auto_1fr]">
        <div className="space-y-4">
          <Heading>Checkbox</Heading>
          <CheckboxField label="We have read the rules" checked={rules} onChange={setRules} />
          <CheckboxField label="Send us FCX fixtures by email" checked={updates} onChange={setUpdates} />
          <CheckboxField label="Not available yet" checked={false} onChange={() => {}} disabled />
          <CheckboxField
            label="We have read the rules"
            checked={false}
            onChange={() => {}}
            error="Confirm you have read the rules"
          />
        </div>
        <div className="space-y-4">
          <Heading>Radio</Heading>
          <RadioField label="Platform" options={PLATFORM_OPTIONS} value={platform} onChange={setPlatform} />
          <RadioField label="Platform, in a row" options={PLATFORM_OPTIONS} value={platform} onChange={setPlatform} inline />
        </div>
        <div className="space-y-4">
          <Heading>Text input</Heading>
          <div className="grid gap-6 sm:grid-cols-2">
            <TextField label="Team name" placeholder="e.g. Volt Prime" />
            <TextField label="Team name" value={teamName} onChange={(event) => setTeamName(event.target.value)} />
            <TextField label="Captain email" type="email" defaultValue="kofi@volt" error="Enter a valid email address" />
            <TextField label="WhatsApp number" defaultValue="+233 20 000 0000" disabled />
          </div>
        </div>
      </section>
    </main>
  );
}
