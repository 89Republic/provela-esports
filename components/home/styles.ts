/**
 * Type and line roles for the front page (Figma "Homepage — variants", variant B). One
 * family at three weights: Regular for reading, Medium for links and values, SemiBold for
 * headings and figures. The only monospace on the page is the prize plate's own label.
 *
 * Each constant is one Figma text style, named in its comment.
 */

/** Heading/Item 20/26: section titles, and the lead story's headline. */
export const sectionTitleClass = 'font-sans text-xl font-semibold leading-6.5 tracking-normal text-cold';

/** Heading/Card 16/22: the one heading inside a block (a pairing, an event, a team). */
export const itemTitleClass = 'font-sans text-base font-semibold leading-5.5 tracking-normal text-cold';

/** Reading/Body 16/24: row titles and sentences. Colour is set where it is used. */
export const bodyClass = 'font-sans text-base font-normal leading-6 tracking-normal';

/** Reading/Meta 13/18: the quiet line under or beside a title, and list labels. */
export const metaClass = 'font-sans text-[0.8125rem] font-normal leading-4.5 tracking-normal text-steel';

/** Control/Value 16/22: the value at the trailing edge of a fact row. */
export const valueClass = 'font-sans text-base font-medium leading-5.5 text-cold';

/** Figure/Score 28/32: a kick-off time or a score, in figures that line up. */
export const figureClass = 'font-sans text-[1.75rem] font-semibold leading-8 tabular-nums text-cold';

/**
 * "ALL NEWS →" at the trailing edge of a section's header: the button face (13/16
 * SemiBold caps, tracked) in the accent, with an arrow. The hit area reaches past the text.
 */
export const sectionLinkClass =
  'group/link relative inline-flex shrink-0 items-center gap-1.5 font-sans text-[0.8125rem] font-semibold uppercase leading-4 tracking-[0.18em] text-provela outline-none transition-colors after:absolute after:-inset-x-2 after:-inset-y-3 hover:text-cold focus-visible:underline focus-visible:underline-offset-4';

/** The arrow in a section link: it steps forward under the pointer. */
export const sectionLinkArrowClass =
  'size-4 shrink-0 transition-transform duration-200 ease-out fine:group-hover/link:translate-x-1 motion-reduce:transition-none';

/** The 1 px line between rows and blocks. */
export const hairlineClass = 'border-cold/10';

/** Keyboard focus for a row or tile that is a link. */
export const focusRingClass =
  'outline-none focus-visible:outline-solid focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-cold';

/** A row title that is a link turns to the accent under the pointer. */
export const rowHoverClass = 'transition-colors group-hover:text-provela';

/**
 * Desktop micro-interactions. All of them gate on a hovering pointer (`fine:`), so a phone
 * never shows a hover state stuck after a tap, and none of them moves layout.
 */

/** A link row draws an accent line along its hairline, from the leading edge. */
export const rowUnderlineClass =
  'relative after:pointer-events-none after:absolute after:inset-x-0 after:-bottom-px after:h-px after:origin-left after:scale-x-0 after:bg-provela after:transition-transform after:duration-300 after:ease-out fine:hover:after:scale-x-100 motion-reduce:after:transition-none';

/** The filled action: one light band crosses it, on the same slant as the prize plate's sheen. */
export const filledButtonFxClass =
  'relative overflow-hidden before:pointer-events-none before:absolute before:inset-y-0 before:left-0 before:w-1/3 before:-translate-x-[160%] before:-skew-x-[20deg] before:bg-white/30 before:transition-transform before:duration-500 before:ease-out fine:hover:before:translate-x-[460%] motion-reduce:before:hidden';

/** The outlined action fills with the accent from its leading edge, and its label turns dark. */
export const outlineButtonFxClass =
  'relative isolate overflow-hidden before:pointer-events-none before:absolute before:inset-0 before:-z-10 before:origin-left before:scale-x-0 before:bg-provela before:transition-transform before:duration-300 before:ease-out fine:hover:text-void fine:hover:before:scale-x-100 motion-reduce:before:transition-none';
