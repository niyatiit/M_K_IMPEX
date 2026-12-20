export default function LoadingSpinner({ label = "Loading...", hint }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
      <div className="relative h-12 w-12">
        <div className="absolute inset-0 rounded-full border-4 border-mk-light" />
        <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-mk-blue border-r-mk-navy animate-spin" />
      </div>
      <p className="mt-4 text-sm font-semibold text-mk-navy">{label}</p>
      {hint && <p className="mt-1 text-xs text-mk-muted max-w-xs">{hint}</p>}
    </div>
  );
}
