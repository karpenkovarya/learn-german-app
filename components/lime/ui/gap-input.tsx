'use client';

import {Input as InputPrimitive} from '@base-ui/react/input';
import {mergeClass} from '@/lib/lime/utils';

// A blank to fill inside running text. It takes the size of the text around it, sits on the baseline,
// grows with what is typed, and shows an underline that turns olive on focus.

type GapInputProps = InputPrimitive.Props;

function GapInput({className, type = 'text', ...props}: GapInputProps) {
  return (
    <InputPrimitive
      data-slot="gap-input"
      type={type}
      className={mergeClass(
        ['mx-0.5 inline-block field-sizing-content min-w-16 max-w-full rounded-sm border-0 border-b-2 border-line-strong bg-field px-1',
        'text-center align-baseline text-fg focus-visible:border-accent-line focus-visible:outline-offset-0'],
        className,
      )}
      {...props}
    />
  );
}

export {GapInput, type GapInputProps};
