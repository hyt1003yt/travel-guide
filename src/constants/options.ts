import type { BudgetLevel, TravelStyle, CompanionType, DietPreference, AccommodationType } from '../types/travel';

export const BUDGET_OPTIONS: { value: BudgetLevel; label: string; desc: string }[] = [
  { value: 'economy', label: '经济型', desc: '青旅/快捷酒店，公共交通，小吃为主' },
  { value: 'comfort', label: '舒适型', desc: '三星酒店/民宿，打车+地铁，特色餐厅' },
  { value: 'luxury', label: '豪华型', desc: '五星酒店，专车/租车，米其林/黑珍珠' },
];

export const STYLE_OPTIONS: { value: TravelStyle; label: string; icon: string }[] = [
  { value: 'nature', label: '自然风光', icon: '🏔️' },
  { value: 'city', label: '城市人文', icon: '🏛️' },
  { value: 'food', label: '美食探店', icon: '🍜' },
  { value: 'adventure', label: '户外探险', icon: '🧗' },
  { value: 'family', label: '亲子休闲', icon: '👨‍👩‍👧' },
  { value: 'photo', label: '网红打卡', icon: '📸' },
];

export const COMPANION_OPTIONS: { value: CompanionType; label: string; desc: string }[] = [
  { value: 'solo', label: '独自出行', desc: '自由随性，注重体验' },
  { value: 'couple', label: '情侣出游', desc: '浪漫氛围，精致体验' },
  { value: 'family', label: '亲子出游', desc: '安全第一，寓教于乐' },
  { value: 'friends', label: '朋友结伴', desc: '热闹好玩，性价比高' },
  { value: 'elderly', label: '带长辈', desc: '节奏舒缓，舒适为主' },
];

export const DIET_OPTIONS: { value: DietPreference; label: string }[] = [
  { value: 'none', label: '无禁忌' },
  { value: 'no-spicy', label: '不吃辣' },
  { value: 'halal', label: '清真' },
  { value: 'vegetarian', label: '素食' },
  { value: 'seafood', label: '海鲜控' },
];

export const ACCOMMODATION_OPTIONS: { value: AccommodationType; label: string }[] = [
  { value: 'any', label: '不挑' },
  { value: 'hotel', label: '酒店' },
  { value: 'bnb', label: '民宿' },
  { value: 'hostel', label: '青旅' },
];

export const CREDIBILITY_LABELS: Record<string, { label: string; className: string }> = {
  verified: { label: '官方数据', className: 'bg-green-50 text-green-700 border-green-200' },
  ai_generated: { label: 'AI 推荐', className: 'bg-gray-50 text-gray-500 border-gray-200' },
  unverified: { label: '待核实', className: 'bg-yellow-50 text-yellow-700 border-yellow-200' },
};
