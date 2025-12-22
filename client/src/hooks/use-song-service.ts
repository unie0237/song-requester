import { useQuery, useMutation } from "@tanstack/react-query";
import { api } from "@shared/routes";

// Type definitions based on the backend description
interface RangeResponse {
  min: number;
  max: number;
}

// Hook to fetch the song range
export function useSongRange() {
  return useQuery({
    queryKey: [api.range.path],
    queryFn: async () => {
      const res = await fetch(api.range.path);
      if (!res.ok) throw new Error("Failed to fetch range");
      return (await res.json()) as RangeResponse;
    },
  });
}

// Hook to fetch the help text
export function useHelpText() {
  return useQuery({
    queryKey: [api.help.path],
    queryFn: async () => {
      const res = await fetch(api.help.path);
      if (!res.ok) throw new Error("Failed to fetch help");
      return await res.text();
    },
  });
}

// Hook to test the song request endpoint
// This is a mutation because we want to trigger it manually
export function useTestSong() {
  return useMutation({
    mutationFn: async (text: string) => {
      // Use URLSearchParams to properly encode the query param
      const params = new URLSearchParams({ text });
      const res = await fetch(`/song?${params.toString()}`);
      
      // The requirement says it returns plain text
      const data = await res.text();
      
      if (!res.ok) {
        throw new Error(data || "Request failed");
      }
      
      return data;
    },
  });
}
