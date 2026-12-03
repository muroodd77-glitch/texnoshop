# StyleShop Telegram Bot (Webhook + Mini App на Railway)

Готовый Telegram-бот с поддержкой **Webhook** и кнопкой открытия **Telegram Mini App** (нашего многостраничного интернет-магазина StyleShop).

## Как развернуть на Railway за 3 минуты

1. Создайте бота у **@BotFather** в Telegram командой `/newbot` и скопируйте токен (`BOT_TOKEN`).
2. Залейте папку `shop` на GitHub и подключите репозиторий в **Railway** (или используйте Railway CLI `railway up`).
   - В корне проекта уже лежит `railway.json` — Railway сам соберёт React-фронтенд (`dist/`), установит зависимости бота и запустит сервер на одном домене!
3. В настройках проекта на Railway (**Variables**) добавьте переменные:
   - `BOT_TOKEN` — ваш токен от @BotFather
   - `WEBHOOK_SECRET` — любая секретная строка (например `styleshop_secret_2026`)
   - `ADMIN_CHAT_ID` — (необязательно) ваш Telegram ID для получения уведомлений о заказах
   - `VITE_SUPABASE_URL` и `VITE_SUPABASE_PUBLISHABLE_KEY` — ключи Supabase
   *(Переменную `RAILWAY_PUBLIC_DOMAIN` Railway подставит автоматически — бот сам зарегистрирует Webhook `/webhook` и установит кнопку меню Mini App!)*
4. Для проверки откройте `https://ваш-домен.up.railway.app/health` — вы увидите `{ "status": "ok", "botConfigured": true }`.
5. Напишите боту `/start` в Telegram и нажмите **«Открыть магазин (Mini App)»**.
