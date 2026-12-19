export type AudienceMode = 'home' | 'business';

export type OrderStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled';

export interface ServiceOption {
  id: string;
  title: string;
  shortTitle: string;
  description: string;
  pricePerSqm: number;
  basePrice: number;
  minHours: number;
  includes: string[];
}

export interface FrequencyOption {
  id: string;
  label: string;
  discountRate: number;
  note?: string;
}

export interface AddonOption {
  id: string;
  label: string;
  price: number;
  unitLabel?: string;
  durationMinutes: number;
}

export interface PricingInput {
  mode: AudienceMode;
  serviceId: string;
  areaSqm: number;
  zonesCount: number; // bathrooms for home, key zones/restrooms for business
  frequencyId: string;
  addonIds: string[];
  promoCode: string;
}

export interface PricingBreakdown {
  baseTotal: number;
  areaTotal: number;
  zonesTotal: number;
  addonsTotal: number;
  subtotal: number;
  frequencyDiscountAmount: number;
  frequencyDiscountRate: number;
  promoDiscountAmount: number;
  promoValid: boolean;
  promoMessage: string | null;
  appliedPromoCode: string | null;
  total: number;
  estimatedHours: number;
  crewSize: number;
}

export interface AudienceContent {
  mode: AudienceMode;
  toggleLabel: string;
  heroEyebrow: string;
  heroHeadline: string;
  heroSubtitle: string;
  heroPrimaryCta: string;
  heroSecondaryCta: string;
  heroImage: string;
  heroImageAlt: string;
  heroImageCaption: string;
  upperBgImage: string;
  upperBgAlt: string;
  lowerBgImage: string;
  lowerBgAlt: string;
  heroMetrics: {
    value: string;
    label: string;
  }[];
  showcaseTitle: string;
  showcaseSubtitle: string;
  showcasePrimaryImage: string;
  showcasePrimaryAlt: string;
  showcasePrimaryTitle: string;
  showcasePrimaryDesc: string;
  showcasePrimaryMeta: string;
  showcaseSecondaryImage: string;
  showcaseSecondaryAlt: string;
  showcaseSecondaryTitle: string;
  showcaseSecondaryDesc: string;
  showcaseSecondaryMeta: string;
  standardsTitle: string;
  standardsSubtitle: string;
  standards: {
    index: string;
    title: string;
    description: string;
    detail: string;
  }[];
  proofTitle: string;
  proofSubtitle: string;
  testimonials: {
    quote: string;
    author: string;
    role: string;
    location: string;
    metric: string;
  }[];
  calculatorTitle: string;
  calculatorSubtitle: string;
  areaLabel: string;
  areaMin: number;
  areaMax: number;
  areaStep: number;
  defaultArea: number;
  zonesLabel: string;
  zonesMin: number;
  zonesMax: number;
  defaultZones: number;
  promoHint: string;
  billingNote: string;
  services: ServiceOption[];
  frequencies: FrequencyOption[];
  addons: AddonOption[];
}

export interface BookingFormValues {
  contactName: string;
  phone: string;
  address: string;
  district: string;
  scheduledDate: string;
  scheduledTime: string;
  companyName: string;
  inn: string;
  notes: string;
}

export interface ValidationErrors {
  contactName?: string;
  phone?: string;
  address?: string;
  scheduledDate?: string;
  scheduledTime?: string;
  companyName?: string;
  inn?: string;
}

export interface OrderRecord {
  id: string;
  ownerId: string;
  mode: AudienceMode;
  serviceId: string;
  serviceTitle: string;
  areaSqm: number;
  zonesCount: number;
  frequencyId: string;
  frequencyLabel: string;
  addonIds: string[];
  addonLabels: string[];
  promoCode: string;
  totalPrice: number;
  estimatedHours: number;
  crewSize: number;
  status: OrderStatus;
  scheduledDate: string;
  scheduledTime: string;
  address: string;
  district: string;
  contactName: string;
  phone: string;
  companyName: string;
  inn: string;
  notes: string;
  createdAt: Date | null;
  updatedAt: Date | null;
}

export interface AddressRecord {
  id: string;
  ownerId: string;
  label: string;
  address: string;
  district: string;
  mode: AudienceMode;
  defaultAreaSqm: number;
  createdAt: Date | null;
}

export interface UserProfile {
  ownerId: string;
  displayName: string;
  email: string;
  phone: string;
  preferredMode: AudienceMode;
  companyName: string;
  inn: string;
  updatedAt: Date | null;
}
