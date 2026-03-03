import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { z } from "zod";

export function useAssist() {
  return useMutation({
    mutationFn: async (data: z.infer<typeof api.public.assist.input>) => {
      const res = await fetch(api.public.assist.path, {
        method: api.public.assist.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to get assistance");
      return api.public.assist.responses[200].parse(await res.json());
    },
  });
}

export function useCreateTicket() {
  return useMutation({
    mutationFn: async (data: z.infer<typeof api.public.createTicket.input>) => {
      const res = await fetch(api.public.createTicket.path, {
        method: api.public.createTicket.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to create ticket");
      return api.public.createTicket.responses[201].parse(await res.json());
    },
  });
}

export function useTicketByCode(publicCode: string) {
  return useQuery({
    queryKey: [api.public.getTicket.path, publicCode],
    queryFn: async () => {
      const url = buildUrl(api.public.getTicket.path, { publicCode });
      const res = await fetch(url);
      if (res.status === 404) throw new Error("Ticket not found");
      if (!res.ok) throw new Error("Failed to fetch ticket");
      return api.public.getTicket.responses[200].parse(await res.json());
    },
    enabled: !!publicCode,
  });
}

export function useAddPublicMessage(publicCode: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: z.infer<typeof api.public.addMessage.input>) => {
      const url = buildUrl(api.public.addMessage.path, { publicCode });
      const res = await fetch(url, {
        method: api.public.addMessage.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to send message");
      return api.public.addMessage.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.public.getTicket.path, publicCode] });
    },
  });
}
