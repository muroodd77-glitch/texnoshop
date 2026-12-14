# TEXNO SHOP Telegram Bot (Webhook + Mini App на Railway)

Telegram-бот с поддержкой **Webhook** и кнопкой открытия **Telegram Mini App** интернет-магазина электроники **TEXNO SHOP**.

## Как развернуть на Railway

1. Создайте бота у **@BotFather** в Telegram командой `/newbot` и скопируйте токен (`BOT_TOKEN`).
2. Подключите репозиторий GitHub к проекту **Railway** — корневой `railway.json` автоматически соберёт React-приложение (`dist/`), установит зависимости бота и запустит сервер на одном домене.
3. В **Variables** на Railway убедитесь, что заданы:
   - `BOT_TOKEN` — токен от @BotFather
   - `WEBHOOK_SECRET` — секретная строка (или существующий `WEBHOOK_SECRET`)
   - `ADMIN_CHAT_ID` — *(опционально)* ваш Telegram ID для уведомлений о новых заказах
   - `VITE_SUPABASE_URL` и `VITE_SUPABASE_PUBLISHABLE_KEY` — ключи проекта Supabase
   - `VITE_ADMIN_PASSWORD` — *(опционально)* пароль для входа в `/admin`
4. Проверьте работу сервиса на `/health` — ответ должен содержать `"service": "texnoshop-telegram-webhook-bot"`.
5. Отправьте боту `/start` в Telegram и откройте **«Открыть TEXNO SHOP (Mini App)»**.
