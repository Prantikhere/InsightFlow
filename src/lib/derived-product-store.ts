
'use server';
/**
 * @fileOverview Functions to manage the storage of AI-generated derived data products using localStorage.
 */

import type { GenerateDerivedDataProductOutput } from '@/ai/flows/generate-derived-data-product-flow';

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

export function getDerivedProducts(): StoredDerivedProduct[] {
  return getLocalStorageItem<StoredDerivedProduct[]>(STORAGE_KEY, []);
}

export function addDerivedProduct(productDetails: GenerateDerivedDataProductOutput): StoredDerivedProduct {
  const products = getDerivedProducts();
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
