// Apple Sign-In wrapper.
// Apple only returns name + email on the *first* sign-in for a given app and
// Apple ID. On subsequent sign-ins those fields come back null — so the
// caller must persist whatever it learns the first time.

import * as AppleAuthentication from 'expo-apple-authentication';
import { Platform } from 'react-native';

export type AppleProfile = {
  id: string; // Stable per app per Apple ID
  name?: string;
  email?: string;
  signedInAt: number;
};

export async function isAvailable(): Promise<boolean> {
  if (Platform.OS !== 'ios') return false;
  try {
    return await AppleAuthentication.isAvailableAsync();
  } catch {
    return false;
  }
}

export async function signIn(): Promise<AppleProfile | null> {
  const credential = await AppleAuthentication.signInAsync({
    requestedScopes: [
      AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
      AppleAuthentication.AppleAuthenticationScope.EMAIL,
    ],
  });
  const name = composeName(credential.fullName);
  return {
    id: credential.user,
    name,
    email: credential.email ?? undefined,
    signedInAt: Date.now(),
  };
}

function composeName(fullName: AppleAuthentication.AppleAuthenticationFullName | null): string | undefined {
  if (!fullName) return undefined;
  const parts = [fullName.givenName, fullName.familyName].filter(Boolean);
  return parts.length ? parts.join(' ') : undefined;
}

// Re-export so callers don't need a second import for the cancel/etc. error
// codes (e.g. ERR_CANCELED is the user dismissing the sheet).
export { AppleAuthentication };
