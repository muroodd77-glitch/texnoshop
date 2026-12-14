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
          text: '⚡ Открыть TEXNO SHOP (Mini App)',
          web_app: { url: MINI_APP_URL },
        },
      ],
      [
        {
          text: '📱 Apple iPhone (11–18)',
          web_app: { url: `${MINI_APP_URL}/category/apple-iphone` },
        },
        {
          text: '💻 MacBook M1–M4',
          web_app: { url: `${MINI_APP_URL}/category/macbook` },
        },
      ],
      [
        {
          text: '📲 Samsung Galaxy',
          web_app: { url: `${MINI_APP_URL}/category/samsung` },
        },
        {
          text: '🎮 PlayStation / Xbox',
          web_app: { url: `${MINI_APP_URL}/category/gaming-consoles` },
        },
      ],
      [
        {
          text: '📦 Весь каталог электроники',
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
    service: 'texnoshop-telegram-webhook-bot',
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
          .map(
            (i) =>
              `• ${i.name}${i.variantLabel ? ` (${i.variantLabel})` : ''} × ${i.quantity} — ${new Intl.NumberFormat(
                'ru-RU'
              ).format(i.price * i.quantity)} сум`
          )
          .join('\n');

        await tgCall('sendMessage', {
          chat_id: chatId,
          parse_mode: 'HTML',
          text:
            `✅ <b>Заказ принят в TEXNO SHOP!</b>\n\n` +
            `${itemsText}\n\n` +
            `💰 <b>Итого:</b> ${new Intl.NumberFormat('ru-RU').format(order.totalPrice || 0)} сум`,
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
          `Добро пожаловать в <b>TEXNO SHOP</b> — современный магазин электроники и техники.\n\n` +
          `📱 <b>В каталоге:</b> iPhone (11 – 18 Pro Max), MacBook M1–M4, Samsung Galaxy, iPad, Watch, AirPods, PlayStation, Xbox и мониторы.\n` +
          `Нажмите кнопку ниже, чтобы открыть полноценный <b>Mini App</b>:`,
        reply_markup: buildMainKeyboard(),
      });
    } else if (text.startsWith('/iphone')) {
      await tgCall('sendMessage', {
        chat_id: chatId,
        parse_mode: 'HTML',
        text:
          `📱 <b>Каталог Apple iPhone в TEXNO SHOP</b>\n\n` +
          `Все поколения от iPhone 11 до iPhone 17 Pro Max, а также предварительные карты линейки iPhone 18 с конфигуратором памяти и цвета.`,
        reply_markup: {
          inline_keyboard: [
            [{ text: '📱 Открыть раздел iPhone', web_app: { url: `${MINI_APP_URL}/category/apple-iphone` } }],
            [{ text: '⚙️ Конфигуратор iPhone 17 Pro', web_app: { url: `${MINI_APP_URL}/product/3` } }],
            [{ text: '📖 Гид по линейке iPhone', web_app: { url: `${MINI_APP_URL}/iphone-review` } }],
          ],
        },
      });
    } else if (text.startsWith('/macbook')) {
      await tgCall('sendMessage', {
        chat_id: chatId,
        parse_mode: 'HTML',
        text:
          `💻 <b>Apple MacBook Air и Pro (M1, M2, M3, M4)</b>\n\n` +
          `Выберите диагональ 13" / 14" / 15" / 16", объём ОЗУ и SSD в нашем конфигураторе:`,
        reply_markup: {
          inline_keyboard: [
            [{ text: '💻 Каталог MacBook', web_app: { url: `${MINI_APP_URL}/category/macbook` } }],
          ],
        },
      });
    } else if (text.startsWith('/samsung')) {
      await tgCall('sendMessage', {
        chat_id: chatId,
        parse_mode: 'HTML',
        text:
          `📲 <b>Samsung Galaxy S, Z Fold, Z Flip и A-серия</b>\n\n` +
          `Оригинальные смартфоны, планшеты Tab и часы Galaxy Watch с выбором комплектации:`,
        reply_markup: {
          inline_keyboard: [
            [{ text: '📲 Каталог Samsung', web_app: { url: `${MINI_APP_URL}/category/samsung` } }],
          ],
        },
      });
    } else if (text.startsWith('/catalog')) {
      await tgCall('sendMessage', {
        chat_id: chatId,
        parse_mode: 'HTML',
        text: '📦 Откройте полный каталог электроники TEXNO SHOP с 19 категориями, фильтрами и корзиной:',
        reply_markup: {
          inline_keyboard: [
            [{ text: '⚡ Перейти в каталог', web_app: { url: `${MINI_APP_URL}/catalog` } }],
          ],
        },
      });
    } else if (text.startsWith('/help')) {
      await tgCall('sendMessage', {
        chat_id: chatId,
        parse_mode: 'HTML',
        text:
          `<b>Доступные команды TEXNO SHOP:</b>\n` +
          `/start — Главное меню и запуск Mini App\n` +
          `/iphone — Линейка iPhone от 11 до 18 Pro Max\n` +
          `/macbook — Ноутбуки MacBook M1–M4\n` +
          `/samsung — Смартфоны Samsung Galaxy\n` +
          `/catalog — Открыть каталог (19 категорий)\n` +
          `/help — Справка`,
      });
    } else {
      await tgCall('sendMessage', {
        chat_id: chatId,
        text: 'Выберите нужный раздел TEXNO SHOP Mini App:',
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
    const {
      orderId,
      customerName,
      customerPhone,
      shippingAddress,
      items,
      totalPrice,
      telegramUserId,
      initData,
    } = req.body;

    if (initData && BOT_TOKEN && !verifyTelegramInitData(initData)) {
      return res.status(403).json({ error: 'Invalid Telegram initData signature' });
    }

    const lines = (items || [])
      .map(
        (i) =>
          `• ${i.name}${i.variantLabel ? ` [${i.variantLabel}]` : ''} × ${i.quantity} — ${new Intl.NumberFormat(
            'ru-RU'
          ).format(i.price * i.quantity)} сум`
      )
      .join('\n');

    const formattedTotal = new Intl.NumberFormat('ru-RU').format(totalPrice || 0);
    const shortId = orderId ? ` #${String(orderId).slice(0, 8)}` : '';

    if (telegramUserId && BOT_TOKEN) {
      await tgCall('sendMessage', {
        chat_id: telegramUserId,
        parse_mode: 'HTML',
        text:
          `🎉 <b>Ваш заказ${shortId} в TEXNO SHOP оформлен!</b>\n\n` +
          `👤 Получатель: ${customerName}\n` +
          `📞 Телефон: ${customerPhone}\n` +
          `📍 Адрес: ${shippingAddress}\n\n` +
          `<b>Состав заказа:</b>\n${lines}\n\n` +
          `💳 <b>Итого:</b> ${formattedTotal} сум`,
      });
    }

    if (ADMIN_CHAT_ID && BOT_TOKEN) {
      await tgCall('sendMessage', {
        chat_id: ADMIN_CHAT_ID,
        parse_mode: 'HTML',
        text:
          `🛒 <b>Новый заказ${shortId} в TEXNO SHOP!</b>\n\n` +
          `👤 ${customerName} (${customerPhone})\n` +
          `📍 ${shippingAddress}\n\n` +
          `${lines}\n\n` +
          `💰 <b>Сумма: ${formattedTotal} сум</b>`,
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
        text: 'TEXNO SHOP',
        web_app: { url: MINI_APP_URL },
      },
    });
    console.log(`✅ Кнопка меню Mini App установлена: ${MINI_APP_URL}`);
  }
}

app.listen(PORT, '0.0.0.0', async () => {
  console.log(`🚀 TEXNO SHOP Bot + Mini App server running on port ${PORT}`);
  await registerWebhookIfConfigured();
});
