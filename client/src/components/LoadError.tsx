import { RotateCcw } from "lucide-react";

/** Shown when data could not be loaded (not when it is missing). */
export default function LoadError({ onRetry, retrying }: { onRetry: () => void; retrying?: boolean }) {
  return (
    <div className="sheet mt-4 flex flex-col items-start gap-5 p-7 md:p-10" role="alert">
      <p className="display text-[26px] md:text-[34px]">This page didn't load.</p>
      <button type="button" onClick={onRetry} disabled={retrying} className="btn btn-cobalt">
        <RotateCcw className="size-5" aria-hidden="true" />
        {retrying ? "Loading…" : "Try again"}
      </button>
    </div>
  );
}
