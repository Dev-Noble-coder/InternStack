"use client";

import { MutationCache, QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";
import { AuthProvider } from "./components/AuthProvider";
import { METRICS_KEYS } from "./hooks/useMetrics";

export default function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(() => {
    const client: QueryClient = new QueryClient({
      defaultOptions: {
        queries: {
          staleTime: 60 * 1000,
        },
      },
      // Any successful change (an admin accepting or approving, a student applying or
      // withdrawing…) can move a dashboard number. The backend clears its metrics cache on those
      // writes; this marks ours stale too, so only the metrics on screen refetch, right away.
      mutationCache: new MutationCache({
        onSuccess: () => {
          void client.invalidateQueries({ queryKey: METRICS_KEYS.all });
        },
      }),
    });
    return client;
  });

  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>{children}</AuthProvider>
    </QueryClientProvider>
  );
}
