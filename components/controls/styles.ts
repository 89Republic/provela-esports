/**
 * Class strings shared by every custom control (pull-down, date range, filter sheet, form
 * fields), so they read as one family on every OS and browser. Three fills are not in the
 * theme yet and are written as the Figma styles they come from:
 *   #1d2531  Proposal/Surface/Raised  (a closed control, and the panel it opens)
 *   #293342  Proposal/Surface/Hover   (the row or day under the pointer)
 *   #0b1017  Proposal/Surface/Card    (a text input)
 *
 * None of them sets a cursor: the site's scope cursor hides the native pointer from the
 * root, and a control that set its own would bring the arrow back beside it.
 */

/** The closed control: 44 px tall, filled, with an accent hairline once it is open, set or focused. */
export const controlTriggerClass =
  'group inline-flex h-11 items-center justify-between gap-2 whitespace-nowrap border border-transparent bg-[#1d2531] px-[11px] font-sans text-sm font-medium leading-5 text-cold outline-none transition-colors hover:bg-[#293342] focus-visible:border-provela disabled:pointer-events-none disabled:opacity-40 aria-invalid:border-signal data-[placeholder]:text-steel data-[set=true]:border-provela data-[state=open]:border-provela';

/** The chevron inside a trigger; it turns over while the panel is open. */
export const controlChevronClass =
  'size-4 shrink-0 text-body-copy transition-transform duration-150 group-data-[state=open]:rotate-180';

/** The panel a control opens: square, hairline border, raised fill. */
export const controlPanelClass = 'w-auto rounded-none border border-cold/10 bg-[#1d2531] p-0 text-cold shadow-xl shadow-void/60';

/** How a panel arrives and leaves; the same motion for every control. */
export const controlPanelMotionClass =
  'data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[side=bottom]:slide-in-from-top-2 data-[side=top]:slide-in-from-bottom-2 motion-reduce:animate-none';

/** One 44 px row inside a panel. */
export const controlOptionClass =
  'flex h-11 items-center gap-3 px-4 text-left font-sans text-sm font-medium leading-5 text-cold outline-none transition-colors hover:bg-[#293342] focus-visible:bg-[#293342]';

/** A text action inside a panel ("Clear"). */
export const controlLinkClass =
  'inline-flex h-11 items-center font-sans text-sm font-semibold uppercase leading-5 tracking-[0.2em] text-provela outline-none transition-colors hover:text-provela/80 focus-visible:underline focus-visible:underline-offset-4 disabled:pointer-events-none disabled:opacity-40';

/** Small mono caps for captions and the labels above controls in a sheet. */
export const controlCaptionClass = 'font-mono text-[0.6875rem] uppercase leading-[14px] tracking-[0.18em] text-steel';

/** The label above a form field. */
export const controlLabelClass = 'font-sans text-sm font-medium leading-5 text-body-copy';

/** The message under a form field that failed its check. */
export const controlErrorClass = 'font-sans text-[0.8125rem] leading-[18px] text-signal';

const buttonBase =
  'inline-flex h-12 items-center justify-center gap-2 whitespace-nowrap px-5 font-sans text-[0.8125rem] font-semibold uppercase leading-4 tracking-[0.18em] outline-none transition-colors focus-visible:outline-solid focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-cold disabled:pointer-events-none disabled:opacity-40';

/** The one filled action in a sheet or form. */
export const controlPrimaryButtonClass = `${buttonBase} bg-provela text-void hover:bg-provela/85`;

/** The quieter action beside it. */
export const controlOutlineButtonClass = `${buttonBase} border border-provela text-provela hover:bg-provela/10`;
