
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
import { getApprovedDerivedProducts, type StoredDerivedProduct } from '@/lib/derived-product-store';
import { addAccessRequest } from '@/lib/access-request-store';


export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai' | 'system';
  content: React.ReactNode;
  timestamp: Date;
}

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
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'initial-system-message',
      sender: 'system',
      content: (
        <div className="text-center py-2 opacity-90">
          <Bot className="mx-auto h-8 w-8 text-primary mb-1" />
          <p className="text-muted-foreground text-xs">
            Ask me about your enterprise data. I can suggest relevant data products.
          </p>
        </div>
      ),
      timestamp: new Date(),
    }
  ]);
  const [currentInput, setCurrentInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const [subscribedDataProducts, setSubscribedDataProducts] = useState<DataProductHighlight[]>([]);
  const [eligibleDataProducts, setEligibleDataProducts] = useState<DataProductHighlight[]>([]);
  const [knowledgeBaseString, setKnowledgeBaseString] = useState('');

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

    // For this mock: subscribed products are the same as eligible products initially.
    // In a real app, this would be based on user's actual subscriptions.
    setSubscribedDataProducts(uniqueRelevantProducts); 
    setEligibleDataProducts(uniqueRelevantProducts);

    // Prepare knowledge base for AI
    const approvedDerivedForAI = approvedDerived.map(dp => ({
        name: dp.product.derivedProductName,
        description: dp.product.derivedProductDescription,
        fields: dp.product.derivedProductFields,
        source_systems: dp.product.sourceSchemas.map(s => s.sourceSystem),
        data_product_examples: [dp.product.derivedProductName], // Treat derived product name as its own example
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
        data: knowledgeBaseString // Use combined knowledge base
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
  
  const handleDataProductSubscription = (productName: string) => {
    try {
      addAccessRequest({
        userName: MOCK_USER_NAME,
        userDepartment: MOCK_USER_DEPARTMENT,
        userDesignation: MOCK_USER_DESIGNATION, // or MOCK_USER_ROLE
        requestedAccessLevel: productName,
      });
      toast({
        title: "Request Submitted",
        description: `Your request for access to "${productName}" has been submitted.`,
      });
      return true; // Indicate success
    } catch (error) {
      console.error("Error submitting access request:", error);
      toast({
        variant: "destructive",
        title: "Request Failed",
        description: `Could not submit access request for "${productName}".`,
      });
      return false; // Indicate failure
    }
  };

  return (
    <div className="flex flex-col h-screen bg-gradient-to-br from-background to-secondary/20">
      <AppHeader />
      <main className="flex-grow grid grid-cols-1 lg:grid-cols-2 grid-rows-2 gap-4 p-4 overflow-hidden">
        {/* Top-Left: User Profile */}
        <Card className="lg:col-span-1 row-span-1 shadow-xl flex flex-col overflow-hidden">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <UserCircle className="h-6 w-6 text-primary" />
              <CardTitle className="text-xl font-headline text-primary">User Profile</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="flex-grow overflow-y-auto pr-2">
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

        {/* Top-Right: Subscribed Data Products */}
        <Card className="lg:col-span-1 row-span-1 shadow-xl flex flex-col overflow-hidden">
          <CardHeader className="pb-3">
             <div className="flex items-center gap-2">
                <ListChecks className="h-6 w-6 text-primary" />
                <CardTitle className="text-xl font-headline text-primary">My Data Products</CardTitle>
            </div>
            <CardDescription>Data products you currently have access to.</CardDescription>
          </CardHeader>
          <CardContent className="flex-grow overflow-y-auto">
            <SubscribedDataProductsDisplay products={subscribedDataProducts} />
          </CardContent>
        </Card>
        
        {/* Bottom-Left: LLM Chat */}
        <Card className="lg:col-span-1 row-span-1 shadow-xl flex flex-col overflow-hidden">
          <CardHeader className="pb-2">
            <div className="flex items-center gap-2">
                <MessageSquare className="h-6 w-6 text-primary" />
                <CardTitle className="text-xl font-headline text-primary">TCS InsightFlow Assistant</CardTitle>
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

        {/* Bottom-Right: Eligible/Subscribable Data Products */}
        <Card className="lg:col-span-1 row-span-1 shadow-xl flex flex-col overflow-hidden">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
                <CheckSquare className="h-6 w-6 text-primary" />
                <CardTitle className="text-xl font-headline text-primary">Discover Data Products</CardTitle>
            </div>
            <CardDescription>Explore and request access to more data products.</CardDescription>
          </CardHeader>
          <CardContent className="flex-grow overflow-y-auto">
            <DepartmentHighlightsWithDialog 
                departmentName={MOCK_USER_DEPARTMENT}
                dataProducts={eligibleDataProducts}
                onSubscribe={handleDataProductSubscription}
            />
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
