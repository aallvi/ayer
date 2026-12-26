/// <reference types="@capacitor/local-notifications" />
import type { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  appId: 'io.github.aallvi.ayer', // No se puede cambiar una vez publicada en Play.
  appName: 'Ayer',
  webDir: 'dist-android',
  plugins: {
    LocalNotifications: { smallIcon: 'ic_stat_ayer', iconColor: '#14183d' },
  },
}

export default config
