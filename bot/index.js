import express from 'express';
import cors from 'cors';
import crypto from 'node:crypto';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import 'dotenv/config';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3000;
const BOT_TOKEN = process.env.BOT_TOKEN || '';
const WEBHOOK_SECRET = process.env.WEBHOOK_SECRET || '';
const ADMIN_CHAT_ID = process.env.ADMIN_CHAT_ID || '';

// Railway автоматически передаёт RAILWAY_PUBLIC_DOMAIN, а Render — RENDER_EXTERNAL_URL
const PUBLIC_BASE_URL =
  process.env.WEBHOOK_URL?.replace(/\/webhook\/?$/, '').replace(/\/+$/, '') ||
  (process.env.RAILWAY_PUBLIC_DOMAIN ? `https://${process.env.RAILWAY_PUBLIC_DOMAIN}` : '') ||
  (process.env.RENDER_EXTERNAL_URL ? process.env.RENDER_EXTERNAL_URL.replace(/\/+$/, '') : '');

const MINI_APP_URL = (process.env.MINI_APP_URL || PUBLIC_BASE_URL || 'http://localhost:5173').replace(/\/+$/, '');

// === Telegram Bot API Helper ===
async function tgCall(method, payload = {}) {
  if (!BOT_TOKEN) {
    console.warn(`[TG SKIP] ${method}: BOT_TOKEN не задан`);
    return null;
  }
  const res = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/${method}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!data.ok) {
    console.error(`[TG ERROR] ${method}:`, data);
  }
  return data;
}

// === Проверка подписи Telegram WebApp initData (HMAC-SHA256) ===
function verifyTelegramInitData(initData) {
  if (!initData || !BOT_TOKEN) return false;
  try {
    const urlParams = new URLSearchParams(initData);
    const hash = urlParams.get('hash');
    if (!hash) return false;
    urlParams.delete('hash');

    const dataCheckString = [...urlParams.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([k, v]) => `${k}=${v}`)
      .join('\n');

    const secretKey = crypto.createHmac('sha256', 'WebAppData').update(BOT_TOKEN).digest();
    const calculatedHash = crypto.createHmac('sha256', secretKey).update(dataCheckString).digest('hex');
    return calculatedHash === hash;
  } catch {
    return false;
  }
}

function buildMainKeyboard() {
  return {
    inline_keyboard: [
      [
        {
          text: '🛍 Открыть магазин (Mini App)',
          web_app: { url: MINI_APP_URL },
        },
      ],
      [
        {
          text: '📱 Выбрать iPhone 16',
          web_app: { url: `${MINI_APP_URL}/product/1` },
        },
        {
          text: '🔥 Обзор iPhone',
          web_app: { url: `${MINI_APP_URL}/iphone-review` },
        },
      ],
      [
        {
          text: '📦 Каталог товаров',
          web_app: { url: `${MINI_APP_URL}/catalog` },
        },
      ],
    ],
  };
}

// === Healthcheck для Railway ===
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'styleshop-telegram-webhook-bot',
    miniAppUrl: MINI_APP_URL,
    webhookUrl: PUBLIC_BASE_URL ? `${PUBLIC_BASE_URL}/webhook` : 'not-configured',
    botConfigured: Boolean(BOT_TOKEN),
  });
});

// === Основной Telegram Webhook endpoint ===
app.post('/webhook', async (req, res) => {
  if (WEBHOOK_SECRET) {
    const headerSecret = req.headers['x-telegram-bot-api-secret-token'];
    if (headerSecret !== WEBHOOK_SECRET) {
      return res.status(401).json({ error: 'Invalid webhook secret' });
    }
  }

  // Быстро отвечаем Telegram 200 OK
  res.sendStatus(200);

  const update = req.body;
  if (!update) return;

  try {
    const message = update.message;
    if (!message) return;

    const chatId = message.chat.id;
    const text = (message.text || '').trim();
    const firstName = message.from?.first_name || 'покупатель';

    // Обработка данных, отправленных через Telegram.WebApp.sendData()
    if (message.web_app_data?.data) {
      try {
        const order = JSON.parse(message.web_app_data.data);
        const itemsText = (order.items || [])
          .map((i) => `• ${i.name}${i.variantLabel ? ` (${i.variantLabel})` : ''} × ${i.quantity} — ${i.price * i.quantity} ₽`)
          .join('\n');

        await tgCall('sendMessage', {
          chat_id: chatId,
          parse_mode: 'HTML',
          text:
            `✅ <b>Заказ принят в StyleShop!</b>\n\n` +
            `${itemsText}\n\n` +
            `💰 <b>Итого:</b> ${order.totalPrice} ₽`,
        });
      } catch (e) {
        console.error('Failed to parse web_app_data:', e);
      }
      return;
    }

    if (text.startsWith('/start')) {
      await tgCall('sendMessage', {
        chat_id: chatId,
        parse_mode: 'HTML',
        text:
          `Привет, <b>${firstName}</b>! 👋\n\n` +
          `Добро пожаловать в <b>StyleShop</b> — магазин флагманской электроники, одежды и аксессуаров.\n\n` +
          `🔥 <b>Топ недели:</b> Apple iPhone 16 Series с выбором модели и памяти.\n` +
          `Нажмите кнопку ниже, чтобы открыть полноценный <b>Mini App</b> прямо внутри Telegram:`,
        reply_markup: buildMainKeyboard(),
      });
    } else if (text.startsWith('/iphone')) {
      await tgCall('sendMessage', {
        chat_id: chatId,
        parse_mode: 'HTML',
        text:
          `📱 <b>Apple iPhone 16 / 16 Pro / 16 Pro Max</b>\n\n` +
          `Выберите модель, объём памяти (от 128 ГБ до 1 ТБ) и цвет прямо в конфигураторе, а также читайте наш подробный обзор новинки!`,
        reply_markup: {
          inline_keyboard: [
            [{ text: '⚙️ Конфигуратор iPhone', web_app: { url: `${MINI_APP_URL}/product/1` } }],
            [{ text: '📖 Читать обзор iPhone 16 Pro Max', web_app: { url: `${MINI_APP_URL}/iphone-review` } }],
          ],
        },
      });
    } else if (text.startsWith('/catalog')) {
      await tgCall('sendMessage', {
        chat_id: chatId,
        parse_mode: 'HTML',
        text: '📦 Откройте полный каталог StyleShop с фильтрами, поиском и корзиной:',
        reply_markup: {
          inline_keyboard: [
            [{ text: '🛍 Перейти в каталог', web_app: { url: `${MINI_APP_URL}/catalog` } }],
          ],
        },
      });
    } else if (text.startsWith('/help')) {
      await tgCall('sendMessage', {
        chat_id: chatId,
        parse_mode: 'HTML',
        text:
          `<b>Доступные команды:</b>\n` +
          `/start — Главное меню и запуск Mini App\n` +
          `/iphone — Выбор iPhone и обзор новинки\n` +
          `/catalog — Открыть каталог товаров\n` +
          `/help — Справка`,
      });
    } else {
      await tgCall('sendMessage', {
        chat_id: chatId,
        text: 'Используйте кнопки ниже, чтобы открыть магазин StyleShop Mini App:',
        reply_markup: buildMainKeyboard(),
      });
    }
  } catch (err) {
    console.error('Webhook handling error:', err);
  }
});

// === API эндпоинт для уведомлений о заказах из Mini App ===
app.post('/api/miniapp-order', async (req, res) => {
  try {
    const { customerName, customerPhone, shippingAddress, items, totalPrice, telegramUserId, initData } = req.body;

    if (initData && BOT_TOKEN && !verifyTelegramInitData(initData)) {
      return res.status(403).json({ error: 'Invalid Telegram initData signature' });
    }

    const lines = (items || [])
      .map((i) => `• ${i.name}${i.variantLabel ? ` [${i.variantLabel}]` : ''} × ${i.quantity} — ${new Intl.NumberFormat('ru-RU').format(i.price * i.quantity)} ₽`)
      .join('\n');

    const formattedTotal = new Intl.NumberFormat('ru-RU').format(totalPrice || 0);

    if (telegramUserId && BOT_TOKEN) {
      await tgCall('sendMessage', {
        chat_id: telegramUserId,
        parse_mode: 'HTML',
        text:
          `🎉 <b>Ваш заказ в StyleShop оформлен!</b>\n\n` +
          `👤 Получатель: ${customerName}\n` +
          `📞 Телефон: ${customerPhone}\n` +
          `📍 Адрес: ${shippingAddress}\n\n` +
          `<b>Состав заказа:</b>\n${lines}\n\n` +
          `💳 <b>Итого:</b> ${formattedTotal} ₽`,
      });
    }

    if (ADMIN_CHAT_ID && BOT_TOKEN) {
      await tgCall('sendMessage', {
        chat_id: ADMIN_CHAT_ID,
        parse_mode: 'HTML',
        text:
          `🛒 <b>Новый заказ из Mini App!</b>\n\n` +
          `👤 ${customerName} (${customerPhone})\n` +
          `📍 ${shippingAddress}\n\n` +
          `${lines}\n\n` +
          `💰 <b>Сумма: ${formattedTotal} ₽</b>`,
      });
    }

    res.json({ ok: true });
  } catch (err) {
    console.error('Order API error:', err);
    res.status(500).json({ error: 'Internal error' });
  }
});

// === Раздача собранного React-фронтенда (если есть ../dist) ===
const distPath = path.resolve(__dirname, '../dist');
if (fs.existsSync(distPath)) {
  app.use(express.static(distPath));
  app.get('*', (req, res) => {
    res.sendFile(path.join(distPath, 'index.html'));
  });
}

// === Автоматическая регистрация Webhook при запуске на Railway ===
async function registerWebhookIfConfigured() {
  if (!BOT_TOKEN || !PUBLIC_BASE_URL) {
    console.log('ℹ️  Webhook авто-регистрация пропущена (задайте BOT_TOKEN и WEBHOOK_URL / RAILWAY_PUBLIC_DOMAIN).');
    return;
  }

  const webhookEndpoint = `${PUBLIC_BASE_URL}/webhook`;
  const payload = {
    url: webhookEndpoint,
    allowed_updates: ['message', 'callback_query'],
  };
  if (WEBHOOK_SECRET) {
    payload.secret_token = WEBHOOK_SECRET;
  }

  const result = await tgCall('setWebhook', payload);
  if (result?.ok) {
    console.log(`✅ Telegram Webhook установлен: ${webhookEndpoint}`);
    await tgCall('setChatMenuButton', {
      menu_button: {
        type: 'web_app',
        text: 'Магазин',
        web_app: { url: MINI_APP_URL },
      },
    });
    console.log(`✅ Кнопка меню Mini App установлена: ${MINI_APP_URL}`);
  }
}

app.listen(PORT, '0.0.0.0', async () => {
  console.log(`🚀 StyleShop Bot + Mini App server running on port ${PORT}`);
  await registerWebhookIfConfigured();
});
