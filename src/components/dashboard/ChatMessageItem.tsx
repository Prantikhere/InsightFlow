
"use client";

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import type { ChatMessage } from '@/app/dashboard/page';
import { User, Bot, Info } from 'lucide-react';

interface ChatMessageItemProps {
  message: ChatMessage;
}

export function ChatMessageItem({ message }: ChatMessageItemProps) {
  const isUser = message.sender === 'user';
  const isAI = message.sender === 'ai';
  const isSystem = message.sender === 'system';

  let AvatarIconComponent;
  let avatarFallbackText = '';
  
  if (isUser) {
    AvatarIconComponent = User;
    avatarFallbackText = 'U';
  } else if (isAI) {
    AvatarIconComponent = Bot;
    avatarFallbackText = 'AI';
  } else { // system
    AvatarIconComponent = Info;
    avatarFallbackText = 'S';
  }

  if (isSystem) {
    return (
      <div className="flex justify-center my-2">
        <div className="max-w-2xl text-sm text-muted-foreground text-center">
          {message.content}
        </div>
      </div>
    );
  }

  return (
    <div className={cn('flex items-start space-x-2 sm:space-x-3 my-1', isUser ? 'justify-end' : 'justify-start')}>
      {!isUser && (
        <Avatar className="h-7 w-7 sm:h-8 sm:w-8 self-start border border-primary/30">
          <AvatarFallback className={cn(
            "text-xs sm:text-sm",
            isAI ? "bg-primary/10 text-primary" : "bg-muted"
          )}>
            <AvatarIconComponent size={isAI ? 16 : 14} strokeWidth={isAI ? 2 : 2.5} />
          </AvatarFallback>
        </Avatar>
      )}
      <div className={cn(
        'max-w-[75%] sm:max-w-[70%] group',
        isUser ? 'order-1' : 'order-2'
      )}>
        <Card className={cn(
          'rounded-xl shadow-md break-words',
          isUser ? 'bg-primary text-primary-foreground rounded-br-none' : 'bg-card text-card-foreground rounded-bl-none border-primary/10',
        )}>
          <CardContent className="p-2.5 sm:p-3 text-sm">
            {typeof message.content === 'string' ? (
              <p className="whitespace-pre-wrap">{message.content}</p>
            ) : (
              message.content
            )}
          </CardContent>
        </Card>
         <p className={cn(
            "text-xs mt-1 opacity-60 group-hover:opacity-100 transition-opacity px-1",
            isUser ? "text-right" : "text-left"
          )}>
            {message.timestamp.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}
          </p>
      </div>
      {isUser && (
        <Avatar className="h-7 w-7 sm:h-8 sm:w-8 self-start border order-2">
           <AvatarFallback className="text-xs sm:text-sm">
            <AvatarIconComponent size={16} />
          </AvatarFallback>
        </Avatar>
      )}
    </div>
  );
}
