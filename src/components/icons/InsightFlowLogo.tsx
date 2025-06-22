
import type { SVGProps } from 'react';

export function InsightFlowLogo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 200 50" // Adjusted viewBox for the new name
      width="160" // Adjusted width for the new name
      height="38"
      aria-label="Clarity Nexus Logo"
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
        fontSize="28"
        fontWeight="bold"
        fill="url(#logoGradient)"
        dominantBaseline="middle"
        textAnchor="middle"
        className="font-headline"
      >
        Clarity Nexus
      </text>
    </svg>
  );
}
