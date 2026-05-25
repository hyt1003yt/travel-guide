// 用户输入的旅行偏好
export interface TravelFormData {
  destination: string;
  travelDate?: string;
  days: number;
  budget: BudgetLevel;
  styles: TravelStyle[];
  companions: CompanionType;
  diet: DietPreference[];
  accommodation: AccommodationType;
}

export type BudgetLevel = 'economy' | 'comfort' | 'luxury';

export type TravelStyle =
  | 'nature'
  | 'city'
  | 'food'
  | 'adventure'
  | 'family'
  | 'photo';

export type CompanionType = 'solo' | 'couple' | 'family' | 'friends' | 'elderly';

export type DietPreference = 'none' | 'no-spicy' | 'halal' | 'vegetarian' | 'seafood';

export type AccommodationType = 'any' | 'hotel' | 'bnb' | 'hostel';

export type Credibility = 'verified' | 'ai_generated' | 'unverified';

// AI 返回的完整攻略
export interface TravelGuide {
  overview: Overview;
  dailyPlan: DayPlan[];
  attractions: Attraction[];
  food: FoodCategory[];
  accommodation: AccommodationSection;
  transportation: TransportationGuide;
  budget: BudgetEstimate;
}

export interface Overview {
  destination: string;
  days: number;
  month: string;
  weather: WeatherInfo;
  styleSummary: string;
}

export interface WeatherInfo {
  temp: string;
  condition: string;
  advice: string;
}

export interface DayPlan {
  day: number;
  title: string;
  morning: ActivityItem;
  lunch: MealItem;
  afternoon: ActivityItem;
  dinner: MealItem;
  evening: ActivityItem;
}

export interface ActivityItem {
  name: string;
  description: string;
  duration: string;
  credibility: Credibility;
  ticketPrice?: string;
  ticketCredibility?: Credibility;
  openingHours?: string;
  openingHoursCredibility?: Credibility;
  rating?: number;
}

export interface MealItem {
  name: string;
  description: string;
  avgPrice: string;
  credibility: Credibility;
}

export interface Attraction {
  name: string;
  description: string;
  suggestedDuration: string;
  ticketPrice: string;
  ticketCredibility: Credibility;
  openingHours: string;
  openingHoursCredibility: Credibility;
  rating: number;
  dayIndex?: number;
}

export interface FoodCategory {
  category: string;
  items: FoodItem[];
}

export interface FoodItem {
  name: string;
  restaurant?: string;
  avgPrice: string;
  description: string;
  credibility: Credibility;
}

export interface AccommodationSection {
  recommendedArea: string;
  areaReason: string;
  options: AccommodationOption[];
}

export interface AccommodationOption {
  name: string;
  level: BudgetLevel;
  priceRange: string;
  reason: string;
  credibility: Credibility;
}

export interface TransportationGuide {
  arrival: string;
  cityTransport: string;
  intercity?: string;
  tips: string;
}

export interface BudgetEstimate {
  total: string;
  items: BudgetItem[];
}

export interface BudgetItem {
  category: string;
  amount: string;
  percentage: number;
}
