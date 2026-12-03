export type UserRole = 'customer' | 'super_admin' | 'ops_manager' | 'technician';

export interface AuthSession {
  role: UserRole;
  name: string;
  identifier: string;
  technicianId?: string;
  twoFactorVerified?: boolean;
  expiresAt?: number;
}

export type MumbaiZoneId =
  | 'andheri_west'
  | 'bandra_juhu'
  | 'powai_chandivali'
  | 'south_mumbai'
  | 'thane_west'
  | 'navi_mumbai';

export interface MumbaiZone {
  id: MumbaiZoneId;
  name: string;
  localities: string[];
  pincodes: string[];
  travelFee: number;
  surgePercent: number;
  dailyCapacity: number;
  bookedSlotsToday: number;
}

export type ServiceCategory =
  | 'home_deep'
  | 'sofa_mattress'
  | 'car_bike'
  | 'commercial'
  | 'addon';

export interface ServiceItem {
  id: string;
  name: string;
  category: ServiceCategory;
  description: string;
  durationMins: number;
  basePrice: number;
  unitLabel: string;
  visible: boolean;
  image?: string;
  sopSteps: string[];
}

export interface AddOnItem {
  id: string;
  name: string;
  price: number;
  durationMins: number;
  visible: boolean;
}

export interface PricingConfig {
  weekendSurgeEnabled: boolean;
  weekendSurgePercent: number;
  festivePricingEnabled: boolean;
  festiveLabel: string;
  festiveSurgePercent: number;
  commercialRatePerSqFt: number;
  gstRatePercent: number; // 18% split as 9% CGST + 9% SGST
}

export type BookingStatus =
  | 'Booked'
  | 'Technician Assigned'
  | 'Out for Service'
  | 'In Progress'
  | 'Completed';

export type PaymentMode = 'Pay Online (UPI/Card)' | 'Pay After Service (UPI QR / Cash)';

export type PaymentCollectionMethod = 'Online UPI' | 'Online Card' | 'On-Site UPI QR' | 'Cash';

export type PaymentStatus = 'Paid' | 'Pending';

export interface SopChecklistItem {
  id: string;
  label: string;
  completed: boolean;
}

export interface ProofPhotos {
  beforeUrl?: string;
  afterUrl?: string;
  capturedAt?: string;
  gpsTag?: string;
}

export interface Booking {
  id: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  zoneId: MumbaiZoneId;
  locality: string;
  pincode: string;
  addressLine: string;
  societyNote?: string;
  serviceId: string;
  serviceName: string;
  addonIds: string[];
  addonNames: string[];
  scheduledDate: string; // YYYY-MM-DD
  timeSlot: string;
  status: BookingStatus;
  startOtp: string;
  otpVerified: boolean;
  assignedTechnicianId?: string;
  arrivedGps?: string;
  arrivedAt?: string;
  startedAt?: string;
  completedAt?: string;
  sopChecklist: SopChecklistItem[];
  proofPhotos: ProofPhotos;
  subtotal: number;
  travelAndSurgeFee: number;
  cgst: number;
  sgst: number;
  totalAmount: number;
  paymentMode: PaymentMode;
  paymentMethod?: PaymentCollectionMethod;
  paymentStatus: PaymentStatus;
  cashDepositedToOffice?: boolean;
  rating?: number;
  reviewPromptSent?: boolean;
  invoiceNumber: string;
}

export type KycStatus = 'Verified' | 'Pending';

export interface Technician {
  id: string;
  name: string;
  phone: string;
  pin: string;
  homeZoneId: MumbaiZoneId;
  currentLocation: string;
  skills: string[];
  activeWorkload: number;
  maxDailyJobs: number;
  aadhaarVerified: KycStatus;
  policeVerification: KycStatus;
  punchedInToday: boolean;
  punchInTime?: string;
  punchInGps?: string;
  commissionPerJob: number;
  baseMonthlySalary: number;
  cashInHand: number;
  rating: number;
  completedJobsMonth: number;
}

export interface CustomerRecord {
  id: string;
  name: string;
  phone: string;
  email: string;
  primaryLocality: string;
  pincode: string;
  ltv: number;
  totalBookings: number;
  lastBookingDate: string;
  privateNotes: string;
  activeAmcPlan?: string;
}

export type LeadType = 'Commercial >5,000 sq.ft.' | 'Abandoned Cart' | 'AMC Inquiry';

export interface LeadItem {
  id: string;
  type: LeadType;
  contactName: string;
  phone: string;
  locality: string;
  estimatedValue: number;
  details: string;
  createdAt: string;
  status: 'New' | 'WhatsApp Sent' | 'Converted';
}

export interface AmcPlan {
  id: string;
  name: string;
  cadence: string;
  targetAudience: string;
  price: number;
  visitsPerYear: number;
  inclusions: string[];
}
