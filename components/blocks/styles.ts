/**
 * Shared Audit v2 class strings, so every block (and Developer A's pages) draws
 * buttons, labels and boxes the same way without adding styles.
 */

/** Small mono caps: eyebrows, fact labels, dates ("FRI 5 JUN"). */
export const monoLabelClass = 'font-mono text-[0.6875rem] uppercase leading-4 tracking-[0.18em] text-steel';

/** The square, hairline-bordered box every plate and panel sits in. */
export const boxClass = 'border border-cold/10 bg-abyss/60';

const buttonBase =
  'inline-flex min-h-11 items-center justify-center gap-2 px-5 font-mono text-xs font-semibold uppercase tracking-[0.18em] transition-colors md:min-h-10';

/** The one primary action in a block (Watch live, Register team). */
export const primaryButtonClass = `${buttonBase} bg-provela text-void hover:bg-provela/85`;

/** Secondary actions (Meet the teams, Show earlier results, Watch in a row). */
export const outlineButtonClass = `${buttonBase} border border-provela text-provela hover:bg-provela/10`;

/** "ALL RESULTS →" style text link. */
export const arrowLinkClass =
  'inline-flex min-h-11 items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-[0.18em] text-provela transition-colors hover:text-provela/80 md:min-h-0';
