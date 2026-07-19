import { Product } from './catalog.js';

export interface Submission {
  id: string;
  beforeImage: string;
  afterImage: string;
  style: 'modern' | 'japandi' | 'mid-century';
  budget_cents: number;
  width_in: number | null;
  products?: Product[];
  subtotal_cents: number;
  createdAt: string;
  insights?: {
    visible_existing_elements: string[];
    constraints: string[];
    unknowns: string[];
  };
  repaired?: boolean;
  fallback_used?: boolean;
  renderImages?: string[];
  renderFallback?: boolean;
  activeRenderIndex?: number;
}

export interface ScopeTask {
  id: string;
  name: string;
  description: string;
  standardPenaltyCents: number;
}

export interface BidItem {
  taskId: string;
  costCents: number | null; // null if excluded/omitted
  notes?: string;
}

export interface InstallerBid {
  id: string;
  contractorName: string;
  rating: number;
  reviewsCount: number;
  licenseNumber: string;
  warrantyPeriod: string;
  items: BidItem[];
}
