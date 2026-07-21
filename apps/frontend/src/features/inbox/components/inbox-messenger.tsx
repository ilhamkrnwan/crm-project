'use client';

import { FormEvent, useCallback, useEffect, useState, useMemo } from 'react';
import { useConversations, useMessages, useSendMessage } from '../api/use-inbox';
import { ConversationList } from '@/features/chat/components/conversation-list';
import { ConversationSelect } from '@/features/chat/components/conversation-select';
import { ChatArea } from '@/features/chat/components/chat-area';
import type { Conversation as UIConversation, Message as UIMessage, Attachment } from '@/features/chat/utils/types';
import { format } from 'date-fns';

export function InboxMessenger() {
  const { data: convosData, isLoading: isLoadingConvos } = useConversations();
  const [selectedConversationId, setSelectedConversationId] = useState<string>('');
  
  const { data: messagesData, isLoading: isLoadingMessages } = useMessages(selectedConversationId);
  const sendMessageMutation = useSendMessage();

  const [draft, setDraft] = useState('');
  const [attachments, setAttachments] = useState<Attachment[]>([]);

  // Auto-select first conversation
  useEffect(() => {
    if (convosData?.conversations && convosData.conversations.length > 0 && !selectedConversationId) {
      setSelectedConversationId(convosData.conversations[0].id);
    }
  }, [convosData, selectedConversationId]);

  const uiConversations = useMemo<UIConversation[]>(() => {
    if (!convosData?.conversations) return [];
    
    return convosData.conversations.map(c => ({
      id: c.id,
      name: c.customer.name,
      title: c.customer.phone,
      status: 'online', // Mock
      unread: 0,
      initials: c.customer.name.substring(0, 2).toUpperCase(),
      quickReplies: ['Hello!', 'How can I help you today?', 'Thanks for reaching out.'],
      autoReplies: [],
      // Only the selected conversation gets real messages populated for ChatArea
      messages: c.id === selectedConversationId && messagesData?.messages ? 
        messagesData.messages.map(m => ({
          id: m.id,
          sender: m.direction === 'inbound' ? 'contact' : 'user',
          author: m.direction === 'inbound' ? c.customer.name : 'You',
          text: m.content,
          timestamp: format(new Date(m.createdAt), 'hh:mm a')
        })) : []
    }));
  }, [convosData, messagesData, selectedConversationId]);

  const activeConversation = useMemo(() => {
    return uiConversations.find(c => c.id === selectedConversationId);
  }, [uiConversations, selectedConversationId]);

  const handleSubmit = useCallback(
    (e: FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      if (!draft.trim() || !activeConversation) return;

      sendMessageMutation.mutate({
        conversationId: activeConversation.id,
        content: draft,
      });

      setDraft('');
    },
    [draft, activeConversation, sendMessageMutation]
  );

  const handleAddAttachments = useCallback((files: FileList) => {
     // Optional: Handle attachments later for MVP
  }, []);

  const handleRemoveAttachment = useCallback((id: string) => {
     // Optional
  }, []);

  if (isLoadingConvos) return <div className="p-4 text-center">Loading Inbox...</div>;
  if (!convosData?.conversations || convosData.conversations.length === 0) {
    return <div className="p-4 text-center">No conversations found. Have someone message your WhatsApp bot!</div>;
  }

  if (!activeConversation) return null;

  return (
    <div className='border-border/50 bg-background/70 relative grid h-[calc(100dvh-5.5rem)] w-full grid-rows-[auto,1fr] gap-3 overflow-hidden rounded-2xl border p-3 backdrop-blur-xl sm:gap-4 sm:p-4 lg:[grid-template-columns:30%_1fr] lg:grid-rows-[1fr] lg:gap-4 lg:rounded-3xl lg:p-5'>
      <ConversationSelect
        conversations={uiConversations}
        selectedId={selectedConversationId}
        onSelect={setSelectedConversationId}
      />
      <ConversationList
        conversations={uiConversations}
        selectedId={selectedConversationId}
        onSelect={setSelectedConversationId}
      />
      {isLoadingMessages ? (
         <div className="flex items-center justify-center h-full">Loading Messages...</div>
      ) : (
        <ChatArea
          conversation={activeConversation}
          draft={draft}
          onDraftChange={setDraft}
          onSubmit={handleSubmit}
          attachments={attachments}
          onAddAttachments={handleAddAttachments}
          onRemoveAttachment={handleRemoveAttachment}
        />
      )}
    </div>
  );
}
