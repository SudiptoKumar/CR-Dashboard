import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'io.github.sudiptokumar.crdesk',
  appName: 'CR Desk',
  webDir: 'dist',
  backgroundColor: '#FDF6EE',
  android: {
    backgroundColor: '#FDF6EE',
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
      backgroundColor: '#FDF6EE',
    },
  },
};

export default config;
