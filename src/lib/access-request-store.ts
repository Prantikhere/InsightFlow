
/**
 * @fileOverview Functions to manage user access requests using localStorage.
 */

export type AccessRequestStatus = 'pending' | 'approved' | 'rejected';

export interface AccessRequest {
  id: string;
  userName: string;
  userDepartment: string;
  userDesignation: string;
  requestedAccessLevel: string; // e.g., "CRM, Sales, Marketing Data"
  status: AccessRequestStatus;
  rejectionReason?: string;
  createdAt: string;
  updatedAt: string;
}

const STORAGE_KEY_ACCESS_REQUESTS = 'userAccessRequests';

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

function createSampleAccessRequests(): AccessRequest[] {
  const now = new Date();
  return [
    {
      id: `accessreq-${Date.now()}-1`,
      userName: 'Aisha Khan',
      userDepartment: 'Marketing',
      userDesignation: 'Campaign Analyst',
      requestedAccessLevel: 'CRM Customer Segments, Marketing Campaign Performance',
      status: 'pending',
      createdAt: new Date(now.getTime() - 86400000).toISOString(), // Yesterday
      updatedAt: new Date(now.getTime() - 86400000).toISOString(),
    },
    {
      id: `accessreq-${Date.now()}-2`,
      userName: 'Rohan Patel',
      userDepartment: 'Sales',
      userDesignation: 'Regional Manager',
      requestedAccessLevel: 'Full Sales Transaction Data, CRM Interaction Logs for Sales Team',
      status: 'pending',
      createdAt: now.toISOString(),
      updatedAt: now.toISOString(),
    },
    {
      id: `accessreq-${Date.now()}-3`,
      userName: 'Ananya Reddy',
      userDepartment: 'Operations',
      userDesignation: 'Logistics Coordinator',
      requestedAccessLevel: 'Logistics Shipment Tracking, ERP Inventory Levels',
      status: 'approved',
      createdAt: new Date(now.getTime() - 172800000).toISOString(), // Two days ago
      updatedAt: new Date(now.getTime() - 86400000).toISOString(), // Approved yesterday
    },
     {
      id: `accessreq-${Date.now()}-4`,
      userName: 'Vikram Singh',
      userDepartment: 'Finance',
      userDesignation: 'Junior Accountant',
      requestedAccessLevel: 'General Ledger (Read-Only)',
      status: 'rejected',
      rejectionReason: 'Access to full GL not appropriate for role. Please specify report needs.',
      createdAt: new Date(now.getTime() - 259200000).toISOString(), // Three days ago
      updatedAt: new Date(now.getTime() - 172800000).toISOString(), // Rejected two days ago
    },
  ];
}

export function getAccessRequests(): AccessRequest[] {
   if (typeof window === 'undefined') {
    return [];
  }
  const rawItem = window.localStorage.getItem(STORAGE_KEY_ACCESS_REQUESTS);
  if (rawItem === null || rawItem === '[]') { 
    const initialRequests = createSampleAccessRequests();
    setLocalStorageItem(STORAGE_KEY_ACCESS_REQUESTS, initialRequests);
    return initialRequests;
  }
  try {
    const requests = JSON.parse(rawItem) as AccessRequest[];
    if (Array.isArray(requests)) {
        // Ensure all sample requests are present if some exist but not all
        const sampleRequestIds = createSampleAccessRequests().map(r => r.id); // Generate current sample IDs
        const existingRequestIds = new Set(requests.map(r => r.id));
        const missingSamples = createSampleAccessRequests().filter(sr => !sampleRequestIds.some(id => sr.id.startsWith(id.substring(0, id.lastIndexOf('-')))) && !existingRequestIds.has(sr.id) );
        // A bit complex to ensure dynamic sample IDs don't cause re-seeding if only timestamp changed
        // Simplified: just check if any of the 'named' samples are missing based on structure.
        // For a robust solution, stable IDs for samples would be better. Here, assume if count is off, re-add.
        
        // This simplified check might add duplicates if user adds then clears and code changes sample names.
        // For prototype, ensuring samples exist if initial list seems incomplete.
        const baseSampleUserNames = ["Aisha Khan", "Rohan Patel", "Ananya Reddy", "Vikram Singh"];
        const hasAllBaseSamples = baseSampleUserNames.every(name => requests.some(r => r.userName === name));

        if (!hasAllBaseSamples && requests.length < baseSampleUserNames.length) {
            const currentSampleRequests = createSampleAccessRequests();
            const requestsToConsider = [...requests];
            currentSampleRequests.forEach(sample => {
                if (!requestsToConsider.some(r => r.userName === sample.userName && r.userDepartment === sample.userDepartment)) {
                    requestsToConsider.push(sample);
                }
            });
            const finalRequests = requestsToConsider.sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
            setLocalStorageItem(STORAGE_KEY_ACCESS_REQUESTS, finalRequests);
            return finalRequests;
        }
        return requests.sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }
    console.warn('Stored access requests in localStorage was not an array. Re-seeding.');
    const initialRequests = createSampleAccessRequests();
    setLocalStorageItem(STORAGE_KEY_ACCESS_REQUESTS, initialRequests);
    return initialRequests;
  } catch (error) {
    console.error('Error parsing access requests from localStorage. Re-seeding.', error);
    const initialRequests = createSampleAccessRequests();
    setLocalStorageItem(STORAGE_KEY_ACCESS_REQUESTS, initialRequests);
    return initialRequests;
  }
}

export function addAccessRequest(requestDetails: Omit<AccessRequest, 'id' | 'status' | 'createdAt' | 'updatedAt'>): AccessRequest {
  const requests = getAccessRequests();
  const newRequest: AccessRequest = {
    id: `accessreq-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    ...requestDetails,
    status: 'pending',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  requests.unshift(newRequest);
  setLocalStorageItem(STORAGE_KEY_ACCESS_REQUESTS, requests);
  return newRequest;
}

export function updateAccessRequestStatus(
  id: string,
  status: AccessRequestStatus,
  rejectionReason?: string
): AccessRequest | null {
  const requests = getAccessRequests();
  const requestIndex = requests.findIndex(r => r.id === id);
  if (requestIndex > -1) {
    requests[requestIndex].status = status;
    requests[requestIndex].updatedAt = new Date().toISOString();
    if (status === 'rejected' && rejectionReason) {
      requests[requestIndex].rejectionReason = rejectionReason;
    } else if (status !== 'rejected') {
      delete requests[requestIndex].rejectionReason;
    }
    setLocalStorageItem(STORAGE_KEY_ACCESS_REQUESTS, requests);
    return requests[requestIndex];
  }
  return null;
}

export function getPendingAccessRequests(): AccessRequest[] {
  return getAccessRequests().filter(r => r.status === 'pending');
}

export function getHandledAccessRequests(): AccessRequest[] {
  return getAccessRequests().filter(r => r.status === 'approved' || r.status === 'rejected');
}
