
"use client";

import React, { useEffect, useRef } from 'react';
import type { ChatMessage } from '@/lib/chat-history-store';
import { ChatMessageItem } from './ChatMessageItem';
import { Skeleton } from '@/components/ui/skeleton';
import { Bot } from 'lucide-react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';

interface ChatMessagesDisplayProps {
  messages: ChatMessage[];
  isLoading: boolean;
}

export function ChatMessagesDisplay({ messages, isLoading }: ChatMessagesDisplayProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (messagesContainerRef.current) {
      messagesContainerRef.current.scrollTop = messagesContainerRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  return (
    <div ref={messagesContainerRef} className="flex-1 overflow-y-auto p-3 sm:p-4">
      <div className="max-w-3xl mx-auto w-full space-y-3 sm:space-y-4">
        {messages.map((msg) => (
          <ChatMessageItem key={msg.id} message={msg} />
        ))}
        {isLoading && (
          <div className="flex items-start space-x-2 sm:space-x-3 my-1 justify-start">
              <Avatar className="h-7 w-7 sm:h-8 sm:w-8 self-start border border-primary/30">
                <AvatarFallback className="bg-primary/10 text-primary text-xs sm:text-sm">
                   <Bot size={16} />
                </AvatarFallback>
              </Avatar>
            <div className="max-w-[70%] rounded-xl shadow-md bg-card text-card-foreground rounded-bl-none border-primary/10 p-2.5 sm:p-3">
              <div className="flex items-center space-x-1.5">
                <Skeleton className="h-2.5 w-2.5 rounded-full animate-bounce [animation-delay:-0.3s]" />
                <Skeleton className="h-2.5 w-2.5 rounded-full animate-bounce [animation-delay:-0.15s]" />
                <Skeleton className="h-2.5 w-2.5 rounded-full animate-bounce" />
              </div>
            </div>
          </div>
        )}
        <div ref={scrollRef} />
      </div>
    </div>
  );
}
