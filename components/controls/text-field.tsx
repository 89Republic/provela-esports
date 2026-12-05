import * as React from 'react';
import { cn } from '@/lib/utils';
import { controlErrorClass, controlLabelClass } from './styles';

type TextFieldProps = Omit<React.ComponentProps<'input'>, 'className'> & {
  label: string;
  /** A line of help under the input. An error takes its place. */
  hint?: string;
  /** Shown under the input, and turns its border red. */
  error?: string;
  className?: string;
};

/**
 * A 48 px text input with its label above and its hint or error below. Every other input
 * prop (type, placeholder, autoComplete, a form library's ref and handlers) passes straight through.
 */
export function TextField({ label, hint, error, id, className, ...props }: TextFieldProps) {
  const generatedId = React.useId();
  const inputId = id ?? generatedId;
  const noteId = `${inputId}-note`;
  const note = error || hint;

  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <label htmlFor={inputId} className={controlLabelClass}>
        {label}
      </label>
      <input
        id={inputId}
        aria-invalid={error ? true : undefined}
        aria-describedby={note ? noteId : undefined}
        className="h-12 w-full min-w-0 rounded-none border border-cold/10 bg-[#0b1017] px-3.5 font-sans text-base leading-6 text-cold outline-none transition-colors placeholder:text-steel hover:border-cold/25 focus:border-provela disabled:pointer-events-none disabled:opacity-40 aria-invalid:border-signal"
        {...props}
      />
      {note && (
        <p id={noteId} className={error ? controlErrorClass : 'font-sans text-[0.8125rem] leading-[18px] text-steel'}>
          {note}
        </p>
      )}
    </div>
  );
}
