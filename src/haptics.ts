import { Capacitor } from '@capacitor/core';
import { Haptics, ImpactStyle } from '@capacitor/haptics';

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
  tick: 5,
  select: 8,
  toggle: [6, 25, 6],
  mode: 12,
  add: [10, 30, 10],
  remove: [25, 30, 25],
  cancelClass: [35, 40, 35],
  generate: [12, 35, 20],
  copy: [8, 30, 8, 30, 14],
  whatsapp: 30,
  timeConfirm: [10, 30, 16],
  error: [45, 40, 45],
};

export function haptic(action: HapticAction): void {
  if (!Capacitor.isNativePlatform()) {
    try { navigator.vibrate?.(WEB_PATTERNS[action]); } catch { /* unsupported */ }
    return;
  }
  void (async () => {
    try {
      switch (action) {
        case 'tick': await Haptics.vibrate({ duration: 5 }); break;
        case 'select': await Haptics.impact({ style: ImpactStyle.Light }); break;
        case 'toggle': await Haptics.vibrate({ duration: 8 }); break;
        case 'mode': await Haptics.impact({ style: ImpactStyle.Light }); break;
        case 'add': await Haptics.vibrate({ duration: 20 }); break;
        case 'remove': await Haptics.vibrate({ duration: 40 }); break;
        case 'cancelClass': await Haptics.vibrate({ duration: 50 }); break;
        case 'generate': await Haptics.impact({ style: ImpactStyle.Light }); await Haptics.vibrate({ duration: 15 }); break;
        case 'copy': await Haptics.vibrate({ duration: 12 }); break;
        case 'whatsapp': await Haptics.impact({ style: ImpactStyle.Medium }); break;
        case 'timeConfirm': await Haptics.impact({ style: ImpactStyle.Light }); await Haptics.vibrate({ duration: 10 }); break;
        case 'error': await Haptics.vibrate({ duration: 60 }); break;
      }
    } catch {
      // Haptics are feedback only; never block the action.
    }
  })();
}
