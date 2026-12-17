"use client";

import { useQuery } from "@tanstack/react-query";
import { AthleteDashboardView } from "./view";
import { getAthleteDashboard } from "./actions";

export function AthleteDashboard({
  athleteId,
  name,
}: {
  athleteId: string;
  name: string;
}) {
  const query = useQuery({
    queryKey: ["athlete-dashboard", athleteId],
    queryFn: getAthleteDashboard,
    staleTime: 0,
    gcTime: 0,
    refetchInterval: 60_000,
  });
  if (query.isPending)
    return <AthleteDashboardView name={name} state={{ kind: "loading" }} />;
  if (query.isError)
    return (
      <AthleteDashboardView
        name={name}
        state={{ kind: "error", retry: () => void query.refetch() }}
      />
    );
  return (
    <AthleteDashboardView
      name={name}
      state={{ kind: "ready", data: query.data }}
    />
  );
}
