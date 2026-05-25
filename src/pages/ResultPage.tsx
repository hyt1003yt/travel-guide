import { useState } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import CredibilityBadge from '../components/CredibilityBadge';
import type { TravelGuide, TravelFormData } from '../types/travel';

export default function ResultPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const state = location.state as { guide: TravelGuide; form: TravelFormData } | null;

  const [guide, setGuide] = useState<TravelGuide | null>(state?.guide || null);
  const [activeDay, setActiveDay] = useState(0);
  const [regenerating, setRegenerating] = useState(false);
  const [regeneratingDay, setRegeneratingDay] = useState<number | null>(null);
  const [error, setError] = useState('');

  if (!guide) {
    return (
      <div className="min-h-screen">
        <Header showBack />
        <main className="mx-auto max-w-3xl px-6 py-20 text-center">
          <p className="text-text-secondary">攻略数据丢失，请返回首页重新生成。</p>
          <Link to="/" className="mt-4 inline-block text-primary hover:underline">
            ← 返回首页
          </Link>
        </main>
      </div>
    );
  }

  const day = guide.dailyPlan[activeDay];

  const handleRegenerate = async () => {
    setRegenerating(true);
    setError('');
    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(state?.form),
      });
      if (!res.ok) throw new Error('生成失败');
      const newGuide = await res.json();
      setGuide(newGuide);
      setActiveDay(0);
    } catch (e: any) {
      setError(e.message || '重试失败');
    } finally {
      setRegenerating(false);
    }
  };

  const handleRegenerateDay = async (dayIndex: number) => {
    setRegeneratingDay(dayIndex);
    setError('');
    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...state?.form, regenerateDay: dayIndex, previousGuide: guide }),
      });
      if (!res.ok) throw new Error('生成失败');
      const newGuide = await res.json();
      setGuide(newGuide);
    } catch (e: any) {
      setError(e.message || '重试失败');
    } finally {
      setRegeneratingDay(null);
    }
  };

  return (
    <div className="min-h-screen">
      <Header showBack />

      <main className="mx-auto max-w-3xl px-4 pb-32 sm:px-6">
        {/* 概览卡片 */}
        <section className="mt-8 rounded-2xl bg-white p-6 shadow-[0_2px_16px_rgba(0,0,0,0.04)] sm:p-8">
          <div className="flex items-baseline justify-between">
            <h1 className="text-2xl font-semibold text-text-main">
              {guide.overview.destination}
            </h1>
            <span className="text-sm text-text-secondary">
              {guide.overview.days} 天行程
            </span>
          </div>
          <p className="mt-2 text-sm text-text-secondary">{guide.overview.styleSummary}</p>

          {guide.overview.weather && (
            <div className="mt-4 rounded-xl border border-gray-100 bg-background px-4 py-3">
              <div className="flex items-center gap-4 text-sm">
                <span className="font-medium text-text-main">
                  {guide.overview.month} · {guide.overview.weather.condition}
                </span>
                <span className="text-text-secondary">{guide.overview.weather.temp}</span>
              </div>
              <p className="mt-1 text-xs text-text-secondary">
                {guide.overview.weather.advice}
              </p>
            </div>
          )}
        </section>

        {/* 每日行程 */}
        <section className="mt-6">
          <h2 className="mb-4 text-lg font-semibold text-text-main">每日行程</h2>

          {/* Day Tabs */}
          <div className="mb-4 flex gap-1 overflow-x-auto pb-1">
            {guide.dailyPlan.map((d, i) => (
              <button
                key={i}
                onClick={() => setActiveDay(i)}
                className={`shrink-0 rounded-lg px-4 py-2 text-sm font-medium transition-all ${
                  i === activeDay
                    ? 'bg-primary text-white'
                    : 'bg-white text-text-secondary hover:bg-primary-pale'
                }`}
              >
                Day {d.day}
              </button>
            ))}
          </div>

          {/* Timeline */}
          {day && (
            <div className="rounded-2xl bg-white p-6 shadow-[0_2px_16px_rgba(0,0,0,0.04)]">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="font-medium text-text-main">{day.title}</h3>
                <button
                  onClick={() => handleRegenerateDay(activeDay)}
                  disabled={regeneratingDay === activeDay}
                  className="text-xs text-primary hover:underline disabled:opacity-50"
                >
                  {regeneratingDay === activeDay ? '重新生成中...' : '↻ 重生成这一天'}
                </button>
              </div>

              <div className="relative pl-6">
                {/* 竖线 */}
                <div className="absolute left-2 top-1 bottom-1 w-px bg-gray-200" />

                <TimelineItem
                  time="上午"
                  activity={day.morning}
                />
                <TimelineItem
                  time="午餐"
                  activity={day.lunch}
                />
                <TimelineItem
                  time="下午"
                  activity={day.afternoon}
                />
                <TimelineItem
                  time="晚餐"
                  activity={day.dinner}
                />
                <TimelineItem
                  time="晚间"
                  activity={day.evening}
                  isLast
                />
              </div>
            </div>
          )}
        </section>

        {/* 景点详情 */}
        <section className="mt-8">
          <h2 className="mb-4 text-lg font-semibold text-text-main">景点详情</h2>
          <div className="space-y-3">
            {guide.attractions.map((attr, i) => (
              <div
                key={i}
                className="rounded-2xl bg-white p-5 shadow-[0_2px_16px_rgba(0,0,0,0.04)]"
              >
                <div className="flex items-start justify-between">
                  <h3 className="font-medium text-text-main">{attr.name}</h3>
                  {attr.rating > 0 && (
                    <span className="text-sm text-yellow-500">★ {attr.rating.toFixed(1)}</span>
                  )}
                </div>
                <p className="mt-1 text-sm text-text-secondary">{attr.description}</p>
                <div className="mt-3 flex flex-wrap gap-3 text-xs text-text-secondary">
                  {attr.suggestedDuration && (
                    <span className="inline-flex items-center rounded-full border border-gray-200 bg-gray-50 px-2.5 py-1">
                      ⏱ {attr.suggestedDuration}
                    </span>
                  )}
                  {attr.ticketPrice && (
                    <span className="inline-flex items-center rounded-full border border-gray-200 bg-gray-50 px-2.5 py-1">
                      🎫 {attr.ticketPrice}
                      <CredibilityBadge credibility={attr.ticketCredibility} />
                    </span>
                  )}
                  {attr.openingHours && (
                    <span className="inline-flex items-center rounded-full border border-gray-200 bg-gray-50 px-2.5 py-1">
                      🕐 {attr.openingHours}
                      <CredibilityBadge credibility={attr.openingHoursCredibility} />
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 美食推荐 */}
        <section className="mt-8">
          <h2 className="mb-4 text-lg font-semibold text-text-main">美食推荐</h2>
          <div className="space-y-4">
            {guide.food.map((cat, i) => (
              <div key={i}>
                <h3 className="mb-2 text-sm font-medium text-text-secondary">
                  {cat.category}
                </h3>
                <div className="space-y-2">
                  {cat.items.map((item, j) => (
                    <div
                      key={j}
                      className="rounded-xl bg-white p-4 shadow-[0_2px_16px_rgba(0,0,0,0.04)]"
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <span className="font-medium text-text-main">{item.name}</span>
                          {item.restaurant && (
                            <span className="ml-2 text-xs text-text-secondary">
                              @{item.restaurant}
                            </span>
                          )}
                        </div>
                        <CredibilityBadge credibility={item.credibility} />
                      </div>
                      <p className="mt-1 text-xs text-text-secondary">{item.description}</p>
                      <p className="mt-1 text-xs text-primary">{item.avgPrice}</p>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 住宿推荐 */}
        <section className="mt-8">
          <h2 className="mb-4 text-lg font-semibold text-text-main">住宿推荐</h2>
          <div className="rounded-2xl bg-white p-6 shadow-[0_2px_16px_rgba(0,0,0,0.04)]">
            <p className="mb-1 text-sm font-medium text-text-main">
              推荐住在 {guide.accommodation.recommendedArea}
            </p>
            <p className="text-xs text-text-secondary">
              {guide.accommodation.areaReason}
            </p>
            <div className="mt-4 space-y-3">
              {guide.accommodation.options.map((opt, i) => (
                <div
                  key={i}
                  className="rounded-xl border border-gray-100 bg-background p-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-sm text-text-main">
                      {opt.name}
                    </span>
                    <CredibilityBadge credibility={opt.credibility} />
                  </div>
                  <p className="mt-1 text-xs text-text-secondary">{opt.reason}</p>
                  <p className="mt-1 text-xs text-primary font-medium">{opt.priceRange}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 交通指南 */}
        <section className="mt-8">
          <h2 className="mb-4 text-lg font-semibold text-text-main">交通指南</h2>
          <div className="rounded-2xl bg-white p-6 shadow-[0_2px_16px_rgba(0,0,0,0.04)]">
            <div className="space-y-3 text-sm">
              <div>
                <span className="font-medium text-text-main">到达方式：</span>
                <span className="text-text-secondary">{guide.transportation.arrival}</span>
              </div>
              <div>
                <span className="font-medium text-text-main">市内交通：</span>
                <span className="text-text-secondary">{guide.transportation.cityTransport}</span>
              </div>
              {guide.transportation.intercity && (
                <div>
                  <span className="font-medium text-text-main">城际交通：</span>
                  <span className="text-text-secondary">{guide.transportation.intercity}</span>
                </div>
              )}
              <div>
                <span className="font-medium text-text-main">小贴士：</span>
                <span className="text-text-secondary">{guide.transportation.tips}</span>
              </div>
            </div>
          </div>
        </section>

        {/* 预算估算 */}
        <section className="mt-8">
          <h2 className="mb-4 text-lg font-semibold text-text-main">预算估算</h2>
          <div className="rounded-2xl bg-white p-6 shadow-[0_2px_16px_rgba(0,0,0,0.04)]">
            <p className="mb-4 text-lg font-semibold text-primary">
              {guide.budget.total}
            </p>
            <div className="space-y-3">
              {guide.budget.items.map((item, i) => (
                <div key={i}>
                  <div className="mb-1 flex justify-between text-sm">
                    <span className="text-text-main">{item.category}</span>
                    <span className="text-text-secondary">{item.amount}</span>
                  </div>
                  <div className="h-2 rounded-full bg-gray-100">
                    <div
                      className="h-2 rounded-full bg-primary transition-all duration-500"
                      style={{ width: `${item.percentage}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 信息可信度说明 */}
        <section className="mt-8 rounded-xl border border-gray-200 bg-white p-4 text-xs text-text-secondary">
          <p className="font-medium text-text-main mb-1">📋 信息来源说明</p>
          <p>
            门票价格和营业时间已通过地图数据交叉验证。餐馆推荐、住宿推荐和行程安排由 AI
            生成，建议出行前通过官方渠道二次确认关键信息。
          </p>
        </section>

        {/* 错误提示 */}
        {error && (
          <div className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
            {error}
          </div>
        )}
      </main>

      {/* 固定在底部的操作栏 */}
      <div className="fixed bottom-0 left-0 right-0 border-t border-gray-100 bg-white/90 backdrop-blur-sm">
        <div className="mx-auto flex max-w-3xl items-center gap-3 px-4 py-3">
          <Link
            to="/"
            className="rounded-xl border border-gray-200 px-5 py-2.5 text-sm text-text-secondary hover:bg-gray-50 transition-colors"
          >
            ← 重新规划
          </Link>
          <button
            onClick={handleRegenerate}
            disabled={regenerating}
            className="flex-1 rounded-xl bg-primary px-5 py-2.5 text-sm font-medium text-white transition-all hover:bg-primary/90 disabled:opacity-50"
          >
            {regenerating ? '重新生成中...' : '↻ 重新生成全部攻略'}
          </button>
        </div>
      </div>

      <Footer />
    </div>
  );
}

// 时间轴单项
function TimelineItem({
  time,
  activity,
  isLast,
}: {
  time: string;
  activity: any;
  isLast?: boolean;
}) {
  return (
    <div className={`relative pb-5 ${isLast ? 'pb-0' : ''}`}>
      {/* 圆点 */}
      <div
        className={`absolute left-0 top-1 h-2.5 w-2.5 -translate-x-[4px] rounded-full border-2 ${
          isLast ? 'border-primary bg-white' : 'border-primary bg-primary'
        }`}
      />
      <div className="ml-2">
        <span className="text-xs font-medium text-primary">{time}</span>
        <h4 className="mt-0.5 text-sm font-medium text-text-main">
          {activity.name}
        </h4>
        {activity.description && (
          <p className="mt-0.5 text-xs text-text-secondary">
            {activity.description}
          </p>
        )}
        <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-text-secondary">
          {activity.duration && <span>⏱ {activity.duration}</span>}
          {activity.avgPrice && <span>¥{activity.avgPrice}</span>}
          {activity.credibility && (
            <CredibilityBadge credibility={activity.credibility} />
          )}
        </div>
      </div>
    </div>
  );
}
