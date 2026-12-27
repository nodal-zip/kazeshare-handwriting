interface CodeDisplayProps {
  code: string;
  expired?: boolean;
  size?: 'default' | 'large';
}

export function CodeDisplay({ code, expired = false, size = 'default' }: CodeDisplayProps) {
  const digits = Array.from({ length: 6 }, (_, index) => code[index] ?? '·');
  const label = `Pairing code ${digits.join(' ')}${expired ? ', expired' : ''}`;

  return (
    <div
      className={`ks-code-cells ${expired ? 'ks-code-cells--expired' : ''}`}
      role="img"
      aria-label={label}
    >
      {digits.map((digit, index) => (
        <span
          key={index}
          className="ks-code-cell"
          style={size === 'large' ? { height: 58, fontSize: '1.625rem' } : undefined}
          aria-hidden="true"
        >
          {digit}
        </span>
      ))}
    </div>
  );
}
