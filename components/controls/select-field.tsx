'use client';

import * as React from 'react';
import * as SelectPrimitive from '@radix-ui/react-select';
import { Check, ChevronDown, ChevronUp } from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  controlCaptionClass,
  controlChevronClass,
  controlPanelClass,
  controlPanelMotionClass,
  controlTriggerClass,
} from './styles';

export type SelectOption = { value: string; label: string; disabled?: boolean };

/** Radix keeps the empty string for "nothing chosen", so the "all" row needs a value of its own. */
const ALL = '__all__';

// The row under the pointer and the row the arrow keys are on are both "highlighted";
// the accent hairline is added only when the keyboard put it there.
const itemClass =
  'relative flex h-11 w-full select-none items-center justify-between gap-3 px-4 font-sans text-sm font-medium leading-5 text-cold outline-none focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-provela data-[disabled]:pointer-events-none data-[disabled]:opacity-40 data-[highlighted]:bg-[#293342]';

const scrollButtonClass = 'flex h-6 items-center justify-center text-body-copy';

type SelectFieldProps = {
  /** The chosen option's value; '' when nothing is chosen. */
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  /** What the control chooses ("Team"). Read out before the value, or shown above it. */
  label: string;
  /** A first row that clears the choice ("All teams"). Leave out when a choice is required. */
  allLabel?: string;
  /** Shown while nothing is chosen and there is no "all" row. */
  placeholder?: string;
  /** Draw the label above the control, as in the filter sheet, and fill the width. */
  showLabel?: boolean;
  disabled?: boolean;
  invalid?: boolean;
  /** Which edge of the control the list lines up with. */
  align?: 'start' | 'end';
  name?: string;
  className?: string;
};

/**
 * A pull-down that looks the same on every OS and browser. The behaviour is Radix Select,
 * the engine under shadcn's select: arrow keys, type to jump, Escape, and its own list on
 * phones, never the system picker.
 */
export function SelectField({
  value,
  onChange,
  options,
  label,
  allLabel,
  placeholder,
  showLabel = false,
  disabled,
  invalid,
  align = 'start',
  name,
  className,
}: SelectFieldProps) {
  const labelId = React.useId();
  const rows = allLabel ? [{ value: ALL, label: allLabel }, ...options] : options;

  const control = (
    <SelectPrimitive.Root
      value={allLabel ? value || ALL : value}
      onValueChange={(next) => onChange(next === ALL ? '' : next)}
      disabled={disabled}
      name={name}
    >
      <SelectPrimitive.Trigger
        aria-labelledby={showLabel ? labelId : undefined}
        aria-invalid={invalid || undefined}
        data-set={value !== ''}
        className={cn(controlTriggerClass, showLabel ? 'w-full' : className)}
      >
        <span className="min-w-0 truncate">
          {!showLabel && <span className="sr-only">{label}: </span>}
          <SelectPrimitive.Value placeholder={placeholder} />
        </span>
        <SelectPrimitive.Icon asChild>
          <ChevronDown aria-hidden className={controlChevronClass} />
        </SelectPrimitive.Icon>
      </SelectPrimitive.Trigger>

      <SelectPrimitive.Portal>
        <SelectPrimitive.Content
          position="popper"
          align={align}
          sideOffset={4}
          collisionPadding={16}
          className={cn(
            controlPanelClass,
            controlPanelMotionClass,
            'relative z-50 max-h-(--radix-select-content-available-height) min-w-[max(220px,var(--radix-select-trigger-width))] origin-(--radix-select-content-transform-origin) overflow-hidden',
          )}
        >
          <SelectPrimitive.ScrollUpButton className={scrollButtonClass}>
            <ChevronUp aria-hidden className="size-4" />
          </SelectPrimitive.ScrollUpButton>
          <SelectPrimitive.Viewport data-lenis-prevent className="py-2">
            {rows.map((option) => (
              <SelectPrimitive.Item
                key={option.value}
                value={option.value}
                disabled={'disabled' in option ? option.disabled : false}
                className={itemClass}
              >
                <SelectPrimitive.ItemText>{option.label}</SelectPrimitive.ItemText>
                <SelectPrimitive.ItemIndicator>
                  <Check aria-hidden className="size-4 shrink-0 text-provela" />
                </SelectPrimitive.ItemIndicator>
              </SelectPrimitive.Item>
            ))}
          </SelectPrimitive.Viewport>
          <SelectPrimitive.ScrollDownButton className={scrollButtonClass}>
            <ChevronDown aria-hidden className="size-4" />
          </SelectPrimitive.ScrollDownButton>
        </SelectPrimitive.Content>
      </SelectPrimitive.Portal>
    </SelectPrimitive.Root>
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
