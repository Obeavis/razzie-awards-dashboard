const drupelets = [
  [10, 7], [16, 7], [22, 7],
  [7, 13], [13, 13], [19, 13], [25, 13],
  [10, 19], [16, 19], [22, 19],
  [13, 25], [19, 25],
];

export function RaspberryMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={className} fill="currentColor">
      {drupelets.map(([cx, cy]) => (
        <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={2.8} />
      ))}
    </svg>
  );
}
