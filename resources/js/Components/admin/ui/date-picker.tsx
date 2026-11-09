import { forwardRef, type InputHTMLAttributes } from 'react';
import { Input } from './input';

export type DatePickerMode = 'date' | 'datetime-local' | 'time';

export type DatePickerProps = Omit<
    InputHTMLAttributes<HTMLInputElement>,
    'type'
> & {
    mode?: DatePickerMode;
};

/**
 * Native date control. The submitted value stays a browser date string
 * (`YYYY-MM-DD` or `YYYY-MM-DDTHH:mm`), which the existing Laravel date
 * rules already accept. No extra calendar library.
 */
export const DatePicker = forwardRef<HTMLInputElement, DatePickerProps>(
    function DatePicker({ mode = 'date', ...props }, ref) {
        return <Input ref={ref} type={mode} {...props} />;
    },
);
