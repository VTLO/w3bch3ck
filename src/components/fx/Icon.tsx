/* Thin line icons drawn inside a circle, in the style of the feature cards. */
const P: Record<string, string> = {
  dns: 'M4 7h16M4 12h16M4 17h16M8 7v10M16 7v10',
  pin: 'M12 21s-6-5.6-6-10a6 6 0 0 1 12 0c0 4.4-6 10-6 10zM12 13a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
  port: 'M4 5h16v10H4zM8 19h8M12 15v4M7 9h2M11 9h2M15 9h2',
  lock: 'M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3M12 14.5v2.5',
  shield: 'M12 3l7 3v6c0 4-3 7-7 9-4-2-7-5-7-9V6z M9 12l2 2 4-4',
  alert: 'M12 4l9 16H3zM12 10v4M12 17v.5',
  gauge: 'M4 16a8 8 0 1 1 16 0M12 16l4-5M12 16v.1',
  route: 'M5 19c0-7 14-7 14-14M5 19h.1M19 5h.1M9 19h10M5 5h6',
  leaf: 'M5 19c0-8 6-14 14-14 0 8-6 14-14 14zM5 19l7-7',
  cookie: 'M12 3a9 9 0 1 0 9 9 3 3 0 0 1-3-3 3 3 0 0 1-3-3 3 3 0 0 1-3-3zM9 10h.1M14 15h.1M8 15h.1',
  tag: 'M3 12V4h8l10 10-8 8zM7.5 7.5h.1',
  stack: 'M12 3l9 5-9 5-9-5zM3 13l9 5 9-5',
  phone: 'M8 3h8v18H8zM11 18h2',
  desktop: 'M3 5h18v11H3zM8 20h8M12 16v4',
  box: 'M12 3l8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9',
  code: 'M8 8l-4 4 4 4M16 8l4 4-4 4M14 5l-4 14',
  github: 'M9 19c-4 1.3-4-2-6-2.5M15 21v-3.5a3 3 0 0 0-.9-2.4c3-.3 6-1.5 6-6.5a5 5 0 0 0-1.4-3.5 4.7 4.7 0 0 0-.1-3.5s-1.1-.3-3.6 1.4a12.5 12.5 0 0 0-6.5 0C6 1.3 4.9 1.6 4.9 1.6a4.7 4.7 0 0 0-.1 3.5A5 5 0 0 0 3.4 8.6c0 5 3 6.2 6 6.5a3 3 0 0 0-.9 2.4V21',
  radar: 'M12 12m-8 0a8 8 0 1 0 16 0a8 8 0 1 0-16 0M12 12m-4 0a4 4 0 1 0 8 0a4 4 0 1 0-8 0M12 12l5-5',
};

const Icon = ({ name, size = 56, ring = true }: { name: keyof typeof P | string; size?: number; ring?: boolean }) => (
  <svg width={size} height={size} viewBox="0 0 56 56" aria-hidden="true" className="ico">
    {ring && <circle cx="28" cy="28" r="26" fill="none" stroke="currentColor" strokeOpacity=".35" />}
    <g transform="translate(16 16)" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
      <path d={P[name] || P.radar} />
    </g>
  </svg>
);

export default Icon;
