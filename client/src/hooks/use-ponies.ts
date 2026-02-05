import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, type InsertPony } from "@shared/routes";

// Using a fixed ID for the single player pony concept mentioned in requirements
const PLAYER_PONY_ID = 1;

export function usePony() {
  return useQuery({
    queryKey: [api.ponies.get.path, PLAYER_PONY_ID],
    queryFn: async () => {
      // First try to get the pony
      const res = await fetch(api.ponies.get.path.replace(":id", String(PLAYER_PONY_ID)), { 
        credentials: "include" 
      });
      
      if (res.status === 404) {
        // If it doesn't exist, we create the initial pony automatically
        // This handles the "first load" experience
        const createRes = await fetch(api.ponies.create.path, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: "Sparkles",
            x: 50,
            y: 50,
            color: "purple"
          }),
          credentials: "include"
        });
        if (!createRes.ok) throw new Error("Failed to initialize pony");
        return api.ponies.create.responses[201].parse(await createRes.json());
      }

      if (!res.ok) throw new Error("Failed to fetch pony");
      return api.ponies.get.responses[200].parse(await res.json());
    },
    // Poll frequently for multiplayer feel even if single player for now (prepares for future)
    refetchInterval: 1000, 
  });
}

export function useUpdatePony() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (updates: Partial<InsertPony>) => {
      const res = await fetch(api.ponies.update.path.replace(":id", String(PLAYER_PONY_ID)), {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
        credentials: "include",
      });
      
      if (!res.ok) throw new Error("Failed to update pony");
      return api.ponies.update.responses[200].parse(await res.json());
    },
    // Optimistic update could go here, but for simplicity we'll just invalidate
    onSuccess: (data) => {
      queryClient.setQueryData([api.ponies.get.path, PLAYER_PONY_ID], data);
    },
  });
}
