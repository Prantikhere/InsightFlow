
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

const enterpriseDataSchemas = {
  crm: {
    customer_profile: {
      fields: ["customer_id", "name", "email", "phone", "address", "signup_date", "last_interaction_date", "total_spend", "lead_source"],
      description: "Comprehensive information about each customer.",
      data_product_examples: ["Customer Segmentation Analysis", "Lead Conversion Tracking"]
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
      data_product_examples: ["Headcount Analysis", "Compensation Benchmarking"]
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
      data_product_examples: ["Inventory Optimization", "Product Profitability Analysis"]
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
      data_product_examples: ["Sales Performance Dashboard", "Regional Sales Trends"]
    },
    sales_pipeline: {
      fields: ["deal_id", "deal_name", "stage", "expected_close_date", "amount", "probability", "owner_id", "created_date"],
      description: "Tracks potential sales deals through various stages.",
      data_product_examples: ["Sales Forecast Accuracy", "Pipeline Conversion Rates"]
    }
  },
  marketing: {
    campaign_performance: {
      fields: ["campaign_id", "name", "start_date", "end_date", "budget", "channel", "impressions", "clicks", "conversions", "roi"],
      description: "Performance metrics for marketing campaigns.",
      data_product_examples: ["Campaign ROI Analysis", "Channel Effectiveness Comparison"]
    },
    website_analytics: {
      fields: ["session_id", "user_id", "timestamp", "page_views", "bounce_rate", "avg_session_duration", "traffic_source", "device_type"],
      description: "Data on website visitor behavior and engagement.",
      data_product_examples: ["User Journey Optimization", "Content Engagement Insights"]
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
      data_product_examples: ["Financial Statement Generation", "Expense Variance Analysis"]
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
            I have access to data from CRM, HRM, ERP, Sales, Marketing, Legal, Logistics, and Finance systems.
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
      
      // Pass the entire enterpriseDataSchemas as the "knowledge base"
      const insightsResult = await generateDataInsights({ 
        query: interpretationResult.interpretedQuery, 
        data: JSON.stringify(enterpriseDataSchemas) 
      });

      let aiResponseContent = insightsResult.insights;
      if (insightsResult.clarificationQuestion) {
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
                    placeholder="Ask InsightFlow about your CRM, Sales, HRM, ERP data..."
                />
            </CardContent>
        </Card>
      </div>
    </div>
  );
}

