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
      launchShowDuration: 0,
      launchAutoHide: false,
      backgroundColor: '#FCF8EF',
      androidSplashResourceName: 'splash',
      androidScaleType: 'FIT_CENTER',
      showSpinner: false,
    },
    StatusBar: {
      style: 'LIGHT',
      backgroundColor: '#FDF6EE',
    },
  },
};

export default config;
