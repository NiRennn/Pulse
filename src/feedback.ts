import { brand } from "./brand";
declare global {
  interface Window {
    Telegram?: {
      WebApp?: {
        ready?: () => void;
        expand?: () => void;
        HapticFeedback?: { impactOccurred: (style: string) => void };
      };
    };
  }
}
export function feedback(
  settings: { sound: boolean; vibration: boolean },
  success = false,
) {
  if (settings.sound) {
    const a = new Audio(brand.sound);
    a.volume = 0.32;
    a.playbackRate = success ? 1.35 : 1;
    void a.play().catch(() => {});
  }
  if (settings.vibration)
    try {
      const h = window.Telegram?.WebApp?.HapticFeedback;
      if (h) h.impactOccurred(success ? "medium" : "light");
      else navigator.vibrate?.(success ? 30 : 8);
    } catch {}
}
