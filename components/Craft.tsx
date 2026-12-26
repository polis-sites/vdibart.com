import { CORAL, INK, SUN } from '@/lib/design/paint';

/** The winged craft from above, pointing right, drawn around 0,0. */
export function Craft() {
  return (
    <g stroke={INK} strokeWidth="2.5" strokeLinejoin="round">
      <path d="M4-3-16-24-20-5Z" fill={SUN} />
      <path d="M4 3-16 24-20 5Z" fill={SUN} />
      <path d="M27 0-6-8-20 0-6 8Z" fill="#fffef9" />
      <path d="M10 0-4-4-10 0-4 4Z" fill={CORAL} />
    </g>
  );
}
