export enum UserRole {
  TENANT = 'tenant', // Xaridor
  OWNER = 'owner',   // Sotuvchi
  ADMIN = 'admin'    // Super Admin
}

export enum Language {
  UZ = 'uz',
  EN = 'en',
  RU = 'ru'
}

export type Currency = 'UZS' | 'USD';

export interface User {
  id: string;
  name: string;
  email: string;
  password?: string;
  role: UserRole;
  phone?: string;
  telegram?: string;
  bio?: string;
  avatar?: string;
  status: 'active' | 'blocked';
  joinedAt: number;
  isVerified?: boolean;
  walletBalance?: number;
  listingsCount?: number;
  lastActive?: number;
  favorites: string[]; // Array of Property IDs
  verificationDocs?: {
    passport?: string;
    deed?: string;
    status: 'pending' | 'verified' | 'rejected';
    submittedAt?: number;
  };
}

export interface Location {
  lat: number;
  lng: number;
  address: string;
  district?: string;
}

export type PropertyType = 'apartment' | 'house' | 'cottage' | 'office';
export type ListingStatus = 'draft' | 'payment_pending' | 'pending_approval' | 'active' | 'rejected' | 'rented';
export type PlanType = 'simple' | 'pro';

export interface Property {
  id: string;
  ownerId: string;
  title: string;
  description: string;
  price: number; // Stored in USD by convention, converted in UI
  currency: 'USD'; 
  location: Location;
  images: string[];
  amenities: string[];
  specs: {
    rooms: number;
    area: number; // m2
    floor?: number;
    repair?: 'euro' | 'average' | 'black';
  };
  type: PropertyType;
  isPromoted: boolean; // Verified/Green Check
  isFlagged?: boolean;
  status: ListingStatus;
  plan: PlanType;
  paymentReceipt?: string;
  createdAt: number;
  views: number;
  contactPhone?: string;
  contactTelegram?: string;
  isNegotiable?: boolean;
  
  // Traffic / Boost features
  isHighlighted?: boolean; // Bigger card
  isTopPlacement?: boolean; // Always on top
  repostedAt?: number; // Sorting timestamp override
  trafficExpiry?: number; // When boost ends
}

export interface Booking {
  id: string;
  propertyId: string;
  renterId: string;
  date: string;
  time: string;
  status: 'pending' | 'confirmed' | 'cancelled';
  createdAt: number;
}

export interface Message {
  id: string;
  senderId: string;
  receiverId: string;
  propertyId?: string;
  text: string;
  timestamp: number;
  isRead: boolean;
}

export interface BannerAd {
  id: string;
  image: string;
  link: string;
  active: boolean;
  order: number;
}

export interface Story {
  id: string;
  propertyId: string;
  image: string;
  duration: number; // Seconds
  createdAt: number;
  expiresAt?: number;
  order: number;
  active: boolean;
  viewedBy?: string[]; // List of user IDs who viewed it
}

export interface TrafficRequest {
  id: string;
  userId: string;
  propertyId: string;
  type: 'story' | 'highlight' | 'top_placement' | 'repost';
  amount: number;
  receipt: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: number;
  durationDays?: number;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  isRead: boolean;
  timestamp: number;
  link?: string;
}

export interface SystemConfig {
  // Payments
  paymentCardNumber: string;
  paymentCardName: string;
  paymentCardDesc: string;
  
  // Plans
  planPriceSimple: number;
  planPricePro: number;
  planDiscount: number; // Percentage 0-100
  
  // Paid Features Pricing
  priceStory: number;
  priceBoost: number;
  priceVerifiedBadge: number;
  priceHighlight: number; // Big Card
}

export interface AdminStats {
  totalRevenue: number;
  totalUsers: number;
  totalListings: number;
}