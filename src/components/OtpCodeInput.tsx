import { useRef, type ChangeEvent } from 'react';

interface OtpCodeInputProps {
  value: string;
  onChange: (nextCode: string) => void;
  onComplete?: (fullCode: string) => void;
  disabled?: boolean;
  hasError?: boolean;
  label?: string;
}

const LENGTH = 6;

/**
 * One real input, six visual cells.
 * This keeps paste, autofill, screen readers, and mobile keyboards working
 * without asking people to tap six separate boxes.
 */
export function OtpCodeInput({
  value,
  onChange,
  onComplete,
  disabled = false,
  hasError = false,
  label = 'Six-digit pairing code',
}: OtpCodeInputProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const digits = Array.from({ length: LENGTH }, (_, index) => value[index] ?? '');
  const activeIndex = Math.min(value.length, LENGTH - 1);

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const next = event.target.value.replace(/\D/g, '').slice(0, LENGTH);
    onChange(next);
    if (next.length === LENGTH) {
      onComplete?.(next);
    }
  };

  return (
    <div
      className={`ks-otp ${hasError ? 'has-error' : ''}`}
      onClick={() => inputRef.current?.focus()}
    >
      <div className="ks-otp-cells" aria-hidden="true">
        {digits.map((digit, index) => {
          const isActive = !disabled && value.length < LENGTH && index === activeIndex;
          return (
            <span
              key={index}
              className={`ks-otp-cell ${isActive ? 'is-active' : ''} ${digit ? 'is-filled' : ''}`}
            >
              {digit}
            </span>
          );
        })}
      </div>

      <input
        ref={inputRef}
        className="ks-otp-input"
        type="text"
        inputMode="numeric"
        autoComplete="one-time-code"
        pattern="[0-9]*"
        maxLength={LENGTH}
        value={value}
        onChange={handleChange}
        disabled={disabled}
        aria-label={label}
        aria-invalid={hasError || undefined}
        spellCheck={false}
        autoCorrect="off"
        enterKeyHint="go"
      />
    </div>
  );
}
