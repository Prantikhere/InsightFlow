
import type { SVGProps } from 'react';

export function InsightFlowLogo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 230 50" // Adjusted viewBox for longer text
      width="180" // Adjusted width for longer text
      height="38"
      aria-label="TCS InsightFlow Logo"
      {...props}
    >
      <defs>
        <linearGradient id="logoGradient" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="hsl(var(--primary))" />
          <stop offset="100%" stopColor="hsl(var(--accent))" />
        </linearGradient>
      </defs>
      <text
        x="50%"
        y="50%"
        fontFamily="Inter, sans-serif"
        fontSize="28" // Slightly reduced font size for longer text
        fontWeight="bold"
        fill="url(#logoGradient)"
        dominantBaseline="middle"
        textAnchor="middle"
        className="font-headline"
      >
        TCS InsightFlow
      </text>
    </svg>
  );
}
