
"use client";

import type { Dispatch, SetStateAction } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Send, MessageSquarePlus } from 'lucide-react';

interface QueryInputProps {
  query: string;
  setQuery: Dispatch<SetStateAction<string>>;
  onSubmit: () => void;
  isLoading: boolean;
  placeholder?: string;
}

export function QueryInput({ query, setQuery, onSubmit, isLoading, placeholder }: QueryInputProps) {
  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      if (!isLoading && query.trim()) {
        onSubmit();
      }
    }
  };

  return (
    <div className="space-y-3">
      <Label htmlFor="query-input" className="text-lg font-medium flex items-center">
        <MessageSquarePlus className="mr-2 h-5 w-5 text-primary" />
        Ask InsightFlow
      </Label>
      <Textarea
        id="query-input"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={placeholder || "e.g., 'What were the total sales for product X last quarter?'"}
        className="min-h-[100px] text-base rounded-lg shadow-sm focus:ring-2 focus:ring-accent"
        onKeyDown={handleKeyDown}
        disabled={isLoading}
        aria-label="Natural language query input"
      />
      <Button 
        onClick={onSubmit} 
        disabled={isLoading || !query.trim()} 
        className="w-full sm:w-auto bg-accent hover:bg-accent/90 text-accent-foreground text-base py-3 px-6 rounded-lg shadow-md transition-transform duration-150 ease-in-out active:scale-95"
      >
        {isLoading ? (
          <svg className="animate-spin -ml-1 mr-3 h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
        ) : (
          <Send className="mr-2 h-5 w-5" />
        )}
        {isLoading ? 'Processing...' : 'Get Insights'}
      </Button>
    </div>
  );
}
