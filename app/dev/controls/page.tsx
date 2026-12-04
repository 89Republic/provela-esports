import { notFound } from 'next/navigation';
import { ControlsPreview } from './preview';

export const metadata = { title: 'Controls preview', robots: { index: false } };

/**
 * Development-only gallery of the custom controls in every state, for checking them at
 * 390, 768 and 1440 px. Not served in production.
 */
export default function ControlsPreviewPage() {
  if (process.env.NODE_ENV === 'production') notFound();
  return <ControlsPreview />;
}
