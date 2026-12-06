/** Original four-pane Nostalgia OS mark (replaces the old trademarked logo). */
export function OsMark({ size = 18 }: { size?: number }) {
  return (
    <svg className="os-mark" width={size} height={size} viewBox="0 0 16 16" aria-hidden="true">
      <rect x="1" y="1" width="6" height="6" fill="#ff6fb5" />
      <rect x="9" y="1" width="6" height="6" fill="#6fd36f" />
      <rect x="1" y="9" width="6" height="6" fill="#66a8ff" />
      <rect x="9" y="9" width="6" height="6" fill="#ffd35c" />
    </svg>
  );
}
