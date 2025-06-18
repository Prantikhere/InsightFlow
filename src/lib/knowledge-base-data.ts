
import React, { type ReactElement } from 'react';
import {
  Users,
  Briefcase,
  Package,
  LineChart,
  Megaphone,
  Gavel,
  Truck,
  Landmark,
  Database
} from 'lucide-react';

export interface SchemaDetail {
  fields: string[];
  description: string;
  data_product_examples: string[];
}

export interface DataSourceSchema {
  [schemaName: string]: SchemaDetail;
}

export interface DataSource {
  title: string;
  icon: string;
  schemas: DataSourceSchema;
}

export interface EnterpriseDataSources {
  [sourceKey: string]: DataSource;
}

export const enterpriseDataSchemas: EnterpriseDataSources = {
  crm: {
    title: "CRM Systems",
    icon: "Users",
    schemas: {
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
    }
  },
  hrm: {
    title: "HRM Systems",
    icon: "Briefcase",
    schemas: {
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
    }
  },
  erp: {
    title: "ERP Systems",
    icon: "Package",
    schemas: {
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
    }
  },
  sales: {
    title: "Sales Systems",
    icon: "LineChart",
    schemas: {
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
    }
  },
  marketing: {
    title: "Marketing Systems",
    icon: "Megaphone",
    schemas: {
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
    }
  },
  legal: {
    title: "Legal Systems",
    icon: "Gavel",
    schemas: {
      contract_repository: {
        fields: ["contract_id", "counterparty_name", "contract_type", "effective_date", "expiration_date", "status", "governing_law", "key_clauses"],
        description: "Repository of all legal contracts and agreements.",
        data_product_examples: ["Contract Renewal Management", "Compliance Risk Assessment"]
      }
    }
  },
  logistics: {
    title: "Logistics Systems",
    icon: "Truck",
    schemas: {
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
    }
  },
  finance: {
    title: "Finance Systems",
    icon: "Landmark",
    schemas: {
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
  }
};


export type DataSourceKey = keyof EnterpriseDataSources;
// This ensures that SchemaKey is correctly typed based on a specific DataSourceKey
export type SchemaKey<T_DataSourceKey extends DataSourceKey> = keyof EnterpriseDataSources[T_DataSourceKey]['schemas'];


export function getIcon(iconName: string): ReactElement {
  const iconProps = { className: "h-5 w-5 mr-2 text-primary" };
  switch (iconName) {
    case "Users":
      return React.createElement(Users, iconProps);
    case "Briefcase":
      return React.createElement(Briefcase, iconProps);
    case "Package":
      return React.createElement(Package, iconProps);
    case "LineChart":
      return React.createElement(LineChart, iconProps);
    case "Megaphone":
      return React.createElement(Megaphone, iconProps);
    case "Gavel":
      return React.createElement(Gavel, iconProps);
    case "Truck":
      return React.createElement(Truck, iconProps);
    case "Landmark":
      return React.createElement(Landmark, iconProps);
    case "Database":
      return React.createElement(Database, iconProps);
    default:
      // Fallback icon if no match
      return React.createElement(Database, iconProps);
  }
}
