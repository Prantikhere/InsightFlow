
"use client";

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { AppHeader } from '@/components/layout/AppHeader';
import { QueryInput } from '@/components/dashboard/QueryInput';
import { ChatMessagesDisplay } from '@/components/dashboard/ChatMessagesDisplay';
import { UserProfileCard } from '@/components/dashboard/UserProfileCard';
import { DepartmentHighlights } from '@/components/dashboard/DepartmentHighlights';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { interpretUserQuery, type InterpretUserQueryOutput } from '@/ai/flows/interpret-user-query';
import { generateDataInsights, type GenerateDataInsightsOutput } from '@/ai/flows/generate-data-insights';
import { useToast } from "@/hooks/use-toast";
import { Bot, AlertTriangle } from 'lucide-react';

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai' | 'system';
  content: React.ReactNode;
  timestamp: Date;
}

// Mock data - In a real app, this would come from an API or auth context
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
  // Add more for other departments if needed
};

const enterpriseDataSchemas = {
  crm: {
    customer_profile: {
      fields: ["customer_id", "name", "email", "phone", "address", "signup_date", "last_interaction_date", "total_spend", "lead_source"],
      description: "Comprehensive information about each customer.",
      data_product_examples: ["Customer Segmentation Analysis", "Lead Conversion Tracking", "Customer Churn Prediction"]
    },
    interaction_logs: {
      fields: ["interaction_id", "customer_id", "timestamp", "channel", "type", "summary", "agent_id"],
      description: "Record of all interactions with customers (calls, emails, chats).",
      data_product_examples: ["Customer Service Performance", "Sentiment Analysis"]
    }
  },
  hrm: {
    employee_master: {
      fields: ["employee_id", "full_name", "department", "role", "hire_date", "manager_id", "salary", "performance_rating", "contact_info"],
      description: "Core information about all employees.",
      data_product_examples: ["Headcount Analysis", "Compensation Benchmarking", "Employee Performance Review"]
    },
    leave_requests: {
      fields: ["request_id", "employee_id", "start_date", "end_date", "leave_type", "status", "reason"],
      description: "Tracks employee leave requests and approvals.",
      data_product_examples: ["Absenteeism Rate Monitoring", "Leave Balance Forecasting"]
    }
  },
  erp: {
    product_catalog: {
      fields: ["product_id", "name", "description", "category", "sku", "unit_price", "stock_level", "supplier_id"],
      description: "Details of all products offered by the company.",
      data_product_examples: ["Inventory Optimization", "Product Profitability Analysis", "Competitor Pricing Monitor"]
    },
    purchase_orders: {
      fields: ["order_id", "supplier_id", "order_date", "expected_delivery_date", "total_amount", "status", "items_ordered"],
      description: "Information on orders placed with suppliers.",
      data_product_examples: ["Supplier Performance Tracking", "Procurement Spend Analysis"]
    }
  },
  sales: {
    sales_transactions: {
      fields: ["transaction_id", "customer_id", "product_id", "quantity", "unit_price", "total_price", "transaction_date", "sales_rep_id", "region"],
      description: "Detailed records of individual sales transactions.",
      data_product_examples: ["Sales Performance Dashboard", "Regional Sales Trends", "Q3 Sales Pipeline", "Lead Conversion Funnel"]
    },
    sales_pipeline: {
      fields: ["deal_id", "deal_name", "stage", "expected_close_date", "amount", "probability", "owner_id", "created_date"],
      description: "Tracks potential sales deals through various stages.",
      data_product_examples: ["Sales Forecast Accuracy", "Pipeline Conversion Rates", "Q3 Sales Pipeline"]
    }
  },
  marketing: {
    campaign_performance: {
      fields: ["campaign_id", "name", "start_date", "end_date", "budget", "channel", "impressions", "clicks", "conversions", "roi"],
      description: "Performance metrics for marketing campaigns.",
      data_product_examples: ["Campaign ROI Analysis", "Channel Effectiveness Comparison", "Campaign ROI Tracker"]
    },
    website_analytics: {
      fields: ["session_id", "user_id", "timestamp", "page_views", "bounce_rate", "avg_session_duration", "traffic_source", "device_type"],
      description: "Data on website visitor behavior and engagement.",
      data_product_examples: ["User Journey Optimization", "Content Engagement Insights", "Website Traffic Analysis"]
    },
    social_media_engagement: {
        fields: ["post_id", "platform", "post_date", "likes", "shares", "comments", "reach", "engagement_rate"],
        description: "Tracks engagement metrics for social media posts.",
        data_product_examples: ["Social Media Engagement Report", "Audience Growth Analysis"]
    }
  },
  legal: {
    contract_repository: {
      fields: ["contract_id", "counterparty_name", "contract_type", "effective_date", "expiration_date", "status", "governing_law", "key_clauses"],
      description: "Repository of all legal contracts and agreements.",
      data_product_examples: ["Contract Renewal Management", "Compliance Risk Assessment"]
    }
  },
  logistics: {
    shipment_tracking: {
      fields: ["shipment_id", "order_id", "carrier_name", "tracking_number", "origin", "destination", "dispatch_date", "estimated_delivery_date", "current_status", "last_updated_location"],
      description: "Real-time and historical tracking of shipments.",
      data_product_examples: ["Delivery Performance Monitoring", "Supply Chain Visibility"]
    },
    inventory_levels: {
      fields: ["item_id", "warehouse_id", "quantity_on_hand", "quantity_allocated", "reorder_point", "last_restock_date"],
      description: "Current inventory levels across different warehouses.",
      data_product_examples: ["Stockout Prediction", "Warehouse Space Optimization"]
    }
  },
  finance: {
     general_ledger: {
      fields: ["entry_id", "account_id", "account_name", "date", "debit_amount", "credit_amount", "description", "transaction_type"],
      description: "Core accounting entries for financial reporting.",
      data_product_examples: ["Financial Statement Generation", "Expense Variance Analysis", "Quarterly Expense Breakdown"]
    },
    accounts_payable: {
        fields: ["invoice_id", "vendor_id", "invoice_date", "due_date", "amount_due", "payment_status", "payment_date"],
        description: "Tracks outstanding payments to vendors.",
        data_product_examples: ["Cash Flow Forecasting (Payables)", "Vendor Payment Efficiency"]
    }
  }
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
                  // Optionally, auto-submit this: handleSubmitQuery(); 
                  // but it might be better to let user edit or confirm.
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
        {/* Upper Section: Profile & Department Highlights. Hidden on smaller screens, stacked above chat. */}
        <div className="overflow-y-auto p-3 sm:p-4 lg:border-r lg:flex lg:flex-col gap-4 bg-background/70">
          <UserProfileCard {...mockUserProfile} />
          <DepartmentHighlights 
            departmentName={mockUserProfile.department}
            dataProducts={currentDepartmentProducts}
          />
        </div>

        {/* Lower Section: Chat Interface */}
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
