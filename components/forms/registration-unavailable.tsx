import Link from 'next/link';
import { controlCaptionClass, controlPrimaryButtonClass } from '@/components/controls/styles';
import { BackToEvent } from '@/components/forms/team-registration';
import type { RegistrationView } from '@/lib/registration';

/** Why an event is not taking entries right now. */
export type UnavailableReason = 'full' | 'closed' | 'not-open' | 'live' | 'past';

function copy(reason: UnavailableReason, view: RegistrationView, capacity?: number) {
  switch (reason) {
    case 'full':
      return {
        title: capacity ? `All ${capacity} places are taken` : 'All places are taken',
        body: `Every place in ${view.eventName} has been filled.`,
      };
    case 'closed':
      return {
        title: 'Registration has closed',
        body: view.closesOn
          ? `Registration for ${view.eventName} closed on ${view.closesOn}.`
          : `Registration for ${view.eventName} has closed.`,
      };
    case 'not-open':
      return {
        title: 'Registration is not open',
        body: `${view.eventName} is not taking registrations at the moment.`,
      };
    case 'live':
      return {
        title: 'This event is under way',
        body: `Registration for ${view.eventName} closed before the first round.`,
      };
    case 'past':
      return {
        title: 'This event has finished',
        body: `${view.eventName} is over, so registration is closed.`,
      };
  }
}

/** Shown in place of the form when the event cannot be entered, so the address never dead-ends. */
export function RegistrationUnavailable({
  view,
  reason,
  capacity,
}: {
  view: RegistrationView;
  reason: UnavailableReason;
  capacity?: number;
}) {
  const { title, body } = copy(reason, view, capacity);
  return (
    <div>
      <BackToEvent view={view} />
      <p className={`${controlCaptionClass} mt-2`}>Team registration</p>
      <h1 className="mt-2 font-gaming text-[2rem] font-bold uppercase leading-[0.95] tracking-[-0.025em] text-cold md:text-5xl">
        {title}
      </h1>
      <p className="mt-5 max-w-xl font-sans text-lg leading-7 text-body-copy">{body}</p>
      <Link href={view.eventHref} className={`${controlPrimaryButtonClass} mt-6`}>
        Back to the event
      </Link>
    </div>
  );
}
