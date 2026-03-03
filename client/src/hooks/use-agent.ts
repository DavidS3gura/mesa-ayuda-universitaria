import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { z } from "zod";

export function useTickets(filters?: z.infer<typeof api.tickets.list.input>) {
  return useQuery({
    queryKey: [api.tickets.list.path, filters],
    queryFn: async () => {
      const searchParams = new URLSearchParams();
      if (filters?.status) searchParams.set("status", filters.status);
      if (filters?.priority) searchParams.set("priority", filters.priority);
      if (filters?.categoryId) searchParams.set("categoryId", filters.categoryId);
      
      const url = `${api.tickets.list.path}?${searchParams.toString()}`;
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch tickets");
      return api.tickets.list.responses[200].parse(await res.json());
    },
  });
}

export function useTicket(id: number) {
  return useQuery({
    queryKey: [api.tickets.get.path, id],
    queryFn: async () => {
      const url = buildUrl(api.tickets.get.path, { id });
      const res = await fetch(url, { credentials: "include" });
      if (res.status === 404) throw new Error("Ticket not found");
      if (!res.ok) throw new Error("Failed to fetch ticket");
      return api.tickets.get.responses[200].parse(await res.json());
    },
    enabled: !!id,
  });
}

export function useUpdateTicket(id: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: z.infer<typeof api.tickets.update.input>) => {
      const url = buildUrl(api.tickets.update.path, { id });
      const res = await fetch(url, {
        method: api.tickets.update.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to update ticket");
      return api.tickets.update.responses[200].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.tickets.get.path, id] });
      queryClient.invalidateQueries({ queryKey: [api.tickets.list.path] });
    },
  });
}

export function useAddAgentMessage(id: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: z.infer<typeof api.tickets.addMessage.input>) => {
      const url = buildUrl(api.tickets.addMessage.path, { id });
      const res = await fetch(url, {
        method: api.tickets.addMessage.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to send message");
      return api.tickets.addMessage.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.tickets.get.path, id] });
    },
  });
}
