export function FormError({ message }: { message: string | null }) {
  return (
    <p role="alert" aria-live="polite" className="min-h-5 text-sm text-signal">
      {message}
    </p>
  );
}
