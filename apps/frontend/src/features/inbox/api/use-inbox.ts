import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/lib/api-client";

export interface Conversation {
  id: string;
  status: string;
  updatedAt: string;
  customer: {
    id: string;
    name: string;
    phone: string;
  };
}

export interface Message {
  id: string;
  conversationId: string;
  waMessageId?: string;
  direction: 'inbound' | 'outbound';
  content: string;
  status: string;
  createdAt: string;
}

export function useConversations() {
  return useQuery({
    queryKey: ['conversations'],
    queryFn: () => apiClient<{ conversations: Conversation[] }>('/inbox/conversations'),
  });
}

export function useMessages(conversationId: string | null) {
  return useQuery({
    queryKey: ['messages', conversationId],
    queryFn: () => apiClient<{ messages: Message[] }>(`/inbox/conversations/${conversationId}/messages`),
    enabled: !!conversationId,
  });
}

export function useSendMessage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ conversationId, content }: { conversationId: string; content: string }) =>
      apiClient<{ success: boolean; message: Message }>(`/inbox/conversations/${conversationId}/messages`, {
        method: 'POST',
        body: JSON.stringify({ content }),
      }),
    onSuccess: (data, variables) => {
      // Optimistically update or just invalidate queries
      queryClient.invalidateQueries({ queryKey: ['messages', variables.conversationId] });
      queryClient.invalidateQueries({ queryKey: ['conversations'] });
    },
  });
}
