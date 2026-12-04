import { notFound } from 'next/navigation';
import { FormsPreview } from './preview';

export const metadata = { title: 'Forms preview', robots: { index: false } };

/**
 * Development-only gallery of the registration form in every state: empty, checked,
 * sending, received, failed, and the four reasons it is not offered. The demo events are
 * all in the past, so the real page can only show "closed" without this. Nothing here is
 * sent anywhere. Not served in production.
 */
export default function FormsPreviewPage() {
  if (process.env.NODE_ENV === 'production') notFound();
  return <FormsPreview />;
}
