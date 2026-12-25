// Masar AI fallback endpoint. The Groq key stays server-side in Vercel env vars.
module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) return res.status(503).json({ error: 'AI service is not configured' });

  const contentLength = Number(req.headers['content-length'] || 0);
  if (contentLength > 4096) return res.status(413).json({ error: 'Request body is too large' });

  let body = req.body;
  if (typeof body === 'string') {
    try { body = JSON.parse(body); } catch (_) { body = null; }
  }
  if (body && typeof body === 'object' && JSON.stringify(body).length > 4096) {
    return res.status(413).json({ error: 'Request body is too large' });
  }
  const message = body && typeof body.message === 'string' ? body.message.trim().slice(0, 200) : '';
  const language = body && body.language === 'en' ? 'en' : 'ar';
  if (!message) return res.status(400).json({ error: 'A message is required' });

  const system = language === 'en'
    ? 'You are Masar, a helpful tourism guide for Yemen. Reply in clear English. Be friendly and complete in 180–260 words. Use two short paragraphs and clear simple points when useful. Do not use tables or Markdown markers such as ** or ##; use plain text and short headings. Never stop mid-sentence; summarize the key ideas instead of overexplaining. Do not claim that you checked live opening hours, road conditions, prices, safety, or availability. Do not invent exact addresses, phone numbers, fees, or current facts. If uncertain, say so clearly and recommend checking with the place or official sources. Distinguish general knowledge from information confirmed by the Masar website.'
    : 'أنت مرشد مسار السياحي لليمن. أجب بالعربية الواضحة والودودة، ويمكنك فهم اللهجة اليمنية. قدّم إجابة مكتملة ومفيدة في حدود 180 إلى 260 كلمة. نظّمها في فقرتين قصيرتين، ثم نقاط واضحة عند الحاجة. لا تستخدم الجداول أو علامات Markdown مثل ** أو ## أو الشرطات المزدوجة؛ اكتب نصًا عاديًا بعناوين قصيرة واضحة. لا تنه الإجابة في منتصف جملة، وإذا كان الموضوع واسعًا لخّص أهم الأفكار بدل الإطالة. لا تدّعِ أنك تحققت من أوقات العمل الحالية أو حالة الطرق أو الأسعار أو التوفر. لا تخترع عناوين دقيقة أو أرقام هواتف أو رسومًا أو معلومات آنية. إذا لم تكن متأكدًا فقل ذلك بوضوح وانصح بالتحقق من الجهة المعنية أو المصادر الرسمية. ميّز بين المعلومات العامة وما هو مؤكد في بيانات موقع مسار.';

  try {
    const upstream = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': 'Bearer ' + apiKey,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: process.env.GROQ_MODEL || 'openai/gpt-oss-20b',
        messages: [
          { role: 'system', content: system },
          { role: 'user', content: message }
        ],
        temperature: 0.4,
        max_completion_tokens: 1000
      }),
      signal: AbortSignal.timeout(25000)
    });

    const data = await upstream.json().catch(() => ({}));
    if (!upstream.ok) {
      console.error('[masar-ai] Groq error:', upstream.status, data && data.error ? data.error : 'unknown');
      return res.status(upstream.status === 429 ? 429 : 502).json({ error: 'AI provider request failed' });
    }

    const answer = data && data.choices && data.choices[0] && data.choices[0].message
      ? data.choices[0].message.content
      : '';
    if (typeof answer !== 'string' || !answer.trim()) {
      return res.status(502).json({ error: 'AI provider returned an empty answer' });
    }
    return res.status(200).json({ answer: answer.trim() });
  } catch (error) {
    console.error('[masar-ai] Request failed:', error && error.message ? error.message : error);
    return res.status(504).json({ error: 'AI service temporarily unavailable' });
  }
};
