import { Capacitor } from '@capacitor/core';
import { App } from '@capacitor/app';
import { Browser } from '@capacitor/browser';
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
    await StatusBar.setStyle({ style: Style.Light });
    await StatusBar.setBackgroundColor({ color: '#FDF6EE' });
  } catch {
    // Status bar styling is cosmetic; never block startup on it.
  }
  await App.addListener('backButton', () => {
    if (!onBack()) void App.exitApp();
  });
  try {
    await SplashScreen.hide();
  } catch {
    // Splash auto-hides from config as a fallback.
  }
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

export async function openExternal(url: string): Promise<void> {
  if (isNative()) {
    await Browser.open({ url });
    return;
  }
  window.open(url, '_blank', 'noopener,noreferrer');
}
