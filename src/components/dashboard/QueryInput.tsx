
"use client";

import type { Dispatch, SetStateAction } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Send, MessageSquarePlus } from 'lucide-react';

interface QueryInputProps {
  value: string;
  setValue: Dispatch<SetStateAction<string>>;
  onSubmit: () => void;
  isLoading: boolean;
  placeholder?: string;
}

export function QueryInput({ value, setValue, onSubmit, isLoading, placeholder }: QueryInputProps) {
  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      if (!isLoading && value.trim()) {
        onSubmit();
      }
    }
  };

  return (
    <div className="space-y-3">
      <Label htmlFor="query-input" className="text-base font-medium flex items-center sr-only">
        <MessageSquarePlus className="mr-2 h-5 w-5 text-primary" />
        Ask TCS InsightFlow
      </Label>
      <div className="flex items-end space-x-2">
        <Textarea
          id="query-input"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder={placeholder || "e.g., 'What were the total sales for product X last quarter?'"}
          className="flex-1 min-h-[40px] max-h-[150px] text-sm rounded-lg shadow-sm focus:ring-2 focus:ring-accent resize-none"
          onKeyDown={handleKeyDown}
          disabled={isLoading}
          aria-label="Natural language query input"
          rows={1}
        />
        <Button 
          onClick={onSubmit} 
          disabled={isLoading || !value.trim()} 
          className="bg-accent hover:bg-accent/90 text-accent-foreground text-sm py-2 px-4 rounded-lg shadow-md transition-transform duration-150 ease-in-out active:scale-95 h-10"
          aria-label={isLoading ? 'Processing query' : 'Send query'}
        >
          {isLoading ? (
            <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
          ) : (
            <Send className="h-5 w-5" />
          )}
        </Button>
      </div>
    </div>
  );
}
