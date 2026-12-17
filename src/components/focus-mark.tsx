/** Small solid square marking a focus item. Text alternative for screen readers. */
export function FocusMark() {
  return (
    <span className="inline-flex items-center" title="Fokus">
      <span aria-hidden="true" className="inline-block size-2 rounded-full bg-signal" />
      <span className="sr-only">Fokus</span>
    </span>
  );
}
