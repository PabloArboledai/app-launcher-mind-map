import { Alert, Linking, Platform } from 'react-native';
import { AppAccount, Automation, AutomationAction } from './store';

// ─── Known app deep link schemes ─────────────────────────────────────────────

export const APP_CATALOG: Record<string, { name: string; scheme: string; androidPackage: string; iconName: string; iconColor: string }> = {
  'com.whatsapp': {
    name: 'WhatsApp',
    scheme: 'whatsapp://send',
    androidPackage: 'com.whatsapp',
    iconName: 'chat',
    iconColor: '#25D366',
  },
  'com.whatsapp.w4b': {
    name: 'WhatsApp Business',
    scheme: 'whatsapp://send',
    androidPackage: 'com.whatsapp.w4b',
    iconName: 'business',
    iconColor: '#25D366',
  },
  'org.telegram.messenger': {
    name: 'Telegram',
    scheme: 'tg://',
    androidPackage: 'org.telegram.messenger',
    iconName: 'send',
    iconColor: '#2AABEE',
  },
  'com.google.android.gm': {
    name: 'Gmail',
    scheme: 'googlegmail://',
    androidPackage: 'com.google.android.gm',
    iconName: 'email',
    iconColor: '#EA4335',
  },
  'mega.privacy.android.app': {
    name: 'MEGA',
    scheme: 'mega://',
    androidPackage: 'mega.privacy.android.app',
    iconName: 'cloud',
    iconColor: '#D9272E',
  },
  'com.didiglobal.passenger': {
    name: 'DiDi',
    scheme: 'didiglobal://',
    androidPackage: 'com.didiglobal.passenger',
    iconName: 'local-taxi',
    iconColor: '#FF6600',
  },
  'com.ubercab': {
    name: 'Uber',
    scheme: 'uber://',
    androidPackage: 'com.ubercab',
    iconName: 'directions-car',
    iconColor: '#000000',
  },
  'com.smartfit.app': {
    name: 'Smart Fit',
    scheme: 'smartfit://',
    androidPackage: 'com.smartfit.app',
    iconName: 'fitness-center',
    iconColor: '#FF6600',
  },
  'com.instagram.android': {
    name: 'Instagram',
    scheme: 'instagram://',
    androidPackage: 'com.instagram.android',
    iconName: 'photo-camera',
    iconColor: '#E1306C',
  },
  'com.facebook.katana': {
    name: 'Facebook',
    scheme: 'fb://',
    androidPackage: 'com.facebook.katana',
    iconName: 'facebook',
    iconColor: '#1877F2',
  },
  'com.twitter.android': {
    name: 'X (Twitter)',
    scheme: 'twitter://',
    androidPackage: 'com.twitter.android',
    iconName: 'alternate-email',
    iconColor: '#000000',
  },
  'com.google.android.youtube': {
    name: 'YouTube',
    scheme: 'vnd.youtube://',
    androidPackage: 'com.google.android.youtube',
    iconName: 'play-circle-filled',
    iconColor: '#FF0000',
  },
  'com.android.chrome': {
    name: 'Chrome',
    scheme: 'googlechrome://',
    androidPackage: 'com.android.chrome',
    iconName: 'language',
    iconColor: '#4285F4',
  },
  'com.duckduckgo.mobile.android': {
    name: 'DuckDuckGo',
    scheme: 'ddgQuickLink://',
    androidPackage: 'com.duckduckgo.mobile.android',
    iconName: 'search',
    iconColor: '#DE5833',
  },
};

export const APP_LIST = Object.values(APP_CATALOG);

// ─── Launch Functions ─────────────────────────────────────────────────────────

/**
 * Opens an app using its deep link scheme.
 * Falls back to Play Store if not installed.
 */
export async function launchApp(account: AppAccount): Promise<boolean> {
  const appInfo = APP_CATALOG[account.appPackage];
  
  if (!appInfo) {
    // Try generic intent
    const url = `intent://launch#Intent;package=${account.appPackage};end`;
    try {
      const canOpen = await Linking.canOpenURL(url);
      if (canOpen) {
        await Linking.openURL(url);
        return true;
      }
    } catch {}
    Alert.alert('App no encontrada', `No se pudo abrir ${account.appName}. Verifica que esté instalada.`);
    return false;
  }

  const scheme = appInfo.scheme;
  
  try {
    const canOpen = await Linking.canOpenURL(scheme);
    if (canOpen) {
      await Linking.openURL(scheme);
      return true;
    } else {
      // Try Play Store
      const playStoreUrl = `https://play.google.com/store/apps/details?id=${account.appPackage}`;
      Alert.alert(
        'App no instalada',
        `${account.appName} no está instalada. ¿Deseas ir a Play Store?`,
        [
          { text: 'Cancelar', style: 'cancel' },
          { text: 'Play Store', onPress: () => Linking.openURL(playStoreUrl) },
        ]
      );
      return false;
    }
  } catch (e) {
    Alert.alert('Error', `No se pudo abrir ${account.appName}.`);
    return false;
  }
}

/**
 * Opens a URL in the default browser or app.
 */
export async function openUrl(url: string): Promise<boolean> {
  try {
    const canOpen = await Linking.canOpenURL(url);
    if (canOpen) {
      await Linking.openURL(url);
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

/**
 * Executes a full automation sequence.
 */
export async function runAutomation(
  automation: Automation,
  accounts: AppAccount[],
  onProgress?: (step: number, total: number) => void
): Promise<{ success: boolean; error?: string }> {
  const actions = automation.actions;
  
  for (let i = 0; i < actions.length; i++) {
    const action = actions[i];
    onProgress?.(i + 1, actions.length);
    
    const result = await executeAction(action, accounts);
    if (!result.success) {
      return { success: false, error: result.error };
    }
    
    // Small delay between actions
    if (i < actions.length - 1) {
      await delay(500);
    }
  }
  
  return { success: true };
}

async function executeAction(
  action: AutomationAction,
  accounts: AppAccount[]
): Promise<{ success: boolean; error?: string }> {
  switch (action.type) {
    case 'open_app': {
      const account = accounts.find(a => a.id === action.accountId);
      if (!account) return { success: false, error: 'Cuenta no encontrada' };
      const ok = await launchApp(account);
      return { success: ok };
    }
    
    case 'open_url': {
      if (!action.url) return { success: false, error: 'URL no especificada' };
      const ok = await openUrl(action.url);
      return { success: ok };
    }
    
    case 'delay': {
      await delay(action.delayMs ?? 1000);
      return { success: true };
    }
    
    case 'switch_account': {
      // Opens Multiple Accounts app
      const ok = await openUrl('intent://launch#Intent;package=com.lbe.parallel.intl;end');
      return { success: ok };
    }
    
    default:
      return { success: true };
  }
}

function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// ─── Generate unique ID ───────────────────────────────────────────────────────

export function generateId(): string {
  return Math.random().toString(36).substring(2, 11) + Date.now().toString(36);
}
