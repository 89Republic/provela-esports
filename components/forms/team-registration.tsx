'use client';

import * as React from 'react';
import Link from 'next/link';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, Check, CircleAlert, Plus } from 'lucide-react';
import { Controller, useFieldArray, useForm } from 'react-hook-form';
import { CheckboxField } from '@/components/controls/choice-fields';
import {
  controlCaptionClass,
  controlErrorClass,
  controlOutlineButtonClass,
  controlPrimaryButtonClass,
} from '@/components/controls/styles';
import { TextField } from '@/components/controls/text-field';
import { submitForm, type FormFailure, type FormResult } from '@/lib/forms';
import {
  maxPlayers,
  registrationSchema,
  STARTING_PLAYER_ROWS,
  toRegistrationPayload,
  type RegistrationValues,
  type RegistrationView,
} from '@/lib/registration';
import { cn } from '@/lib/utils';

const titleClass =
  'font-gaming text-[2rem] font-bold uppercase leading-[0.95] tracking-[-0.025em] text-cold md:text-5xl';

/** The small caps heading over a group of fields. */
const groupHeadingClass = 'font-sans text-xs font-semibold uppercase leading-4 tracking-[0.25em] text-cold';

const FAILURES: Record<FormFailure, string> = {
  network: 'We couldn’t send your registration. Check your connection and try again.',
  rejected: 'We couldn’t accept that registration. Check the details and try again.',
  'not-configured': 'Registration isn’t switched on yet, so nothing was sent.',
};

type Submit = (payload: Record<string, unknown>) => Promise<FormResult>;

const sendRegistration: Submit = (payload) => submitForm('registration', payload);

export function BackToEvent({ view }: { view: Pick<RegistrationView, 'eventHref' | 'eventName'> }) {
  return (
    <Link
      href={view.eventHref}
      className="inline-flex min-h-11 items-center gap-2 font-sans text-sm font-medium leading-5 text-body-copy outline-none transition-colors hover:text-cold focus-visible:text-cold focus-visible:underline focus-visible:underline-offset-4"
    >
      <ArrowLeft aria-hidden className="size-4 shrink-0" />
      {view.eventName}
    </Link>
  );
}

/** The event being entered: beside the form on wide screens, above it on phones. */
function EventCard({ view, heading, className }: { view: RegistrationView; heading: string; className?: string }) {
  return (
    <aside aria-label={heading} className={cn('border border-cold/10 bg-abyss/60 p-5', className)}>
      <p className={controlCaptionClass}>{heading}</p>
      <p className="mt-3 font-sans text-xl font-semibold leading-[26px] text-cold">{view.eventName}</p>
      {view.description && (
        <p className="mt-2 font-sans text-[0.8125rem] leading-[18px] text-body-copy">{view.description}</p>
      )}
      {/*
        Phone: a two-column grid with small caps labels, bottom-aligned so the values line up
        even when a long label wraps. Wide: one divided row per fact.
      */}
      <dl className="mt-4 grid grid-cols-[auto_minmax(0,1fr)] items-end gap-x-4 gap-y-3 lg:mt-3 lg:block">
        {view.facts.map((fact) => (
          <div
            key={fact.label}
            className="lg:flex lg:items-center lg:justify-between lg:gap-4 lg:border-t lg:border-cold/10 lg:py-3"
          >
            <dt className="font-mono text-[0.6875rem] uppercase leading-[14px] tracking-[0.18em] text-steel lg:font-sans lg:text-base lg:normal-case lg:leading-6 lg:tracking-normal">
              {fact.label}
            </dt>
            <dd className="mt-1 font-sans text-base font-semibold leading-[22px] text-cold lg:mt-0 lg:text-right">
              {fact.value}
            </dd>
          </div>
        ))}
      </dl>
    </aside>
  );
}

function Received({
  view,
  entry,
  whatsappChannelUrl,
}: {
  view: RegistrationView;
  entry: { teamName: string; email: string };
  whatsappChannelUrl?: string;
}) {
  const headingRef = React.useRef<HTMLHeadingElement>(null);
  // The form is gone; put keyboard and screen-reader users at the start of what replaced it.
  React.useEffect(() => headingRef.current?.focus(), []);

  const steps = [
    'We check your entry and confirm your place by email and WhatsApp.',
    `The draw is published after registration closes on ${view.closesOn}.`,
    view.firstFixture,
  ].filter(Boolean);

  return (
    <section aria-labelledby="registration-received">
      <span aria-hidden className="flex size-9 items-center justify-center rounded-full border-2 border-provela text-provela">
        <Check className="size-4" strokeWidth={3} />
      </span>
      <h1 id="registration-received" ref={headingRef} tabIndex={-1} className={cn(titleClass, 'mt-6 outline-none')}>
        Registration received
      </h1>
      <p className="mt-5 font-sans text-lg leading-7 text-body-copy">
        We have {entry.teamName}’s entry for {view.eventName}. Confirmation goes to{' '}
        <span className="break-all text-cold">{entry.email}</span>.
      </p>

      <h2 className={cn(groupHeadingClass, 'mt-8')}>What happens next</h2>
      <ol className="mt-2">
        {steps.map((step, index) => (
          <li key={step} className="flex gap-4 border-b border-cold/10 py-3">
            <span aria-hidden className="font-mono text-[0.6875rem] leading-6 tracking-[0.18em] text-steel">
              0{index + 1}
            </span>
            <span className="font-sans text-base leading-6 text-cold">{step}</span>
          </li>
        ))}
      </ol>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <Link href={view.eventHref} className={controlPrimaryButtonClass}>
          Back to the event
        </Link>
        {whatsappChannelUrl && (
          <a href={whatsappChannelUrl} target="_blank" rel="noopener noreferrer" className={controlOutlineButtonClass}>
            Join the WhatsApp channel
          </a>
        )}
      </div>
    </section>
  );
}

type TeamRegistrationProps = {
  view: RegistrationView;
  /** The FCX WhatsApp channel. The button on the confirmation is left out while this is empty. */
  whatsappChannelUrl?: string;
  /** Where an entry goes. The dev preview swaps this to show each outcome without sending anything. */
  submit?: Submit;
};

/**
 * The registration page's content: the form with the event beside it, then the confirmation
 * that replaces both once an entry is sent. Checks run when Register team is pressed; after
 * that each message clears as soon as its field is put right.
 */
export function TeamRegistration({ view, whatsappChannelUrl, submit = sendRegistration }: TeamRegistrationProps) {
  const limit = maxPlayers(view.rosterSize);
  const schema = React.useMemo(() => registrationSchema(view.rosterSize), [view.rosterSize]);
  const [sent, setSent] = React.useState<{ teamName: string; email: string } | null>(null);
  const [failure, setFailure] = React.useState<FormFailure | null>(null);

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegistrationValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      teamName: '',
      captainName: '',
      email: '',
      whatsapp: '',
      gameId: '',
      players: Array.from({ length: Math.min(STARTING_PLAYER_ROWS, limit) }, () => ({ name: '' })),
      rulesAccepted: false,
      website: '',
    },
  });
  const players = useFieldArray({ control, name: 'players' });

  const onValid = async (values: RegistrationValues) => {
    setFailure(null);
    const entry = { teamName: values.teamName, email: values.email };
    // Only a script fills the hidden field. It sees the same confirmation, and nothing is sent.
    if (values.website) return setSent(entry);
    const result = await submit(toRegistrationPayload(values, view));
    if (result.ok) setSent(entry);
    else setFailure(result.reason);
  };

  if (sent) {
    return (
      <div>
        <BackToEvent view={view} />
        <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_384px] lg:items-start lg:gap-6">
          <Received view={view} entry={sent} whatsappChannelUrl={whatsappChannelUrl} />
          <EventCard view={view} heading="Your entry" />
        </div>
      </div>
    );
  }

  const playerErrors = Array.isArray(errors.players) ? errors.players.filter(Boolean).length : 0;
  const problemCount =
    (['teamName', 'captainName', 'email', 'whatsapp', 'gameId', 'rulesAccepted'] as const).filter((name) => errors[name])
      .length + playerErrors;

  return (
    <div>
      <BackToEvent view={view} />
      <header className="mt-2">
        <p className={controlCaptionClass}>
          Team registration
          {view.closesAt && (
            <>
              <span className="max-sm:hidden"> · Closes {view.closesAt}</span>
              <span className="sm:hidden"> · Closes {view.closesOn}</span>
            </>
          )}
        </p>
        <h1 className={cn(titleClass, 'mt-2')}>Register your team</h1>
      </header>

      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_384px] lg:items-start lg:gap-6">
        <EventCard view={view} heading="You are entering" className="lg:order-last" />

        <form noValidate onSubmit={handleSubmit(onValid)} aria-label="Team registration">
          <fieldset className="min-w-0">
            <legend className={groupHeadingClass}>Team</legend>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 sm:gap-x-6">
              <TextField
                label="Team name"
                placeholder="e.g. Volt Prime"
                autoComplete="off"
                error={errors.teamName?.message}
                {...register('teamName')}
              />
              <TextField
                label="Captain name"
                placeholder="Full name"
                autoComplete="name"
                error={errors.captainName?.message}
                {...register('captainName')}
              />
              <TextField
                label="Email"
                type="email"
                inputMode="email"
                placeholder="captain@example.com"
                autoComplete="email"
                hint="We send the confirmation here."
                error={errors.email?.message}
                {...register('email')}
              />
              <TextField
                label="WhatsApp number"
                type="tel"
                inputMode="tel"
                placeholder="+233"
                autoComplete="tel"
                hint="Match-day updates go to this number."
                error={errors.whatsapp?.message}
                {...register('whatsapp')}
              />
              <TextField
                label="Game or platform ID"
                placeholder="e.g. EA ID or CODM UID"
                autoComplete="off"
                hint="The ID your captain plays under."
                error={errors.gameId?.message}
                {...register('gameId')}
              />
            </div>
          </fieldset>

          <fieldset className="mt-8 min-w-0">
            <legend className={groupHeadingClass}>
              Players{view.rosterSize ? ` · Up to ${limit}` : ''}
            </legend>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 sm:gap-x-6">
              {players.fields.map((field, index) => (
                <TextField
                  key={field.id}
                  label={index === 0 ? 'Player 1 (captain)' : `Player ${index + 1}`}
                  placeholder="Name or gamer tag"
                  autoComplete="off"
                  error={errors.players?.[index]?.name?.message}
                  {...register(`players.${index}.name`)}
                />
              ))}
            </div>
            {players.fields.length < limit && (
              <button
                type="button"
                onClick={() => players.append({ name: '' })}
                className={cn(controlOutlineButtonClass, 'mt-4 h-11')}
              >
                <Plus aria-hidden className="size-3.5" strokeWidth={2.5} />
                Add player
              </button>
            )}
          </fieldset>

          {/* Kept off screen and out of the tab order; see the note in the form's rules. */}
          <div aria-hidden className="absolute -left-[9999px] size-px overflow-hidden">
            <label>
              Website
              <input type="text" tabIndex={-1} autoComplete="off" {...register('website')} />
            </label>
          </div>

          <div className="mt-8 border-t border-cold/10 pt-5">
            <Controller
              control={control}
              name="rulesAccepted"
              render={({ field }) => (
                <CheckboxField
                  ref={field.ref}
                  checked={field.value}
                  onChange={field.onChange}
                  error={errors.rulesAccepted?.message}
                  label={
                    <span className="flex flex-wrap items-baseline gap-x-2.5">
                      <span className="text-cold">We have read the rules</span>
                      <a
                        href={view.rules.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-sans text-sm font-medium leading-5 text-provela underline underline-offset-2 outline-none transition-colors hover:text-provela/80 focus-visible:text-cold"
                      >
                        {view.rules.label}
                      </a>
                    </span>
                  }
                />
              )}
            />

            {problemCount > 0 && (
              <p role="alert" className={cn(controlErrorClass, 'mt-3 flex items-center gap-2 text-sm leading-5')}>
                <CircleAlert aria-hidden className="size-4 shrink-0" />
                {problemCount === 1 ? '1 field needs your attention' : `${problemCount} fields need your attention`}
              </p>
            )}
            {failure && (
              <p role="alert" className={cn(controlErrorClass, 'mt-3 flex items-start gap-2 text-sm leading-5')}>
                <CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
                {FAILURES[failure]}
              </p>
            )}

            <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
              <button
                type="submit"
                disabled={isSubmitting}
                aria-busy={isSubmitting}
                className={cn(controlPrimaryButtonClass, 'px-8 sm:min-w-[190px]')}
              >
                {isSubmitting ? 'Sending…' : 'Register team'}
              </button>
              <p className="font-sans text-[0.8125rem] leading-[18px] text-steel">
                You can change the roster until registration closes.
              </p>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
