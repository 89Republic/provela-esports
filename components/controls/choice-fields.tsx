'use client';

import * as React from 'react';
import * as CheckboxPrimitive from '@radix-ui/react-checkbox';
import * as RadioGroupPrimitive from '@radix-ui/react-radio-group';
import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import { controlErrorClass, controlLabelClass } from './styles';

// A 20 px mark inside a 28 px frame, on a row at least 44 px tall so it is easy to hit.
const rowClass = 'flex min-h-11 items-center gap-2 font-sans text-base leading-6 text-body-copy';

const markClass =
  'm-1 flex size-5 shrink-0 items-center justify-center border border-steel text-void outline-none transition-colors hover:border-cold focus-visible:outline-solid focus-visible:outline-1 focus-visible:outline-offset-[3px] focus-visible:outline-provela disabled:pointer-events-none disabled:opacity-40 aria-invalid:border-signal data-[state=checked]:border-provela';

type CheckboxFieldProps = {
  /** The text beside the box. It can hold a link ("We have read the rules"). */
  label: React.ReactNode;
  checked: boolean;
  onChange: (checked: boolean) => void;
  /** Shown under the row, and marks the box as failed. */
  error?: string;
  disabled?: boolean;
  name?: string;
  /** The box itself, so a form can move focus to it when it is the first thing wrong. */
  ref?: React.Ref<HTMLButtonElement>;
  className?: string;
};

/** A square checkbox; Radix Checkbox underneath, so Space toggles it and forms can read it. */
export function CheckboxField({ label, checked, onChange, error, disabled, name, ref, className }: CheckboxFieldProps) {
  const errorId = React.useId();
  return (
    <div className={className}>
      <label className={rowClass}>
        <CheckboxPrimitive.Root
          ref={ref}
          checked={checked}
          onCheckedChange={(next) => onChange(next === true)}
          disabled={disabled}
          name={name}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          className={cn(markClass, 'data-[state=checked]:bg-provela')}
        >
          <CheckboxPrimitive.Indicator className="flex items-center justify-center">
            <Check aria-hidden className="size-3.5" strokeWidth={3} />
          </CheckboxPrimitive.Indicator>
        </CheckboxPrimitive.Root>
        <span>{label}</span>
      </label>
      {error && (
        <p id={errorId} className={cn(controlErrorClass, 'mt-0.5')}>
          {error}
        </p>
      )}
    </div>
  );
}

type RadioFieldProps = {
  /** What the group chooses ("Platform"). Shown above it unless `hideLabel` is set. */
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string; disabled?: boolean }[];
  hideLabel?: boolean;
  /** Lay the choices out in a row, wrapping when they run out of room. */
  inline?: boolean;
  error?: string;
  name?: string;
  className?: string;
};

/** A group of round choices; Radix Radio Group underneath, so the arrow keys move between them. */
export function RadioField({ label, value, onChange, options, hideLabel, inline, error, name, className }: RadioFieldProps) {
  const labelId = React.useId();
  const errorId = React.useId();
  return (
    <div className={cn('flex flex-col gap-0.5', className)}>
      <span id={labelId} className={hideLabel ? 'sr-only' : controlLabelClass}>
        {label}
      </span>
      <RadioGroupPrimitive.Root
        value={value}
        onValueChange={onChange}
        name={name}
        aria-labelledby={labelId}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        className={cn('flex', inline ? 'flex-wrap gap-x-6' : 'flex-col')}
      >
        {options.map((option) => (
          <label key={option.value} className={rowClass}>
            <RadioGroupPrimitive.Item
              value={option.value}
              disabled={option.disabled}
              aria-invalid={error ? true : undefined}
              className={cn(markClass, 'rounded-full')}
            >
              <RadioGroupPrimitive.Indicator className="size-2.5 rounded-full bg-provela" />
            </RadioGroupPrimitive.Item>
            <span>{option.label}</span>
          </label>
        ))}
      </RadioGroupPrimitive.Root>
      {error && (
        <p id={errorId} className={controlErrorClass}>
          {error}
        </p>
      )}
    </div>
  );
}
