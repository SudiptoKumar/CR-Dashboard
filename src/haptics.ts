import { Capacitor } from '@capacitor/core';
import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';

/**
 * Different action, different haptic feedback.
 * Native app uses the Capacitor Haptics plugin; the website falls back to
 * navigator.vibrate with a matching distinct pattern per action.
 */
export type HapticAction =
  | 'tick'        // classroom step, date step, picker cancel
  | 'select'      // teacher / subject chosen
  | 'toggle'      // 2H / Online switch
  | 'mode'        // Routine / Manual switch
  | 'add'         // add manual class
  | 'remove'      // remove manual class
  | 'cancelClass' // cancel this class
  | 'generate'    // announcement generated
  | 'copy'        // copied
  | 'whatsapp'    // share to WhatsApp
  | 'timeConfirm' // time picker confirmed
  | 'error';      // something failed

const WEB_PATTERNS: Record<HapticAction, number | number[]> = {
  tick: 8,
  select: 15,
  toggle: [12, 30, 12],
  mode: 25,
  add: [20, 40, 20],
  remove: [60, 40, 60],
  cancelClass: [80, 50, 80],
  generate: [25, 50, 45],
  copy: [15, 40, 15, 40, 30],
  whatsapp: 70,
  timeConfirm: [20, 40, 35],
  error: [100, 60, 100, 60, 100],
};

export function haptic(action: HapticAction): void {
  if (!Capacitor.isNativePlatform()) {
    try { navigator.vibrate?.(WEB_PATTERNS[action]); } catch { /* unsupported */ }
    return;
  }
  void (async () => {
    try {
      switch (action) {
        case 'tick': await Haptics.vibrate({ duration: 10 }); break;
        case 'select': await Haptics.impact({ style: ImpactStyle.Light }); break;
        case 'toggle': await Haptics.impact({ style: ImpactStyle.Light }); await Haptics.vibrate({ duration: 15 }); break;
        case 'mode': await Haptics.impact({ style: ImpactStyle.Medium }); break;
        case 'add': await Haptics.vibrate({ duration: 45 }); break;
        case 'remove': await Haptics.vibrate({ duration: 120 }); break;
        case 'cancelClass': await Haptics.notification({ type: NotificationType.Warning }); break;
        case 'generate': await Haptics.notification({ type: NotificationType.Success }); break;
        case 'copy': await Haptics.impact({ style: ImpactStyle.Medium }); await Haptics.vibrate({ duration: 20 }); break;
        case 'whatsapp': await Haptics.impact({ style: ImpactStyle.Heavy }); break;
        case 'timeConfirm': await Haptics.notification({ type: NotificationType.Success }); await Haptics.vibrate({ duration: 15 }); break;
        case 'error': await Haptics.notification({ type: NotificationType.Error }); break;
      }
    } catch {
      // Haptics are feedback only; never block the action.
    }
  })();
}
