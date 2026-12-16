module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  const token = process.env.TG_BOT_TOKEN;
  const chatId = process.env.TG_CHAT_ID;
  if (!token || !chatId) {
    return res.status(500).json({ ok: false, error: 'Telegram bot is not configured on Vercel yet' });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
    // Honeypot anti-spam check
    if (body.website) {
      return res.status(200).json({ ok: true });
    }

    const name = String(body.name || '').trim().slice(0, 120);
    const niche = String(body.niche || '').trim().slice(0, 300);
    const contact = String(body.contact || '').trim().slice(0, 160);
    const pageUrl = String(body.pageUrl || '').trim().slice(0, 300);

    if (!name || !contact) {
      return res.status(400).json({ ok: false, error: 'Заполните имя и контакт для связи' });
    }

    const lines = [
      '📩 Новая заявка с таплинка',
      '',
      `👤 Имя: ${name}`,
      niche ? `💼 Ниша / Instagram: ${niche}` : null,
      `📱 Контакт: ${contact}`,
      pageUrl ? `🔗 Источник: ${pageUrl}` : null,
    ].filter(Boolean);

    const tgResp = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text: lines.join('\n'),
        disable_web_page_preview: true,
      }),
    });

    const tgData = await tgResp.json();
    if (!tgResp.ok || !tgData.ok) {
      return res.status(502).json({ ok: false, error: 'Telegram API error' });
    }

    return res.status(200).json({ ok: true });
  } catch (err) {
    return res.status(500).json({ ok: false, error: 'Server error' });
  }
}
