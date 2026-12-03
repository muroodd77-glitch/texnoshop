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
      tg.setHeaderColor('#ffffff');
    }
    if (tg.setBackgroundColor) {
      tg.setBackgroundColor('#fafafa');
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

  // 1. If opened via KeyboardButton web_app, sendData can transmit payload
  try {
    if (tg?.initDataUnsafe?.user && botApiUrl) {
      await fetch(`${botApiUrl.replace(/\/+$/, '')}/api/miniapp-order`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...orderPayload,
          telegramUserId: tg.initDataUnsafe.user.id,
          telegramUsername: tg.initDataUnsafe.user.username,
          initData: tg.initData,
        }),
      });
      return true;
    }
  } catch (err) {
    console.warn('Bot webhook API notify failed:', err);
  }
  return false;
}
