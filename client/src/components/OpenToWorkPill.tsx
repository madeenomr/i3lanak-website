import { trpc } from "@/lib/trpc";

/** Mint "Open to work" pill. Follows the switch in /admin → Status. */
export function useSiteStatus() {
  const q = trpc.site.get.useQuery(undefined, { staleTime: 60_000 });
  return {
    /** Nothing is shown until the real setting has loaded. */
    loading: !q.data,
    openToWork: q.data?.openToWork ?? false,
    note: q.data?.availabilityNote ?? "",
  };
}

export default function OpenToWorkPill({ className = "" }: { className?: string }) {
  const { openToWork, loading } = useSiteStatus();
  return (
    <span
      className={`open-pill ${openToWork ? "" : "is-off"} ${loading ? "opacity-0" : "opacity-100"} transition-opacity ${className}`}
    >
      {openToWork ? "Open to work" : "Not looking right now"}
    </span>
  );
}
