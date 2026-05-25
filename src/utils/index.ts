import type { TravelFormData, TravelGuide } from '../types/travel';

export async function generateTravelGuide(
  data: TravelFormData
): Promise<TravelGuide> {
  const res = await fetch('/api/generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: '生成失败' }));
    throw new Error(err.message || '生成失败，请重试');
  }

  return res.json();
}

export function getBudgetLabel(level: string): string {
  const map: Record<string, string> = {
    economy: '经济型',
    comfort: '舒适型',
    luxury: '豪华型',
  };
  return map[level] || level;
}
