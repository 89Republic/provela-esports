'use client';

import * as React from 'react';
import { Check, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import type { DayButton } from 'react-day-picker';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import {
  calendarDateToDay,
  dayToCalendarDate,
  formatDay,
  formatRange,
  gmtDay,
  normalizeRange,
  presetOf,
  presetRange,
  rangeBetween,
  type DatePreset,
  type DayRange,
} from '@/lib/date-range';
import { cn } from '@/lib/utils';
import {
  controlCaptionClass,
  controlChevronClass,
  controlLinkClass,
  controlOptionClass,
  controlPanelClass,
  controlTriggerClass,
} from './styles';

const PRESETS: { id: DatePreset; label: string }[] = [
  { id: 'any', label: 'Any date' },
  { id: 'week', label: 'This week' },
  { id: 'month', label: 'This month' },
  { id: 'custom', label: 'Custom range' },
];

const WEEKDAY_LETTERS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

const navButtonClass =
  'inline-flex size-(--cell-size) select-none items-center justify-center text-body-copy outline-none transition-colors hover:bg-[#293342] hover:text-cold focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-provela aria-disabled:opacity-40';

/**
 * The shadcn calendar keeps its structure and behaviour; these replace only its look.
 * Range ends, the days between and today are drawn on the day button below, so the
 * cell-level styles the stock theme puts on them are switched off here.
 */
const calendarClassNames = {
  month: 'flex w-full flex-col gap-2',
  month_caption: 'flex h-(--cell-size) w-full items-center justify-center px-(--cell-size)',
  caption_label: 'select-none font-sans text-base font-semibold leading-[22px] text-cold',
  button_previous: navButtonClass,
  button_next: navButtonClass,
  weekdays: 'mb-1.5 flex h-6 items-center',
  weekday: 'flex-1 select-none font-mono text-[0.6875rem] font-normal leading-[14px] text-steel',
  week: 'mt-0.5 flex w-full',
  day: 'relative aspect-square h-full w-full select-none p-0 text-center',
  range_start: '',
  range_middle: '',
  range_end: '',
  today: '',
  outside: '',
};

/** One day. Built like shadcn's CalendarDayButton, which moves focus the same way. */
function DayCell({ className, day: _day, modifiers, ...props }: React.ComponentProps<typeof DayButton>) {
  const ref = React.useRef<HTMLButtonElement>(null);
  React.useEffect(() => {
    if (modifiers.focused) ref.current?.focus();
  }, [modifiers.focused]);

  // A first click alone is "selected" with no range yet; it is drawn as an end.
  const isEnd = modifiers.range_start || modifiers.range_end || (modifiers.selected && !modifiers.range_middle);
  const state = isEnd ? 'end' : modifiers.range_middle ? 'middle' : modifiers.preview ? 'preview' : undefined;

  return (
    <button
      ref={ref}
      type="button"
      data-range={state}
      data-outside={modifiers.outside || undefined}
      data-today={modifiers.today || undefined}
      className={cn(
        'relative flex aspect-square w-full min-w-(--cell-size) items-center justify-center font-sans text-sm font-medium leading-5 text-cold outline-none transition-colors duration-100 hover:bg-[#293342]',
        'focus-visible:z-10 focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-cold',
        'data-[outside=true]:text-steel',
        // Today carries a dot in the text colour, so it stays visible on a filled end.
        'data-[today=true]:after:absolute data-[today=true]:after:bottom-1.5 data-[today=true]:after:size-1 data-[today=true]:after:rounded-full data-[today=true]:after:bg-current',
        'data-[range=preview]:bg-provela-deep/60 data-[range=preview]:text-cold',
        'data-[range=middle]:bg-provela-deep data-[range=middle]:text-cold data-[range=middle]:hover:bg-[#0d3566]',
        'data-[range=end]:bg-provela data-[range=end]:text-void data-[range=end]:hover:bg-provela',
        className,
      )}
      {...props}
    />
  );
}

/**
 * The stock calendar declares its root and chevron inside its own render, so React sees
 * new components on every render and rebuilds the whole grid: the day under the pointer
 * is replaced mid-hover and its leave and click events are lost. Declared once here, they
 * take the stock ones' place and the grid stays mounted.
 */
const calendarComponents: React.ComponentProps<typeof Calendar>['components'] = {
  Root: ({ className, rootRef, ...props }) => (
    <div data-slot="calendar" ref={rootRef} className={className} {...props} />
  ),
  Chevron: ({ className, orientation, size: _size, disabled: _disabled, ...props }) => {
    const Icon = orientation === 'left' ? ChevronLeft : orientation === 'right' ? ChevronRight : ChevronDown;
    return <Icon className={cn('size-4', className)} {...props} />;
  },
  DayButton: DayCell,
};

type DateRangePanelProps = {
  value: DayRange;
  onChange: (range: DayRange) => void;
  /** Called after a quick choice, which needs nothing more from the user. */
  onDone?: () => void;
  /** The clock "today", "this week" and "this month" are read from. Set it to pin a state. */
  now?: Date;
  className?: string;
};

/**
 * Quick choices beside a calendar. A custom range takes two clicks and is applied on the
 * second, so there is no Apply button; leaving before the second click changes nothing.
 * Below 640 px the quick choices become one row above the calendar.
 */
export function DateRangePanel({ value, onChange, onDone, now, className }: DateRangePanelProps) {
  const clock = React.useMemo(() => now ?? new Date(), [now]);
  const today = gmtDay(clock);
  const committed = normalizeRange(value);
  const [start, setStart] = React.useState<string>();
  const [hovered, setHovered] = React.useState<string>();
  const [month, setMonth] = React.useState(() => dayToCalendarDate(committed.from ?? committed.to ?? today));
  const gridRef = React.useRef<HTMLDivElement>(null);

  const picking = start !== undefined;
  const preview = picking && hovered && hovered !== start ? rangeBetween(start, hovered) : undefined;
  const shown: DayRange = picking ? { from: start } : committed;
  const active: DatePreset = picking ? 'custom' : presetOf(committed, clock);
  const hasValue = picking || Boolean(committed.from || committed.to);

  const apply = (range: DayRange) => {
    setStart(undefined);
    setHovered(undefined);
    onChange(range);
  };

  const choose = (preset: DatePreset) => {
    if (preset === 'custom') {
      // The calendar is the custom range: hand it the keyboard.
      gridRef.current?.querySelector<HTMLElement>('td button[tabindex="0"]')?.focus();
      return;
    }
    const range: DayRange = preset === 'any' ? {} : presetRange(preset, clock);
    if (range.from) setMonth(dayToCalendarDate(range.from));
    apply(range);
    onDone?.();
  };

  const pick = (date: Date) => {
    const day = calendarDateToDay(date);
    if (start === undefined) setStart(day);
    else apply(rangeBetween(start, day));
  };

  const point = (date: Date) => {
    if (picking) setHovered(calendarDateToDay(date));
  };

  let caption = 'Pick a start date';
  if (picking) caption = preview ? `${formatDay(preview.from)} — ${formatDay(preview.to)}` : `${formatDay(start)} — end date`;
  else if (committed.from && committed.to) {
    caption =
      committed.from === committed.to
        ? formatDay(committed.from)
        : `${formatDay(committed.from)} — ${formatDay(committed.to)}`;
  } else if (committed.from) caption = `From ${formatDay(committed.from)}`;
  else if (committed.to) caption = `Until ${formatDay(committed.to)}`;

  return (
    <div className={cn('flex flex-col sm:flex-row', className)}>
      <div
        role="group"
        aria-label="Quick date ranges"
        className="flex border-b border-cold/10 sm:w-[184px] sm:shrink-0 sm:flex-col sm:border-b-0 sm:border-r sm:py-2"
      >
        {PRESETS.map((preset) => (
          <button
            key={preset.id}
            type="button"
            aria-pressed={active === preset.id}
            data-active={active === preset.id}
            onClick={() => choose(preset.id)}
            className={cn(
              controlOptionClass,
              // Phone: three equal tabs, the active one underlined. Wider: a list with a tick.
              'flex-1 justify-center border-b-2 border-transparent px-2 max-sm:data-[active=true]:border-provela max-sm:data-[active=true]:text-provela sm:flex-none sm:justify-between sm:border-b-0 sm:px-4',
              preset.id === 'custom' && 'hidden sm:flex',
            )}
          >
            {preset.label}
            {active === preset.id && <Check aria-hidden className="hidden size-4 shrink-0 text-provela sm:block" />}
          </button>
        ))}
      </div>

      <div ref={gridRef} className="px-4 pb-3 pt-3">
        <Calendar
          mode="range"
          selected={{ from: dayToCalendarDate(shown.from), to: dayToCalendarDate(shown.to) }}
          onSelect={(_range, date) => pick(date)}
          month={month}
          onMonthChange={setMonth}
          today={dayToCalendarDate(today)}
          weekStartsOn={1}
          fixedWeeks
          modifiers={{
            preview: preview && { from: dayToCalendarDate(preview.from) as Date, to: dayToCalendarDate(preview.to) as Date },
          }}
          onDayMouseEnter={point}
          onDayFocus={point}
          onDayMouseLeave={() => setHovered(undefined)}
          formatters={{ formatWeekdayName: (date) => WEEKDAY_LETTERS[date.getDay()] }}
          className="bg-transparent p-0 [--cell-size:--spacing(10)]"
          classNames={calendarClassNames}
          components={calendarComponents}
        />
        <div className="mt-4 flex h-11 items-center justify-between gap-3">
          <p aria-live="polite" className={cn(controlCaptionClass, 'min-w-0')}>
            {caption}
          </p>
          {hasValue && (
            <button type="button" onClick={() => apply({})} className={controlLinkClass}>
              Clear
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

type DateRangeFieldProps = {
  value: DayRange;
  onChange: (range: DayRange) => void;
  /** What the control filters, read out before its value. */
  label?: string;
  /** Shown while no day is set. */
  placeholder?: string;
  /** Draw the label above the control, as in the filter sheet, and fill the width. */
  showLabel?: boolean;
  /** Which edge of the control the panel lines up with. */
  align?: 'start' | 'end';
  now?: Date;
  defaultOpen?: boolean;
  className?: string;
};

/** The date filter: a pull-down in the family of the others that opens the range panel. */
export function DateRangeField({
  value,
  onChange,
  label = 'Date',
  placeholder = 'Any date',
  showLabel = false,
  align = 'end',
  now,
  defaultOpen = false,
  className,
}: DateRangeFieldProps) {
  const [open, setOpen] = React.useState(defaultOpen);
  const labelId = React.useId();
  const valueId = React.useId();
  const range = normalizeRange(value);
  const isSet = Boolean(range.from || range.to);
  const preset = presetOf(range, now);
  const text = preset === 'week' ? 'This week' : preset === 'month' ? 'This month' : formatRange(range, now);

  const control = (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          data-set={isSet}
          aria-labelledby={showLabel ? `${labelId} ${valueId}` : undefined}
          className={cn(controlTriggerClass, showLabel ? 'w-full' : className)}
        >
          <span className="min-w-0 truncate">
            {!showLabel && <span className="sr-only">{label}: </span>}
            {/* Read from the clock, which can tick over a week between the server and the browser. */}
            <span id={valueId} suppressHydrationWarning>
              {text || placeholder}
            </span>
          </span>
          <ChevronDown aria-hidden className={controlChevronClass} />
        </button>
      </PopoverTrigger>
      <PopoverContent
        align={align}
        sideOffset={4}
        collisionPadding={16}
        aria-label={`${label} range`}
        data-lenis-prevent
        className={cn(controlPanelClass, 'max-h-(--radix-popover-content-available-height) overflow-y-auto')}
      >
        <DateRangePanel value={range} onChange={onChange} onDone={() => setOpen(false)} now={now} />
      </PopoverContent>
    </Popover>
  );

  if (!showLabel) return control;
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <span id={labelId} className={controlCaptionClass}>
        {label}
      </span>
      {control}
    </div>
  );
}
