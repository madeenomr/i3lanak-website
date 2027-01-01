export default function Toggle({
  checked,
  onChange,
  label,
  disabled,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className="group relative inline-flex h-[56px] w-[80px] shrink-0 items-center justify-center disabled:opacity-50"
    >
      <span
        className={`relative h-[36px] w-[64px] rounded-full border transition-colors duration-200 ${
          checked
            ? "border-[color-mix(in_srgb,var(--c-mint),black_15%)] bg-mint"
            : "border-navy/20 bg-[color-mix(in_srgb,var(--c-navy)_14%,white)]"
        }`}
      >
        <span
          className={`absolute top-[3px] left-[3px] size-[28px] rounded-full bg-white shadow-[0_2px_4px_rgba(14,26,74,.3)] transition-transform duration-200 ${
            checked ? "translate-x-[28px]" : ""
          }`}
        />
      </span>
    </button>
  );
}
