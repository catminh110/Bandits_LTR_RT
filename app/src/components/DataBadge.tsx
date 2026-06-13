interface DataBadgeProps {
  value: string;
  label: string;
}

export default function DataBadge({ value, label }: DataBadgeProps) {
  return (
    <div>
      <div
        className="font-mono font-medium"
        style={{
          fontSize: 'clamp(28px, 3vw, 36px)',
          color: '#1B1F3B',
        }}
      >
        {value}
      </div>
      <div
        className="font-sans font-medium uppercase mt-1"
        style={{
          fontSize: '12px',
          letterSpacing: '0.08em',
          color: '#6B7084',
        }}
      >
        {label}
      </div>
    </div>
  );
}
