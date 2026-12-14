export function getTelegramWebApp() {
  if (typeof window !== 'undefined' && window.Telegram?.WebApp) {
    return window.Telegram.WebApp;
  }
  return null;
}

export function initTelegramMiniApp() {
  const tg = getTelegramWebApp();
  if (!tg) return null;

  try {
    tg.ready();
    tg.expand();
    if (tg.setHeaderColor) {
      tg.setHeaderColor('#0f2347');
    }
    if (tg.setBackgroundColor) {
      tg.setBackgroundColor('#f4f7fb');
    }
  } catch (err) {
    console.warn('Telegram WebApp init warning:', err);
  }
  return tg;
}

export function triggerHaptic(style = 'light') {
  const tg = getTelegramWebApp();
  try {
    tg?.HapticFeedback?.impactOccurred?.(style);
  } catch {
    // ignore outside Telegram
  }
}

export async function notifyBotOrder(orderPayload) {
  const tg = getTelegramWebApp();
  const botApiUrl = import.meta.env.VITE_BOT_API_URL || '';
  const baseUrl = botApiUrl ? botApiUrl.replace(/\/+$/, '') : '';

  try {
    if (tg?.initDataUnsafe?.user) {
      const res = await fetch(`${baseUrl}/api/miniapp-order`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...orderPayload,
          telegramUserId: tg.initDataUnsafe.user.id,
          telegramUsername: tg.initDataUnsafe.user.username,
          initData: tg.initData,
        }),
      });
      return res.ok;
    }
  } catch (err) {
    console.warn('Bot webhook API notify failed:', err);
  }
  return false;
}
