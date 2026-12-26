import { Capacitor, registerPlugin } from '@capacitor/core';
import { App } from '@capacitor/app';
import { Clipboard } from '@capacitor/clipboard';
import { SplashScreen } from '@capacitor/splash-screen';
import { StatusBar, Style } from '@capacitor/status-bar';

export function isNative(): boolean {
  return Capacitor.isNativePlatform();
}

/** Returns true when the back press was handled inside the app. */
export type BackHandler = () => boolean;

export async function initNative(onBack: BackHandler): Promise<void> {
  if (!isNative()) return;
  try {
    // No native splash layer fading over the app; the in-app loading
    // page is the single 1-second logo screen.
    await SplashScreen.hide({ fadeOutDuration: 0 });
  } catch {
    // Splash may already be hidden.
  }
  try {
    await StatusBar.setStyle({ style: Style.Light });
    await StatusBar.setBackgroundColor({ color: '#FDF6EE' });
    await StatusBar.setOverlaysWebView({ overlay: true });
    await StatusBar.show(); // status bar visible: time/battery info on cream theme
  } catch {
    // Status bar styling is cosmetic; never block startup on it.
  }
  await App.addListener('backButton', () => {
    if (!onBack()) void App.exitApp();
  });
}

export async function copyTextNative(text: string): Promise<boolean> {
  if (!isNative()) return false;
  try {
    await Clipboard.write({ string: text });
    return true;
  } catch {
    return false;
  }
}

interface WhatsAppSharePlugin {
  share(options: { text: string }): Promise<{ package: string }>;
}

const WhatsAppShare = registerPlugin<WhatsAppSharePlugin>('WhatsAppShare');

/**
 * Share straight into the WhatsApp app.
 * Android: native ACTION_SEND intent to com.whatsapp (no wa.me website route).
 * iPhone browser: whatsapp:// scheme opens the app directly.
 * Other browsers: wa.me web share as the only available route.
 * Returns false only when the native app has no WhatsApp installed.
 */
export async function shareToWhatsApp(text: string): Promise<boolean> {
  if (isNative()) {
    try {
      await WhatsAppShare.share({ text });
      return true;
    } catch {
      return false;
    }
  }
  if (/iPhone|iPad|iPod/i.test(navigator.userAgent)) {
    window.location.href = `whatsapp://send?text=${encodeURIComponent(text)}`;
    return true;
  }
  window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
  return true;
}
