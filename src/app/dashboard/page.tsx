
"use client";

import { useState, useEffect } from 'react';
import { AppHeader } from '@/components/layout/AppHeader';
import { QueryInput } from '@/components/dashboard/QueryInput';
import { ChatMessagesDisplay } from '@/components/dashboard/ChatMessagesDisplay';
import { UserProfileCard } from '@/components/dashboard/UserProfileCard';
import { DepartmentHighlights } from '@/components/dashboard/DepartmentHighlights';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { interpretUserQuery } from '@/ai/flows/interpret-user-query';
import { generateDataInsights } from '@/ai/flows/generate-data-insights';
import { useToast } from "@/hooks/use-toast";
import { Bot, AlertTriangle } from 'lucide-react';
import { enterpriseDataSchemas } from '@/lib/knowledge-base-data'; // Import centralized data

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai' | 'system';
  content: React.ReactNode;
  timestamp: Date;
}

const mockUserProfile = {
  userName: "Alex Chen",
  userEmail: "alex.chen@example.com",
  department: "Sales & Marketing",
  accessibleDataProducts: ["Customer Churn Prediction", "Q3 Sales Pipeline", "Website Traffic Analysis", "Social Media Engagement Report"],
  pendingTasks: [
    { id: "task1", description: "Review Q4 marketing budget proposal", priority: 'High' as 'High' | 'Medium' | 'Low' },
    { id: "task2", description: "Approve new CRM integration plan", priority: 'Medium' as 'High' | 'Medium' | 'Low' },
  ],
};

const mockDepartmentDataProducts = {
  "Sales & Marketing": [
    { id: "dp1", name: "Lead Conversion Funnel", description: "Tracks leads from initial contact to conversion, highlighting drop-off points.", category: "Sales Analytics", isEligible: true },
    { id: "dp2", name: "Campaign ROI Tracker", description: "Measures the return on investment for active marketing campaigns.", category: "Marketing Performance", isEligible: true },
    { id: "dp3", name: "Competitor Pricing Monitor", description: "Real-time tracking of competitor pricing strategies.", category: "Market Intelligence", isEligible: false },
    { id: "dp4", name: "Customer Lifetime Value (CLV)", description: "Predicts the total revenue a business can reasonably expect from a single customer account.", category: "Customer Analytics", isEligible: true },
  ],
  "Finance": [
     { id: "dp5", name: "Quarterly Expense Breakdown", description: "Detailed view of operational expenses by category for the last quarter.", category: "Financial Reporting", isEligible: true },
     { id: "dp6", name: "Revenue Forecast Accuracy", description: "Compares forecasted revenue with actuals to improve prediction models.", category: "Financial Planning", isEligible: true },
  ]
};


export default function DashboardPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'initial-system-message',
      sender: 'system',
      content: (
        <div className="text-center py-4 opacity-90">
          <Bot className="mx-auto h-10 w-10 text-primary mb-2" />
          <h2 className="text-lg font-headline text-primary mb-1">Welcome to InsightFlow!</h2>
          <p className="text-muted-foreground max-w-md mx-auto text-xs">
            I'm here to help you explore your enterprise data. Ask me anything about CRM, Sales, HRM, ERP, and more.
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
      
      const insightsResult = await generateDataInsights({ 
        query: interpretationResult.interpretedQuery, 
        data: JSON.stringify(enterpriseDataSchemas) 
      });

      let aiResponseContent = <p>{insightsResult.insights}</p>;
      
      if (insightsResult.clarificationQuestion) {
        aiResponseContent = (
          <>
            <p>{insightsResult.insights}</p>
            <Card className="mt-2.5 bg-secondary/50 border-accent shadow-sm">
              <CardContent className="p-2.5">
                <p className="text-xs font-medium text-accent">Follow-up question:</p>
                <p className="text-xs text-accent-foreground/90">{insightsResult.clarificationQuestion}</p>
              </CardContent>
            </Card>
          </>
        );
      }
      addMessage('ai', aiResponseContent);

      if (insightsResult.suggestedDataProduct) {
        addMessage('system', (
          <Card className="mt-1 bg-blue-50 dark:bg-blue-900/30 border-blue-200 dark:border-blue-700 shadow-sm">
            <CardContent className="p-2.5">
              <p className="text-xs font-medium text-blue-700 dark:text-blue-300">You might also be interested in:</p>
              <Button 
                variant="link" 
                className="text-xs h-auto p-0 text-blue-600 dark:text-blue-400 hover:underline"
                onClick={() => {
                  setCurrentInput(`Tell me more about ${insightsResult.suggestedDataProduct}`);
                }}
              >
                {insightsResult.suggestedDataProduct}
              </Button>
            </CardContent>
          </Card>
        ));
      }

    } catch (e: any) {
      console.error("AI processing error:", e);
      const errorMessage = e.message || "An unexpected error occurred while processing your query.";
      addMessage('ai', (
        <div className="flex items-start text-destructive">
            <AlertTriangle className="h-4 w-4 mr-2 flex-shrink-0 mt-0.5" />
            <span>Sorry, I encountered an error: {errorMessage}</span>
        </div>
      ));
      toast({
        variant: "destructive",
        title: "Error",
        description: errorMessage,
      });
    } finally {
      setIsLoading(false);
    }
  };
  
  const currentDepartmentProducts = mockDepartmentDataProducts[mockUserProfile.department as keyof typeof mockDepartmentDataProducts] || [];


  return (
    <div className="flex flex-col h-screen bg-gradient-to-br from-background to-secondary/20">
      <AppHeader />
      <main className="flex-grow overflow-hidden grid grid-rows-[auto_minmax(0,1fr)] lg:grid-rows-1 lg:grid-cols-[minmax(300px,1fr)_2fr] xl:grid-cols-[minmax(350px,1fr)_3fr] gap-0">
        <div className="overflow-y-auto p-3 sm:p-4 lg:border-r lg:flex lg:flex-col gap-4 bg-background/70">
          <UserProfileCard {...mockUserProfile} />
          <DepartmentHighlights 
            departmentName={mockUserProfile.department}
            dataProducts={currentDepartmentProducts}
          />
        </div>

        <div className="flex flex-col overflow-hidden bg-background/50 lg:bg-transparent border-t lg:border-t-0">
          <ChatMessagesDisplay messages={messages} isLoading={isLoading} />
          <div className="p-3 sm:p-4 border-t bg-background/90 backdrop-blur-sm">
            <Card className="shadow-xl overflow-hidden rounded-xl border-primary/20 max-w-3xl mx-auto">
                <CardContent className="p-3 sm:p-4">
                    <QueryInput
                        value={currentInput}
                        setValue={setCurrentInput}
                        onSubmit={handleSubmitQuery}
                        isLoading={isLoading}
                        placeholder="Ask InsightFlow about your enterprise data..."
                    />
                </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
