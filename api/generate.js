// Vercel Serverless Function
// 部署到 Vercel 后自动生效，无需独立服务器

const DEEPSEEK_API_KEY = process.env.DEEPSEEK_API_KEY || '';
const DEEPSEEK_BASE = 'https://api.deepseek.com/v1';

function buildPrompt(data) {
  const budgetLabel = { economy: '经济型', comfort: '舒适型', luxury: '豪华型' }[data.budget];
  const styleMap = { nature: '自然风光', city: '城市人文', food: '美食探店', adventure: '户外探险', family: '亲子休闲', photo: '网红打卡' };
  const styles = data.styles.map((s) => styleMap[s] || s).join('、');
  const companionMap = { solo: '独自出行', couple: '情侣出游', family: '亲子出游', friends: '朋友结伴', elderly: '带长辈出游' };
  const companions = companionMap[data.companions] || data.companions;
  const dietLabels = { 'none': '无禁忌', 'no-spicy': '不吃辣', 'halal': '清真', 'vegetarian': '素食', 'seafood': '海鲜控' };
  const diet = data.diet.length > 0 ? data.diet.map((d) => dietLabels[d] || d).join('、') : '无特殊要求';
  const accMap = { any: '不限', hotel: '酒店', bnb: '民宿', hostel: '青旅' };
  const accommodation = accMap[data.accommodation] || '不限';
  const dateInfo = data.travelDate ? `出行日期：${data.travelDate}` : '';

  return `你是一名资深旅行规划师。请为以下用户生成一份详细的旅行攻略，严格按 JSON 格式输出。

【用户需求】
- 目的地：${data.destination}
- 旅行天数：${data.days} 天
${dateInfo ? `- ${dateInfo}` : ''}
- 预算水平：${budgetLabel}
- 旅行风格偏好：${styles}
- 同行人员：${companions}
- 饮食偏好：${diet}
- 住宿偏好：${accommodation}

【输出要求】
请返回一个合法的 JSON 对象（不要 markdown 代码块标记，只输出纯 JSON），结构如下：

{
  "overview": {
    "destination": "城市名",
    "days": 天数,
    "month": "建议出行月份或当前月份",
    "weather": { "temp": "温度范围", "condition": "天气状况", "advice": "穿衣建议" },
    "styleSummary": "一句话概括这次旅行的风格特色"
  },
  "dailyPlan": [
    {
      "day": 1,
      "title": "这一天的主题标题",
      "morning": { "name": "景点或活动名", "description": "简短介绍", "duration": "2-3小时", "credibility": "ai_generated", "ticketPrice": "60元", "ticketCredibility": "ai_generated" },
      "lunch": { "name": "餐厅或美食名", "description": "推荐理由", "avgPrice": "人均50元", "credibility": "ai_generated" },
      "afternoon": { "name": "景点或活动名", "description": "简短介绍", "duration": "2-3小时", "credibility": "ai_generated", "ticketPrice": "门票价格", "ticketCredibility": "ai_generated" },
      "dinner": { "name": "餐厅或美食名", "description": "推荐理由", "avgPrice": "人均80元", "credibility": "ai_generated" },
      "evening": { "name": "晚间活动推荐", "description": "简短介绍", "duration": "1-2小时", "credibility": "ai_generated" }
    }
  ],
  "attractions": [
    { "name": "景点名", "description": "1-2句介绍", "suggestedDuration": "2-3小时", "ticketPrice": "60元", "ticketCredibility": "ai_generated", "openingHours": "8:00-17:00", "openingHoursCredibility": "ai_generated", "rating": 4.5 }
  ],
  "food": [
    { "category": "早餐", "items": [{ "name": "美食名", "restaurant": "推荐餐厅", "avgPrice": "人均30元", "description": "推荐理由", "credibility": "ai_generated" }] },
    { "category": "正餐", "items": [...] },
    { "category": "小吃/甜品", "items": [...] }
  ],
  "accommodation": {
    "recommendedArea": "推荐住宿区域",
    "areaReason": "推荐理由",
    "options": [
      { "name": "酒店/民宿名", "level": "economy", "priceRange": "200-300元/晚", "reason": "推荐理由", "credibility": "ai_generated" },
      { "name": "...", "level": "comfort", "priceRange": "400-600元/晚", "reason": "推荐理由", "credibility": "ai_generated" },
      { "name": "...", "level": "luxury", "priceRange": "800-1500元/晚", "reason": "推荐理由", "credibility": "ai_generated" }
    ]
  },
  "transportation": {
    "arrival": "到达目的地的交通建议",
    "cityTransport": "市内交通建议",
    "intercity": "城际交通建议（如无则空字符串）",
    "tips": "交通小贴士"
  },
  "budget": {
    "total": "人均总预算约XXXX元",
    "items": [
      { "category": "住宿", "amount": "约X元", "percentage": 35 },
      { "category": "餐饮", "amount": "约X元", "percentage": 25 },
      { "category": "交通", "amount": "约X元", "percentage": 15 },
      { "category": "门票", "amount": "约X元", "percentage": 12 },
      { "category": "其他", "amount": "约X元", "percentage": 13 }
    ]
  }
}

【严格要求】
1. 每天行程合理，景点距离不要太远，每天2-3个景点即可
2. 餐厅推荐真实或当地知名
3. 预算完全按照用户选择的预算水平（${budgetLabel}）调整
4. 所有 credibility 字段统一填 "ai_generated"
5. 只输出 JSON，不要 markdown 代码块，不要额外说明文字`;
}

async function callDeepSeek(prompt) {
  const res = await fetch(`${DEEPSEEK_BASE}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${DEEPSEEK_API_KEY}`,
    },
    body: JSON.stringify({
      model: 'deepseek-chat',
      messages: [
        { role: 'system', content: '你是一个专业的旅行规划师，擅长制作详细的旅行攻略。请严格按照 JSON 格式输出，不要包含任何 markdown 代码块标记。' },
        { role: 'user', content: prompt },
      ],
      temperature: 0.7,
      max_tokens: 4096,
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`DeepSeek API 错误 (${res.status}): ${err}`);
  }

  const data = await res.json();
  const content = data.choices?.[0]?.message?.content;
  if (!content) throw new Error('AI 返回内容为空');

  return content;
}

function fixJSON(text) {
  text = text.replace(/```json\s*/gi, '').replace(/```\s*/g, '');
  const start = text.indexOf('{');
  const end = text.lastIndexOf('}');
  if (start === -1 || end === -1) {
    throw new Error('AI 返回中未找到 JSON');
  }
  text = text.slice(start, end + 1);
  text = text.replace(/,(\s*[}\]])/g, '$1');
  text = text.replace(/\/\/[^\n]*/g, '');
  text = text.replace(/\n\s*/g, ' ');
  text = text.replace(/,\s*,/g, ',');
  return text;
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ message: '仅支持 POST 请求' });
  }

  try {
    if (!DEEPSEEK_API_KEY) {
      return res.status(500).json({ message: '未配置 DEEPSEEK_API_KEY 环境变量' });
    }

    const formData = req.body;
    if (!formData.destination) {
      return res.status(400).json({ message: '请输入目的地' });
    }

    const prompt = buildPrompt(formData);
    const aiContent = await callDeepSeek(prompt);
    const jsonStr = fixJSON(aiContent);
    const guide = JSON.parse(jsonStr);

    guide._meta = {
      generatedAt: new Date().toISOString(),
      disclaimer: '门票价格和营业时间标注为 AI 生成，建议出行前通过官方渠道确认。',
    };

    return res.status(200).json(guide);
  } catch (e) {
    console.error('生成失败:', e);
    return res.status(500).json({ message: e.message || '生成失败' });
  }
}
