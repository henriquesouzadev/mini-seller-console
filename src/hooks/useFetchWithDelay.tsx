import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Lead } from "../components/LeadList";
import { fetchWithDelay } from "../helpers/fetchWithDelay";

export function useFetchLeads() {
  const queryClient = useQueryClient();

  const query = useQuery<Lead[] | []>({
    queryKey: ["leads"],
    queryFn: () =>
      fetchWithDelay<Lead[]>({
        url: "http://localhost:3001/leads",
        delayMs: 2000,
      }),
    refetchOnWindowFocus: false,
    placeholderData: [],
  });

  const mutation = useMutation({
    mutationFn: async (data: { id: number; email: string; status: string }) => {
      const res = await fetch(`http://localhost:3001/leads/${data.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: data.email,
          status: data.status,
        }),
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["leads"] });
    },
  });

  return {
    query,
    mutation,
  };
}
