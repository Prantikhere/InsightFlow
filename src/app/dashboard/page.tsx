
"use client";

import { useState, useEffect, useCallback } from 'react';
import { AppHeader } from '@/components/layout/AppHeader';
import { QueryInput } from '@/components/dashboard/QueryInput';
import { ChatMessagesDisplay } from '@/components/dashboard/ChatMessagesDisplay';
import { UserProfileCard } from '@/components/dashboard/UserProfileCard';
import { DepartmentHighlights, type DataProductHighlight } from '@/components/dashboard/DepartmentHighlights';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { interpretUserQuery } from '@/ai/flows/interpret-user-query';
import { generateDataInsights } from '@/ai/flows/generate-data-insights';
import { useToast } from "@/hooks/use-toast";
import { Bot, AlertTriangle } from 'lucide-react';
import { enterpriseDataSchemas, type DataSourceKey, type SchemaKey } from '@/lib/knowledge-base-data';
import { getApprovedDerivedProducts, type StoredDerivedProduct } from '@/lib/derived-product-store';

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai' | 'system';
  content: React.ReactNode;
  timestamp: Date;
}

const MOCK_USER_DEPARTMENT = "Sales & Marketing";
const MOCK_USER_NAME = "Alex Chen";
const MOCK_USER_EMAIL = "alex.chen@example.com";
const MOCK_PENDING_TASKS = [
    { id: "task1", description: "Review Q4 marketing budget proposal", priority: 'High' as 'High' | 'Medium' | 'Low' },
    { id: "task2", description: "Approve new CRM integration plan", priority: 'Medium' as 'High' | 'Medium' | 'Low' },
];

const RELEVANT_SYSTEMS_FOR_SALES_MARKETING: DataSourceKey[] = ['crm', 'sales', 'marketing'];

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

  const [accessibleDataProducts, setAccessibleDataProducts] = useState<string[]>([]);
  const [departmentDataProducts, setDepartmentDataProducts] = useState<DataProductHighlight[]>([]);

  const loadDataProducts = useCallback(() => {
    const allCoreProductExamples: string[] = [];
    (Object.keys(enterpriseDataSchemas) as DataSourceKey[]).forEach(sourceKey => {
      const schemas = enterpriseDataSchemas[sourceKey].schemas;
      (Object.keys(schemas) as SchemaKey<typeof sourceKey>[]).forEach(schemaKey => {
        allCoreProductExamples.push(...schemas[schemaKey].data_product_examples);
      });
    });

    const approvedDerived = getApprovedDerivedProducts();
    const approvedDerivedNames = approvedDerived.map(p => p.product.derivedProductName);
    
    const uniqueAccessibleProducts = Array.from(new Set([...allCoreProductExamples, ...approvedDerivedNames]));
    setAccessibleDataProducts(uniqueAccessibleProducts.sort());

    // Populate department highlights
    const deptProducts: DataProductHighlight[] = [];
    // 1. Core products for department
    RELEVANT_SYSTEMS_FOR_SALES_MARKETING.forEach(sourceKey => {
      const dataSource = enterpriseDataSchemas[sourceKey];
      if (dataSource) {
        const schemas = dataSource.schemas;
        (Object.keys(schemas) as SchemaKey<typeof sourceKey>[]).forEach(schemaKey => {
          schemas[schemaKey].data_product_examples.forEach(example => {
            deptProducts.push({
              id: `${sourceKey}-${String(schemaKey)}-${example}`,
              name: example,
              description: `Derived from ${String(schemaKey).replace(/_/g, ' ')} in ${dataSource.title}. ${schemas[schemaKey].description}`,
              category: `${dataSource.title} Analytics`,
              isEligible: true,
            });
          });
        });
      }
    });

    // 2. Approved derived products relevant to department
    approvedDerived.forEach(storedProduct => {
      const product = storedProduct.product;
      const isRelevant = product.sourceSchemas.some(srcSchema => 
         RELEVANT_SYSTEMS_FOR_SALES_MARKETING.map(s => enterpriseDataSchemas[s].title).includes(srcSchema.sourceSystem)
      );

      if (isRelevant) {
        deptProducts.push({
          id: storedProduct.id,
          name: product.derivedProductName,
          description: product.derivedProductDescription,
          category: "Approved Derived Product",
          isEligible: true,
        });
      }
    });
    
    // Remove duplicates by name for department highlights
    const uniqueDeptProducts = Array.from(new Map(deptProducts.map(item => [item.name, item])).values());
    setDepartmentDataProducts(uniqueDeptProducts.sort((a,b) => a.name.localeCompare(b.name)));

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
        data: JSON.stringify(enterpriseDataSchemas) // Pass the full knowledge base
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
                  // Optionally, auto-submit this follow-up:
                  // handleSubmitQuery(); // Be careful with recursive calls or immediate re-submissions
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
  

  return (
    <div className="flex flex-col h-screen bg-gradient-to-br from-background to-secondary/20">
      <AppHeader />
      <main className="flex-grow overflow-hidden grid grid-rows-[auto_minmax(0,1fr)] lg:grid-rows-1 lg:grid-cols-[minmax(300px,1fr)_2fr] xl:grid-cols-[minmax(350px,1fr)_3fr] gap-0">
        <div className="overflow-y-auto p-3 sm:p-4 lg:border-r lg:flex lg:flex-col gap-4 bg-background/70">
          <UserProfileCard 
            userName={MOCK_USER_NAME}
            userEmail={MOCK_USER_EMAIL}
            department={MOCK_USER_DEPARTMENT}
            accessibleDataProducts={accessibleDataProducts}
            pendingTasks={MOCK_PENDING_TASKS}
          />
          <DepartmentHighlights 
            departmentName={MOCK_USER_DEPARTMENT}
            dataProducts={departmentDataProducts}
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
