
/**
 * @fileOverview Functions to manage the storage of AI-generated derived data products using localStorage.
 */

import type { GenerateDerivedDataProductOutput, DerivedProductSourceSchema } from '@/ai/flows/generate-derived-data-product-flow';

export type DerivedProductStatus = 'pending' | 'approved' | 'rejected';

export interface StoredDerivedProduct {
  id: string;
  product: GenerateDerivedDataProductOutput;
  status: DerivedProductStatus;
  createdAt: string;
  updatedAt: string;
}

const STORAGE_KEY = 'derivedDataProducts';

// Helper function to safely interact with localStorage
function getLocalStorageItem<T>(key: string, defaultValue: T): T {
  if (typeof window === 'undefined') {
    return defaultValue;
  }
  try {
    const item = window.localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  } catch (error) {
    console.error('Error reading from localStorage', error);
    return defaultValue;
  }
}

function setLocalStorageItem<T>(key: string, value: T): void {
  if (typeof window === 'undefined') {
    return;
  }
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error('Error writing to localStorage', error);
  }
}

function createInitialDerivedProducts(): StoredDerivedProduct[] {
  const now = new Date();
  const sampleProducts: StoredDerivedProduct[] = [
    {
      id: `seed-${Date.now()}-1-pending`,
      product: {
        derivedProductName: "Regional Customer Lifetime Value",
        derivedProductDescription: "Combines CRM customer data with Sales transaction history to estimate the lifetime value of customers segmented by region.",
        derivedProductFields: ["region", "customer_id", "estimated_clv", "total_purchase_amount", "first_purchase_date", "last_purchase_date", "average_order_value"],
        sourceSchemas: [
          { sourceSystem: "CRM Systems", schemaName: "Customer Profile" },
          { sourceSystem: "Sales Systems", schemaName: "Sales Transactions" }
        ],
        justification: "Provides a key metric for understanding regional performance and targeting high-value customer segments by analyzing purchase patterns and customer longevity."
      },
      status: 'pending',
      createdAt: new Date(now.getTime() - 86400000 * 2).toISOString(), // 2 days ago
      updatedAt: new Date(now.getTime() - 86400000 * 2).toISOString(),
    },
    {
      id: `seed-${Date.now()}-2-pending`,
      product: {
        derivedProductName: "Product Campaign Effectiveness",
        derivedProductDescription: "Links marketing campaign data with product sales data to determine the direct impact of specific campaigns on product performance.",
        derivedProductFields: ["product_id", "product_name", "campaign_id", "campaign_name", "sales_lift_attributed_to_campaign", "campaign_roi_for_product", "incremental_units_sold"],
        sourceSchemas: [
          { sourceSystem: "Marketing Systems", schemaName: "Campaign Performance" },
          { sourceSystem: "ERP Systems", schemaName: "Product Catalog" },
          { sourceSystem: "Sales Systems", schemaName: "Sales Transactions" }
        ],
        justification: "Offers granular insight into how marketing efforts translate to sales for individual products, optimizing marketing spend and campaign strategies."
      },
      status: 'pending',
      createdAt: new Date(now.getTime() - 86400000 * 1).toISOString(), // 1 day ago
      updatedAt: new Date(now.getTime() - 86400000 * 1).toISOString(),
    },
    {
      id: `seed-${Date.now()}-3-rejected`,
      product: {
        derivedProductName: "Cross-Departmental Project Overlap Analysis",
        derivedProductDescription: "Identifies potential overlaps or conflicts between projects across different departments by analyzing ERP project data and HRM resource allocation.",
        derivedProductFields: ["project_id_dept_A", "project_id_dept_B", "shared_resource_id", "overlap_description", "conflict_risk_level"],
        sourceSchemas: [
          { sourceSystem: "ERP Systems", schemaName: "Purchase Orders" }, // Example, could be a specific Project schema
          { sourceSystem: "HRM Systems", schemaName: "Employee Master" }
        ],
        justification: "Initial concept showed promise for resource optimization, but current schema definitions lack the granularity to reliably identify true overlaps. Needs refined project phase and resource task data from source systems."
      },
      status: 'rejected',
      createdAt: new Date(now.getTime() - 86400000 * 3).toISOString(), // 3 days ago
      updatedAt: new Date(now.getTime() - 86400000 * 1).toISOString(), // Rejected 1 day ago
    },
    {
      id: `seed-${Date.now()}-4-rejected`,
      product: {
        derivedProductName: "Real-time Customer Sentiment Trend",
        derivedProductDescription: "Aggregates customer interaction logs from CRM and social media mentions to provide a live sentiment score across platforms.",
        derivedProductFields: ["timestamp", "overall_sentiment_score", "positive_mentions_count", "negative_mentions_count", "neutral_mentions_count", "dominant_topics"],
        sourceSchemas: [
          { sourceSystem: "CRM Systems", schemaName: "Interaction Logs" },
          { sourceSystem: "Marketing Systems", schemaName: "Social Media Engagement" }
        ],
        justification: "Technical feasibility of 'real-time' processing with current batch data sources is a concern. Sentiment analysis model needs further validation for accuracy and bias before production use."
      },
      status: 'rejected',
      createdAt: new Date(now.getTime() - 86400000 * 4).toISOString(), // 4 days ago
      updatedAt: new Date(now.getTime() - 86400000 * 2).toISOString(), // Rejected 2 days ago
    }
  ];
  return sampleProducts;
}


export function getDerivedProducts(): StoredDerivedProduct[] {
  if (typeof window === 'undefined') {
    return [];
  }

  const rawItem = window.localStorage.getItem(STORAGE_KEY);

  if (rawItem === null || rawItem === '[]') {
    const initialProducts = createInitialDerivedProducts();
    setLocalStorageItem(STORAGE_KEY, initialProducts);
    return initialProducts;
  }

  try {
    const products = JSON.parse(rawItem);
    if (Array.isArray(products)) {
        // Check if sample products are missing (e.g., after a code update or if localStorage was partially cleared)
        const existingProductIds = new Set(products.map(p => p.id));
        const allSampleProducts = createInitialDerivedProducts();
        const missingSamples = allSampleProducts.filter(sp => !existingProductIds.has(sp.id));

        if (missingSamples.length > 0) {
            const combinedProducts = [...products, ...missingSamples].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
            setLocalStorageItem(STORAGE_KEY, combinedProducts);
            return combinedProducts;
        }
        return (products as StoredDerivedProduct[]).sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }
    console.warn('Stored derived products in localStorage was not an array. Re-seeding.');
    const initialProducts = createInitialDerivedProducts();
    setLocalStorageItem(STORAGE_KEY, initialProducts);
    return initialProducts;
  } catch (error) {
    console.error('Error parsing derived products from localStorage. Re-seeding.', error);
    const initialProducts = createInitialDerivedProducts();
    setLocalStorageItem(STORAGE_KEY, initialProducts);
    return initialProducts;
  }
}

export function addDerivedProduct(productDetails: GenerateDerivedDataProductOutput): StoredDerivedProduct {
  const products = getDerivedProducts(); 
  const newProduct: StoredDerivedProduct = {
    id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`, 
    product: productDetails,
    status: 'pending',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  products.unshift(newProduct); 
  setLocalStorageItem(STORAGE_KEY, products);
  return newProduct;
}

export function updateDerivedProductStatus(id: string, status: DerivedProductStatus): StoredDerivedProduct | null {
  const products = getDerivedProducts();
  const productIndex = products.findIndex(p => p.id === id);
  if (productIndex > -1) {
    products[productIndex].status = status;
    products[productIndex].updatedAt = new Date().toISOString();
    setLocalStorageItem(STORAGE_KEY, products);
    return products[productIndex];
  }
  return null;
}

export function getApprovedDerivedProducts(): StoredDerivedProduct[] {
  return getDerivedProducts().filter(p => p.status === 'approved');
}

export function getPendingDerivedProducts(): StoredDerivedProduct[] {
  return getDerivedProducts().filter(p => p.status === 'pending');
}

export function getRejectedDerivedProducts(): StoredDerivedProduct[] {
    return getDerivedProducts().filter(p => p.status === 'rejected');
}

export function getPendingOrRejectedDerivedProducts(): StoredDerivedProduct[] {
  return getDerivedProducts().filter(p => p.status === 'pending' || p.status === 'rejected');
}

export function findDerivedProductById(id: string): StoredDerivedProduct | undefined {
    return getDerivedProducts().find(p => p.id === id);
}

