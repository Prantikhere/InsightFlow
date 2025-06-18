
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

function createSamplePendingProducts(): StoredDerivedProduct[] {
  const now = new Date().toISOString();
  const sampleProducts: StoredDerivedProduct[] = [
    {
      id: `seed-${Date.now()}-1`,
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
      createdAt: now,
      updatedAt: now,
    },
    {
      id: `seed-${Date.now()}-2`,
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
      createdAt: now,
      updatedAt: now,
    },
    {
      id: `seed-${Date.now()}-3`,
      product: {
        derivedProductName: "Employee Attrition Risk Predictor",
        derivedProductDescription: "Analyzes HR data including performance, tenure, and leave patterns to predict potential employee attrition risks.",
        derivedProductFields: ["employee_id", "department", "role", "tenure_months", "last_performance_rating", "leave_frequency", "attrition_risk_score", "manager_feedback_sentiment"],
        sourceSchemas: [
          { sourceSystem: "HRM Systems", schemaName: "Employee Master" },
          { sourceSystem: "HRM Systems", schemaName: "Leave Requests" }
        ],
        justification: "Enables proactive retention strategies by identifying employees who might be at risk of leaving, based on historical patterns and HR metrics."
      },
      status: 'pending',
      createdAt: now,
      updatedAt: now,
    }
  ];
  return sampleProducts;
}


export function getDerivedProducts(): StoredDerivedProduct[] {
  if (typeof window === 'undefined') {
    return [];
  }

  const rawItem = window.localStorage.getItem(STORAGE_KEY);

  // Seed if the key doesn't exist, or if it explicitly stores an empty array string,
  // or if it's otherwise considered "effectively empty" for the purpose of the prototype.
  if (rawItem === null || rawItem === '[]') {
    const initialProducts = createSamplePendingProducts();
    setLocalStorageItem(STORAGE_KEY, initialProducts);
    return initialProducts;
  }

  try {
    const products = JSON.parse(rawItem);
    // Ensure what we parsed is actually an array.
    if (Array.isArray(products)) {
      return products as StoredDerivedProduct[];
    }
    // If not an array (e.g., corrupted data that's valid JSON but not an array), treat as needing a re-seed.
    console.warn('Stored derived products in localStorage was not an array. Re-seeding.');
    const initialProducts = createSamplePendingProducts();
    setLocalStorageItem(STORAGE_KEY, initialProducts);
    return initialProducts;
  } catch (error) {
    // If parsing fails (corrupted JSON), re-seed.
    console.error('Error parsing derived products from localStorage. Re-seeding.', error);
    const initialProducts = createSamplePendingProducts();
    setLocalStorageItem(STORAGE_KEY, initialProducts);
    return initialProducts;
  }
}

export function addDerivedProduct(productDetails: GenerateDerivedDataProductOutput): StoredDerivedProduct {
  const products = getDerivedProducts(); // Ensures store is initialized/seeded if needed
  const newProduct: StoredDerivedProduct = {
    id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`, // Simple unique ID
    product: productDetails,
    status: 'pending',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  products.unshift(newProduct); // Add to the beginning of the list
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

