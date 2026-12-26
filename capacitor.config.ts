import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'io.github.sudiptokumar.crdesk',
  appName: 'CR Desk',
  webDir: 'dist',
  backgroundColor: '#F3F8F4',
  android: {
    backgroundColor: '#F3F8F4',
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 600,
      launchAutoHide: true,
      backgroundColor: '#FCF8EF',
      androidSplashResourceName: 'splash',
      androidScaleType: 'CENTER_CROP',
      showSpinner: false,
    },
    StatusBar: {
      style: 'LIGHT',
      backgroundColor: '#F3F8F4',
    },
  },
};

export default config;
