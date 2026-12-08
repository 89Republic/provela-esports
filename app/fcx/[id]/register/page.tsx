import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Footer } from '@/components/footer';
import { RegistrationUnavailable, type UnavailableReason } from '@/components/forms/registration-unavailable';
import { TeamRegistration } from '@/components/forms/team-registration';
import { Container } from '@/components/layout';
import { Navbar } from '@/components/navbar';
import { FCX_WHATSAPP_CHANNEL_URL } from '@/lib/constants';
import { getRegistrationState, registrationCloseTime } from '@/lib/event-status';
import { formsEnabled } from '@/lib/forms';
import { toRegistrationView } from '@/lib/registration';
import { getSiteContent } from '@/lib/site-content';
import type { Tournament } from '@/lib/types';

interface RegisterPageProps {
  params: Promise<{ id: string }>;
}

async function findEvent(id: string): Promise<Tournament | undefined> {
  const content = await getSiteContent();
  return content.fcx.find((event) => event.id === id);
}

export async function generateMetadata({ params }: RegisterPageProps): Promise<Metadata> {
  const event = await findEvent((await params).id);
  // A form is not a page to land on from a search engine.
  return { title: event ? `Register · ${event.name}` : 'Register', robots: { index: false } };
}

/** Why the form is not offered, or null when the event can be entered now. */
function unavailableReason(event: Tournament, now: Date): UnavailableReason | null {
  const state = getRegistrationState(event, now);
  if (state === 'open') return null;
  if (state !== 'closed') return state;
  // "Closed" covers both a passed deadline and an event the organiser has not opened.
  const closes = new Date(registrationCloseTime(event)).getTime();
  return event.registrationOpen && closes <= now.getTime() ? 'closed' : 'not-open';
}

export default async function RegisterPage({ params }: RegisterPageProps) {
  const event = await findEvent((await params).id);
  if (!event) notFound();
  // With nowhere to send an entry there is no form to offer, so on the live site this
  // address does not exist until the endpoint is set. Development still shows it.
  if (!formsEnabled() && process.env.NODE_ENV === 'production') notFound();

  const view = toRegistrationView(event);
  const reason = unavailableReason(event, new Date());

  return (
    <>
      <Navbar />
      <main className="mt-16 pb-16 pt-6">
        <Container>
          {reason ? (
            <RegistrationUnavailable view={view} reason={reason} capacity={event.capacity} fill />
          ) : (
            <TeamRegistration view={view} whatsappChannelUrl={FCX_WHATSAPP_CHANNEL_URL} />
          )}
        </Container>
      </main>
      <Footer />
    </>
  );
}
