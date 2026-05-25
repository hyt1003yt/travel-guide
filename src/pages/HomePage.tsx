import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import {
  BUDGET_OPTIONS,
  STYLE_OPTIONS,
  COMPANION_OPTIONS,
  DIET_OPTIONS,
  ACCOMMODATION_OPTIONS,
} from '../constants/options';
import type { TravelFormData, BudgetLevel, TravelStyle, CompanionType, DietPreference, AccommodationType } from '../types/travel';

const POPULAR_CITIES = [
  '北京', '上海', '广州', '深圳', '成都', '重庆', '杭州', '南京',
  '武汉', '西安', '长沙', '厦门', '青岛', '大理', '丽江', '三亚',
  '桂林', '拉萨', '哈尔滨', '昆明', '贵阳', '乌鲁木齐', '香港', '澳门',
  '东京', '大阪', '京都', '首尔', '曼谷', '清迈', '新加坡', '巴厘岛',
  '巴黎', '伦敦', '罗马', '巴塞罗那', '纽约', '悉尼', '墨尔本',
];

export default function HomePage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);

  const [form, setForm] = useState<TravelFormData>({
    destination: '',
    travelDate: '',
    days: 3,
    budget: 'comfort' as BudgetLevel,
    styles: [] as TravelStyle[],
    companions: 'solo' as CompanionType,
    diet: [] as DietPreference[],
    accommodation: 'any' as AccommodationType,
  });

  const filteredCities = POPULAR_CITIES.filter(
    (c) => form.destination && c.includes(form.destination)
  ).slice(0, 6);

  const toggleArrayItem = <T,>(arr: T[], item: T): T[] =>
    arr.includes(item) ? arr.filter((i) => i !== item) : [...arr, item];

  const handleSubmit = async () => {
    if (!form.destination.trim()) {
      setError('请输入目的地');
      return;
    }
    if (form.styles.length === 0) {
      setError('请至少选择一种旅行风格');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({ message: '生成失败' }));
        throw new Error(err.message || '生成失败');
      }
      const guide = await res.json();
      navigate('/result', { state: { guide, form } });
    } catch (e: any) {
      setError(e.message || '网络异常，请重试');
    } finally {
      setLoading(false);
    }
  };

  const inputBase =
    'w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-text-main placeholder:text-gray-400 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary-pale transition-all';

  return (
    <div className="min-h-screen">
      <Header />

      {/* 顶部引导语 */}
      <section className="px-6 pt-12 pb-6 text-center">
        <h1 className="text-3xl font-semibold tracking-tight text-text-main">
          你的专属旅行攻略
        </h1>
        <p className="mt-3 text-text-secondary">
          输入目的地和偏好，AI 为你量身定制行程
        </p>
      </section>

      {/* 表单卡片 */}
      <main className="mx-auto max-w-2xl px-4 pb-24">
        <div className="rounded-2xl bg-white p-6 shadow-[0_2px_16px_rgba(0,0,0,0.04)] sm:p-8">
          {/* 目的地 */}
          <div className="mb-6">
            <label className="mb-2 block text-sm font-medium text-text-main">
              目的地 <span className="text-red-400">*</span>
            </label>
            <div className="relative">
              <input
                type="text"
                className={inputBase}
                placeholder="输入城市名，如：杭州、东京、巴黎..."
                value={form.destination}
                onChange={(e) => {
                  setForm({ ...form, destination: e.target.value });
                  setShowSuggestions(true);
                }}
                onFocus={() => setShowSuggestions(true)}
                onBlur={() => setTimeout(() => setShowSuggestions(false), 150)}
              />
              {showSuggestions && filteredCities.length > 0 && (
                <div className="absolute z-10 mt-1 w-full rounded-xl border border-gray-100 bg-white py-1 shadow-lg">
                  {filteredCities.map((city) => (
                    <button
                      key={city}
                      type="button"
                      className="w-full px-4 py-2.5 text-left text-sm text-text-main hover:bg-primary-pale transition-colors"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        setForm({ ...form, destination: city });
                        setShowSuggestions(false);
                      }}
                    >
                      {city}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* 日期 + 天数 */}
          <div className="mb-6 grid grid-cols-2 gap-4">
            <div>
              <label className="mb-2 block text-sm font-medium text-text-main">
                出行日期
              </label>
              <input
                type="date"
                className={inputBase}
                value={form.travelDate}
                onChange={(e) => setForm({ ...form, travelDate: e.target.value })}
              />
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-text-main">
                旅行天数
              </label>
              <div className="flex items-center gap-3">
                <input
                  type="range"
                  min="1"
                  max="15"
                  value={form.days}
                  onChange={(e) => setForm({ ...form, days: Number(e.target.value) })}
                  className="flex-1 accent-primary"
                />
                <span className="w-8 text-center text-sm font-medium text-primary">
                  {form.days}天
                </span>
              </div>
            </div>
          </div>

          {/* 预算 */}
          <div className="mb-6">
            <label className="mb-2 block text-sm font-medium text-text-main">
              预算档位
            </label>
            <div className="grid grid-cols-3 gap-2">
              {BUDGET_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setForm({ ...form, budget: opt.value })}
                  className={`rounded-xl border px-3 py-3 text-center text-sm transition-all ${
                    form.budget === opt.value
                      ? 'border-primary bg-primary-pale text-primary font-medium'
                      : 'border-gray-200 text-text-secondary hover:border-gray-300'
                  }`}
                >
                  <div className="font-medium">{opt.label}</div>
                  <div className="mt-0.5 text-[11px] opacity-70">{opt.desc}</div>
                </button>
              ))}
            </div>
          </div>

          {/* 旅行风格 */}
          <div className="mb-6">
            <label className="mb-2 block text-sm font-medium text-text-main">
              旅行风格 <span className="text-red-400">*</span>
            </label>
            <div className="flex flex-wrap gap-2">
              {STYLE_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() =>
                    setForm({
                      ...form,
                      styles: toggleArrayItem(form.styles, opt.value),
                    })
                  }
                  className={`rounded-full border px-3.5 py-2 text-sm transition-all ${
                    form.styles.includes(opt.value)
                      ? 'border-primary bg-primary-pale text-primary font-medium'
                      : 'border-gray-200 text-text-secondary hover:border-gray-300'
                  }`}
                >
                  {opt.icon} {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* 同行人员 */}
          <div className="mb-6">
            <label className="mb-2 block text-sm font-medium text-text-main">
              同行人员
            </label>
            <div className="grid grid-cols-5 gap-2">
              {COMPANION_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setForm({ ...form, companions: opt.value })}
                  className={`rounded-xl border px-2 py-3 text-center text-sm transition-all ${
                    form.companions === opt.value
                      ? 'border-primary bg-primary-pale text-primary font-medium'
                      : 'border-gray-200 text-text-secondary hover:border-gray-300'
                  }`}
                >
                  <div className="font-medium">{opt.label}</div>
                </button>
              ))}
            </div>
          </div>

          {/* 饮食偏好 */}
          <div className="mb-6">
            <label className="mb-2 block text-sm font-medium text-text-main">
              饮食偏好
            </label>
            <div className="flex flex-wrap gap-2">
              {DIET_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() =>
                    setForm({
                      ...form,
                      diet: toggleArrayItem(form.diet, opt.value),
                    })
                  }
                  className={`rounded-full border px-4 py-2 text-sm transition-all ${
                    form.diet.includes(opt.value)
                      ? 'border-primary bg-primary-pale text-primary font-medium'
                      : 'border-gray-200 text-text-secondary hover:border-gray-300'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* 住宿偏好 */}
          <div className="mb-8">
            <label className="mb-2 block text-sm font-medium text-text-main">
              住宿偏好
            </label>
            <div className="grid grid-cols-4 gap-2">
              {ACCOMMODATION_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setForm({ ...form, accommodation: opt.value })}
                  className={`rounded-xl border px-2 py-3 text-center text-sm transition-all ${
                    form.accommodation === opt.value
                      ? 'border-primary bg-primary-pale text-primary font-medium'
                      : 'border-gray-200 text-text-secondary hover:border-gray-300'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* 错误提示 */}
          {error && (
            <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
              {error}
            </div>
          )}

          {/* 生成按钮 */}
          <button
            type="button"
            onClick={handleSubmit}
            disabled={loading}
            className="w-full rounded-xl bg-primary py-3.5 text-center text-base font-medium text-white transition-all hover:bg-primary/90 active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {loading ? (
              <span className="inline-flex items-center gap-2">
                <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                正在生成攻略...
              </span>
            ) : (
              '生成攻略'
            )}
          </button>
        </div>
      </main>

      <Footer />
    </div>
  );
}
