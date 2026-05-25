import http from 'node:http';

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
      "morning": { "name": "景点或活动名", "description": "简短介绍", "duration": "建议游玩时长", "credibility": "ai_generated", "ticketPrice": "门票价格", "ticketCredibility": "ai_generated" },
      "lunch": { "name": "餐厅或美食名", "description": "推荐理由", "avgPrice": "人均50元", "credibility": "ai_generated" },
      "afternoon": { "name": "景点或活动名", "description": "简短介绍", "duration": "建议游玩时长", "credibility": "ai_generated", "ticketPrice": "门票价格", "ticketCredibility": "ai_generated" },
      "dinner": { "name": "餐厅或美食名", "description": "推荐理由", "avgPrice": "人均80元", "credibility": "ai_generated" },
      "evening": { "name": "晚间活动推荐", "description": "简短介绍", "duration": "建议时间", "credibility": "ai_generated" }
    }
  ],
  "attractions": [
    { "name": "景点名", "description": "1-2句介绍", "suggestedDuration": "2-3小时", "ticketPrice": "60元", "ticketCredibility": "ai_generated", "openingHours": "8:00-17:00", "openingHoursCredibility": "ai_generated", "rating": 4.5 }
  ],
  "food": [
    { "category": "早餐", "items": [{ "name": "美食名", "restaurant": "餐厅名", "avgPrice": "人均30元", "description": "推荐理由", "credibility": "ai_generated" }] },
    { "category": "正餐", "items": [...] },
    { "category": "小吃/甜品", "items": [...] }
  ],
  "accommodation": {
    "recommendedArea": "推荐住宿区域",
    "areaReason": "推荐理由",
    "options": [
      { "name": "酒店/民宿名", "level": "economy", "priceRange": "200-300元/晚", "reason": "推荐理由", "credibility": "ai_generated" },
      { "name": "...", "level": "comfort", "priceRange": "...", "reason": "...", "credibility": "ai_generated" },
      { "name": "...", "level": "luxury", "priceRange": "...", "reason": "...", "credibility": "ai_generated" }
    ]
  },
  "transportation": {
    "arrival": "到达目的地的交通建议",
    "cityTransport": "市内交通建议",
    "intercity": "如有跨城市交通则填写，否则用空字符串",
    "tips": "交通小贴士"
  },
  "budget": {
    "total": "人均总预算约3000-4000元",
    "items": [
      { "category": "住宿", "amount": "约1200元", "percentage": 35 },
      { "category": "餐饮", "amount": "约800元", "percentage": 25 },
      { "category": "交通", "amount": "约500元", "percentage": 15 },
      { "category": "门票", "amount": "约400元", "percentage": 12 },
      { "category": "其他", "amount": "约500元", "percentage": 13 }
    ]
  }
}

【注意事项】
1. 每天行程要合理，景点之间距离不要太远
2. 每天安排2-3个景点即可，留出吃饭和休息时间
3. 餐厅推荐要真实存在或当地知名
4. 预算估算要按照用户选择的预算水平（${budgetLabel}）来调整
5. 所有 credibility 字段统一填 "ai_generated"
6. 直接输出 JSON，不要包含任何额外文字`;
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
        { role: 'system', content: '你是一个专业的旅行规划师，擅长制作详细的旅行攻略。请严格按照 JSON 格式输出。' },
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
  // 1. 去掉 markdown 代码块标记
  text = text.replace(/```json\s*/gi, '').replace(/```\s*/g, '');

  // 2. 找到 JSON 边界
  const start = text.indexOf('{');
  const end = text.lastIndexOf('}');
  if (start === -1 || end === -1) {
    throw new Error('AI 返回中未找到 JSON');
  }
  text = text.slice(start, end + 1);

  // 3. 去掉 trailing comma（最后一个元素后面的逗号）
  text = text.replace(/,(\s*[}\]])/g, '$1');

  // 4. 去掉单行注释 // ...
  text = text.replace(/\/\/[^\n]*/g, '');

  // 5. 去掉换行符之间的多余空白（保留字符串内的换行）
  text = text.replace(/\n\s*/g, ' ');

  // 6. 修复连续的逗号
  text = text.replace(/,\s*,/g, ',');

  return text;
}

async function handleGenerate(req, res) {
  if (req.method !== 'POST') {
    res.writeHead(405).end(JSON.stringify({ message: '仅支持 POST 请求' }));
    return;
  }

  let body = '';
  req.on('data', (chunk) => { body += chunk; });
  req.on('end', async () => {
    try {
      const formData = JSON.parse(body);
      if (!formData.destination) {
        throw new Error('请输入目的地');
      }

      const prompt = buildPrompt(formData);
      const aiContent = await callDeepSeek(prompt);
      const jsonStr = fixJSON(aiContent);
      const guide = JSON.parse(jsonStr);

      guide._meta = {
        generatedAt: new Date().toISOString(),
        disclaimer: '门票价格和营业时间标注为 AI 生成，建议出行前通过官方渠道确认。',
      };

      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify(guide));
    } catch (e) {
      console.error('生成失败:', e);
      res.writeHead(500, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ message: e.message || '生成失败' }));
    }
  });
}

const PORT = process.env.PORT || 3000;

const server = http.createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(204).end();
    return;
  }

  if (req.url === '/api/generate') {
    handleGenerate(req, res);
  } else {
    res.writeHead(404).end(JSON.stringify({ message: 'Not found' }));
  }
});

server.listen(PORT, () => {
  console.log(`API 服务运行在 http://localhost:${PORT}`);
  if (!DEEPSEEK_API_KEY) {
    console.warn('⚠️  未配置 DEEPSEEK_API_KEY，请复制 .env.example 为 .env 并填入你的 API Key');
    console.warn('   注册地址: https://platform.deepseek.com');
  }
});
