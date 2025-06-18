
"use client";

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { AppHeader } from '@/components/layout/AppHeader';
import { QueryInput } from '@/components/dashboard/QueryInput';
import { ChatMessagesDisplay } from '@/components/dashboard/ChatMessagesDisplay';
import { Card, CardContent } from '@/components/ui/card';
import { interpretUserQuery, type InterpretUserQueryOutput } from '@/ai/flows/interpret-user-query';
import { generateDataInsights, type GenerateDataInsightsOutput } from '@/ai/flows/generate-data-insights';
import { useToast } from "@/hooks/use-toast";

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai' | 'system';
  content: React.ReactNode;
  timestamp: Date;
}

export default function DashboardPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'initial-system-message',
      sender: 'system',
      content: (
        <div className="text-center py-6 opacity-85">
          <Image 
            src="https://placehold.co/300x200.png" 
            alt="Data illustration" 
            width={300} 
            height={200} 
            className="mx-auto mb-4 rounded-lg shadow-md"
            data-ai-hint="data abstract"
          />
          <h2 className="text-xl font-headline text-primary mb-1">Unlock Your Data's Potential</h2>
          <p className="text-muted-foreground max-w-sm mx-auto text-sm">
            Type your question below to get started. InsightFlow helps you discover valuable insights from your enterprise data with ease.
          </p>
        </div>
      ),
      timestamp: new Date(),
    }
  ]);
  const [currentInput, setCurrentInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const addMessage = (sender: ChatMessage['sender'], content: React.ReactNode) => {
    setMessages(prev => [
      ...prev,
      {
        id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        sender,
        content,
        timestamp: new Date(),
      }
    ]);
  };

  const handleSubmitQuery = async () => {
    if (!currentInput.trim()) return;
    
    const userQuery = currentInput;
    addMessage('user', userQuery);
    setCurrentInput('');
    setIsLoading(true);

    try {
      const interpretationResult = await interpretUserQuery({ query: userQuery });

      if (interpretationResult.isAmbiguous && interpretationResult.clarificationNeeded) {
        addMessage('ai', interpretationResult.clarificationNeeded);
        setIsLoading(false);
        return;
      }
      
      // Optionally, show interpreted query if significantly different (can be added later)
      // if (interpretationResult.interpretedQuery !== userQuery) {
      //   addMessage('ai', `Interpreted as: "${interpretationResult.interpretedQuery}"`);
      // }

      const mockData = JSON.stringify({
        sales_q4_2023: {
          product_x: {
            region_north_america: {
              revenue_increase_percentage: 15,
              profit_margin_decrease_percentage: 2,
              drivers: "successful marketing campaign",
              challenges: "increased shipping costs"
            }
          }
        },
        active_projects_summary: {
            total_projects: 25,
            on_track: 18,
            at_risk: 5,
            delayed: 2,
            key_risk_areas: ["Resource allocation", "Scope creep on Project Phoenix"]
        }
      });

      const insightsResult = await generateDataInsights({ 
        query: interpretationResult.interpretedQuery, 
        data: mockData 
      });

      let aiResponseContent = insightsResult.insights;
      if (insightsResult.clarificationQuestion) {
        // Using a more conversational way to present clarification
        aiResponseContent = (
          <>
            <p>{insightsResult.insights}</p>
            <Card className="mt-3 bg-secondary/50 border-accent shadow-sm">
              <CardContent className="p-3">
                <p className="text-sm font-medium text-accent">Follow-up question:</p>
                <p className="text-sm text-accent-foreground/90">{insightsResult.clarificationQuestion}</p>
              </CardContent>
            </Card>
          </>
        );
      }
      addMessage('ai', aiResponseContent);

    } catch (e: any) {
      console.error("AI processing error:", e);
      const errorMessage = e.message || "An unexpected error occurred while processing your query.";
      addMessage('ai', `Sorry, I encountered an error: ${errorMessage}`);
      toast({
        variant: "destructive",
        title: "Error",
        description: errorMessage,
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-gradient-to-br from-background to-secondary/30">
      <AppHeader />
      <ChatMessagesDisplay messages={messages} isLoading={isLoading} />
      <div className="p-3 sm:p-4 border-t bg-background/80 backdrop-blur-sm sticky bottom-0">
        <Card className="shadow-xl overflow-hidden rounded-xl border-primary/20 max-w-3xl mx-auto">
            <CardContent className="p-4 sm:p-6">
                <QueryInput
                    value={currentInput}
                    setValue={setCurrentInput}
                    onSubmit={handleSubmitQuery}
                    isLoading={isLoading}
                    placeholder="Ask InsightFlow anything about your data..."
                />
            </CardContent>
        </Card>
      </div>
    </div>
  );
}
