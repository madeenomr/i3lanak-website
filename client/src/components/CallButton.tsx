import { brand } from "@shared/brand.config";
import { Link } from "wouter";
import { useMyCall } from "@/lib/hooks";

export default function CallButton({
  onBook,
  className = "",
  style,
}: {
  onBook: () => void;
  className?: string;
  style?: React.CSSProperties;
}) {
  const { call } = useMyCall();
  if (call) {
    return (
      <Link
        href={`/r/${call.token}`}
        className={`btn btn-mint btn-lg text-[26px] md:text-[30px] ${className}`}
        style={style}
      >
        {call.status === "confirmed" ? "Call confirmed ✓" : "Requested ✓"}
      </Link>
    );
  }
  return (
    <button type="button" onClick={onBook} className={`btn btn-mustard btn-lg ${className}`} style={style}>
      Book a {brand.call.minutes}-min call
    </button>
  );
}
