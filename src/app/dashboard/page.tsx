
"use client";

import { useState, useEffect, useCallback } from 'react';
import { AppHeader } from '@/components/layout/AppHeader';
import { QueryInput } from '@/components/dashboard/QueryInput';
import { ChatMessagesDisplay } from '@/components/dashboard/ChatMessagesDisplay';
import { UserProfileCard } from '@/components/dashboard/UserProfileCard';
import { SubscribedDataProductsDisplay } from '@/components/dashboard/SubscribedDataProductsDisplay';
import { DepartmentHighlightsWithDialog, type DataProductHighlight } from '@/components/dashboard/DepartmentHighlights';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { interpretUserQuery } from '@/ai/flows/interpret-user-query';
import { generateDataInsights } from '@/ai/flows/generate-data-insights';
import { useToast } from "@/hooks/use-toast";
import { Bot, AlertTriangle, UserCircle, ListChecks, MessageSquare, CheckSquare } from 'lucide-react';
import { enterpriseDataSchemas, type DataSourceKey, type SchemaKey } from '@/lib/knowledge-base-data';
import { getApprovedDerivedProducts } from '@/lib/derived-product-store';
import { addAccessRequest } from '@/lib/access-request-store';
import { getChatHistory, saveChatHistory, type ChatMessage, type HistoryMessage } from '@/lib/chat-history-store';


const MOCK_USER_NAME = "Priya Sharma";
const MOCK_USER_EMAIL = "priya.sharma@example.com";
const MOCK_USER_DEPARTMENT = "Sales & Marketing";
const MOCK_USER_ROLE = "Data Analyst";
const MOCK_USER_DESIGNATION = "Senior Data Analyst";
const MOCK_PENDING_TASKS = [
  { id: 'task1', description: 'Finalize Q3 regional sales report', priority: 'High' as const },
  { id: 'task2', description: 'Prepare presentation for campaign review', priority: 'Medium' as const },
  { id: 'task3', description: 'Update CRM contact list accuracy', priority: 'Low' as const },
];

const RELEVANT_SYSTEMS_FOR_SALES_MARKETING: DataSourceKey[] = ['crm', 'sales', 'marketing'];

export default function DashboardPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [currentInput, setCurrentInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  
  const [userEmail, setUserEmail] = useState('');

  const [subscribedDataProducts, setSubscribedDataProducts] = useState<DataProductHighlight[]>([]);
  const [eligibleDataProducts, setEligibleDataProducts] = useState<DataProductHighlight[]>([]);
  const [knowledgeBaseString, setKnowledgeBaseString] = useState('');

  useEffect(() => {
    // In a real app, this would come from a session or auth context.
    // For this app, we'll derive it from the role, assuming unique emails for roles.
    const role = localStorage.getItem('userRole');
    const email = role === 'admin' ? 'admin@example.com' : 'user@example.com';
    setUserEmail(email);

    const initialSystemMessage: ChatMessage = {
      id: 'initial-system-message',
      sender: 'system',
      content: (
        <div className="text-center py-2 opacity-90">
          <Bot className="mx-auto h-8 w-8 text-primary mb-1" />
          <p className="text-muted-foreground text-xs">
            Ask me about your enterprise data. I can suggest relevant data products. (Min. 5 characters per query)
          </p>
        </div>
      ),
      timestamp: new Date(),
    };
    
    const history = getChatHistory(email);
    setMessages(history.length > 0 ? history : [initialSystemMessage]);
    
  }, []);


  const loadDataProducts = useCallback(() => {
    const allRelevantProducts: DataProductHighlight[] = [];
    RELEVANT_SYSTEMS_FOR_SALES_MARKETING.forEach(sourceKey => {
      const dataSource = enterpriseDataSchemas[sourceKey];
      if (dataSource) {
        const schemas = dataSource.schemas;
        (Object.keys(schemas) as SchemaKey<typeof sourceKey>[]).forEach(schemaKey => {
          schemas[schemaKey].data_product_examples.forEach(example => {
            allRelevantProducts.push({
              id: `${sourceKey}-${String(schemaKey)}-${example}`,
              name: example,
              description: `Example from: ${schemas[schemaKey].description}`,
              category: `${dataSource.title} - ${String(schemaKey).replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}`,
              isEligible: true,
              isDerived: false,
            });
          });
        });
      }
    });

    const approvedDerived = getApprovedDerivedProducts();
    approvedDerived.forEach(storedProduct => {
      const product = storedProduct.product;
      const isRelevant = product.sourceSchemas.some(srcSchema =>
         RELEVANT_SYSTEMS_FOR_SALES_MARKETING.map(s => enterpriseDataSchemas[s].title).includes(srcSchema.sourceSystem)
      );

      if (isRelevant) {
        allRelevantProducts.push({
          id: storedProduct.id,
          name: product.derivedProductName,
          description: product.derivedProductDescription,
          category: "Approved Derived Product",
          isEligible: true,
          isDerived: true,
          fields: product.derivedProductFields,
          sourceSchemas: product.sourceSchemas,
        });
      }
    });

    const uniqueRelevantProducts = Array.from(new Map(allRelevantProducts.map(item => [item.name, item])).values())
      .sort((a,b) => a.name.localeCompare(b.name));

    setSubscribedDataProducts(uniqueRelevantProducts);
    setEligibleDataProducts(uniqueRelevantProducts);

    const approvedDerivedForAI = approvedDerived.map(dp => ({
        name: dp.product.derivedProductName,
        description: dp.product.derivedProductDescription,
        fields: dp.product.derivedProductFields,
        source_systems: dp.product.sourceSchemas.map(s => s.sourceSystem),
        type: 'derived_product'
    }));

    const combinedKnowledgeBase = {
        core_schemas: enterpriseDataSchemas,
        approved_derived_products: approvedDerivedForAI
    };
    setKnowledgeBaseString(JSON.stringify(combinedKnowledgeBase));

  }, []);

  useEffect(() => {
    loadDataProducts();
  }, [loadDataProducts]);

  const addMessage = (sender: ChatMessage['sender'], content: React.ReactNode, textForHistory?: string) => {
    setMessages(prev => {
      const newMessage: ChatMessage = {
        id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        sender,
        content,
        textForHistory: textForHistory || (typeof content === 'string' ? content : undefined),
        timestamp: new Date(),
      };
      const updatedMessages = [...prev, newMessage];
      if (userEmail) {
        saveChatHistory(userEmail, updatedMessages);
      }
      return updatedMessages;
    });
  };
  

  const prepareChatHistory = (): HistoryMessage[] => {
    return messages
      .filter(msg => (msg.sender === 'user' || msg.sender === 'ai') && msg.textForHistory)
      .map(msg => ({
        role: msg.sender === 'user' ? 'user' : 'model', // Map 'ai' to 'model'
        text: msg.textForHistory!,
      }))
      .slice(-10); // Keep last 10 exchanges to avoid overly long history
  };


  const handleSubmitQuery = async () => {
    if (!currentInput.trim()) return;

    const userQuery = currentInput;
    addMessage('user', userQuery, userQuery);
    setCurrentInput('');
    setIsLoading(true);

    const chatHistory = prepareChatHistory();

    try {
      const interpretationResult = await interpretUserQuery({ query: userQuery, chatHistory });

      if (interpretationResult.isAmbiguous && interpretationResult.clarificationNeeded && interpretationResult.clarificationNeeded !== "Your query is a bit short. Please provide more details (at least 5 characters) so I can better understand what you're looking for.") {
         addMessage('ai', interpretationResult.clarificationNeeded, interpretationResult.clarificationNeeded);
         setIsLoading(false);
         return;
      }
       // Handle "query too short" separately if needed, or let generateDataInsights handle it
      if (interpretationResult.clarificationNeeded === "Your query is a bit short. Please provide more details (at least 5 characters) so I can better understand what you're looking for.") {
          addMessage('ai', interpretationResult.clarificationNeeded, interpretationResult.clarificationNeeded);
          setIsLoading(false);
          return;
      }


      const insightsResult = await generateDataInsights({
        query: interpretationResult.interpretedQuery,
        data: knowledgeBaseString,
        chatHistory // Pass history to generateDataInsights as well
      });

      let aiResponseContent: React.ReactNode = <p>{insightsResult.insights}</p>;
      let aiResponseTextForHistory = insightsResult.insights;

      if (insightsResult.clarificationQuestion) {
        const clarificationText = `Follow-up question: ${insightsResult.clarificationQuestion}`;
        aiResponseTextForHistory += `\n${clarificationText}`;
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
      addMessage('ai', aiResponseContent, aiResponseTextForHistory);

      if (insightsResult.suggestedDataProduct) {
        const suggestionText = `You might also be interested in: ${insightsResult.suggestedDataProduct}`;
        // This system message won't be part of textForHistory for the next AI turn by default
        addMessage('system', (
          <Card className="mt-1 bg-blue-50 dark:bg-blue-900/30 border-blue-200 dark:border-blue-700 shadow-sm">
            <CardContent className="p-2.5">
              <p className="text-xs font-medium text-blue-700 dark:text-blue-300">You might also be interested in:</p>
              <Button
                variant="link"
                className="text-xs h-auto p-0 text-blue-600 dark:text-blue-400 hover:underline"
                onClick={() => {
                  const suggestedQuery = `Tell me more about ${insightsResult.suggestedDataProduct}`;
                  setCurrentInput(suggestedQuery);
                  // Optionally auto-submit or just populate input
                  // handleSubmitQuery(); // Be careful with auto-submission loops
                }}
              >
                {insightsResult.suggestedDataProduct}
              </Button>
            </CardContent>
          </Card>
        ), suggestionText); // Pass suggestion text if you want it in history (though it's a system message)
      }

    } catch (e: any) {
      console.error("AI processing error:", e);
      const errorMessage = e.message || "An unexpected error occurred while processing your query.";
      const errorTextForHistory = `Sorry, I encountered an error: ${errorMessage}`;
      addMessage('ai', (
        <div className="flex items-start text-destructive">
            <AlertTriangle className="h-4 w-4 mr-2 flex-shrink-0 mt-0.5" />
            <span>{errorTextForHistory}</span>
        </div>
      ), errorTextForHistory);
      toast({
        variant: "destructive",
        title: "Error",
        description: errorMessage,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDataProductSubscription = (productName: string) => {
    try {
      addAccessRequest({
        userName: MOCK_USER_NAME,
        userDepartment: MOCK_USER_DEPARTMENT,
        userDesignation: MOCK_USER_DESIGNATION,
        requestedAccessLevel: productName,
      });
      toast({
        title: "Request Submitted",
        description: `Your request for access to "${productName}" has been submitted.`,
      });
      return true;
    } catch (error) {
      console.error("Error submitting access request:", error);
      toast({
        variant: "destructive",
        title: "Request Failed",
        description: `Could not submit access request for "${productName}".`,
      });
      return false;
    }
  };

  return (
    <div className="flex flex-col h-screen bg-gradient-to-br from-background to-secondary/20">
      <AppHeader />
      <main className="flex-grow grid grid-cols-1 md:grid-cols-2 gap-4 p-4 overflow-y-auto">
        {/* User Profile Card & My Data Products */}
        <div className="space-y-4">
          <Card className="shadow-xl">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <UserCircle className="h-6 w-6 text-primary" />
                <CardTitle className="text-xl font-headline text-primary">User Profile</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <UserProfileCard
                userName={MOCK_USER_NAME}
                userEmail={MOCK_USER_EMAIL}
                department={MOCK_USER_DEPARTMENT}
                role={MOCK_USER_ROLE}
                designation={MOCK_USER_DESIGNATION}
                pendingTasks={MOCK_PENDING_TASKS}
              />
            </CardContent>
          </Card>
          <Card className="shadow-xl">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                  <ListChecks className="h-6 w-6 text-primary" />
                  <CardTitle className="text-xl font-headline text-primary">My Data Products</CardTitle>
              </div>
              <CardDescription>Data products you currently have access to.</CardDescription>
            </CardHeader>
            <CardContent>
              <SubscribedDataProductsDisplay products={subscribedDataProducts} />
            </CardContent>
          </Card>
        </div>

        {/* LLM Chat & Discover Data Products */}
        <div className="flex flex-col space-y-4">
          <Card className="shadow-xl flex flex-col overflow-hidden min-h-[400px] flex-grow">
            <CardHeader className="pb-2">
              <div className="flex items-center gap-2">
                  <MessageSquare className="h-6 w-6 text-primary" />
                  <CardTitle className="text-xl font-headline text-primary">Clarity Nexus Assistant</CardTitle>
              </div>
            </CardHeader>
            <ChatMessagesDisplay messages={messages} isLoading={isLoading}/>
            <div className="p-3 border-t bg-background/80 mt-auto">
              <QueryInput
                  value={currentInput}
                  setValue={setCurrentInput}
                  onSubmit={handleSubmitQuery}
                  isLoading={isLoading}
                  placeholder="Ask about enterprise data..."
              />
            </div>
          </Card>
          <Card className="shadow-xl">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                  <CheckSquare className="h-6 w-6 text-primary" />
                  <CardTitle className="text-xl font-headline text-primary">Discover Data Products</CardTitle>
              </div>
              <CardDescription>Explore and request access to more data products.</CardDescription>
            </CardHeader>
            <CardContent>
              <DepartmentHighlightsWithDialog
                  departmentName={MOCK_USER_DEPARTMENT}
                  dataProducts={eligibleDataProducts}
                  onSubscribe={handleDataProductSubscription}
              />
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
