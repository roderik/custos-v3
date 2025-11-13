import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { orpc } from "@/orpc/client";

export function getContext() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        // Only refetch on window focus in production to reduce development noise
        refetchOnWindowFocus: process.env.NODE_ENV === "production",

        // Disable background refetching to conserve resources
        refetchIntervalInBackground: false,

        // Offline-first strategy for better UX when network is unreliable
        networkMode: "offlineFirst",
        structuralSharing: true,
        retry: (failureCount, error) => {
          const queryError = error as { code?: string; status?: number };
          if (queryError.status && queryError.status >= 400 && queryError.status < 500 && queryError.status !== 408) {
            return false;
          }
          return failureCount < 3;
        },
        retryDelay: 1000,
        gcTime: import.meta.env.SSR
          ? 1000 * 60 * 5 // 5 minutes, balanced to allow reasonable caching while reducing memory consumption
          : 1000 * 60 * 60 * 24, // 24 hours,
        staleTime: 1000 * 60 * 5, // 5 minutes
        refetchOnMount: (query) => {
          // Always refetch if invalidated
          if (query.state.isInvalidated) {
            return true;
          }
          // Otherwise, only refetch if this is the first fetch
          return query.state.dataUpdateCount === 0;
        },
      },
    },
  });

  return {
    queryClient,
    orpc,
  };
}

export function Provider({ children, queryClient }: { children: React.ReactNode; queryClient: QueryClient }) {
  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}
