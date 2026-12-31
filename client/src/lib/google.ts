import type * as GoogleLibrary from 'react-native-nitro-google-signin';
import { GOOGLE_CLIENT_ID } from './config';

// Loaded on use: the native part does not exist in Expo Go.
const load = () => require('react-native-nitro-google-signin') as typeof GoogleLibrary;

/** Returns null when the user closes the Google window. */
export const getGoogleToken = async (): Promise<string | null> => {
  const { GoogleOneTapSignIn, isNoSavedCredentialFoundResponse, isSuccessResponse } = load();
  GoogleOneTapSignIn.configure({ webClientId: GOOGLE_CLIENT_ID });
  await GoogleOneTapSignIn.checkPlayServices();
  let response = await GoogleOneTapSignIn.createAccount();
  if (isNoSavedCredentialFoundResponse(response)) response = await GoogleOneTapSignIn.presentExplicitSignIn();
  if (!isSuccessResponse(response)) return null;
  if (!response.data.idToken) throw new Error('Google returned no token');
  return response.data.idToken;
};

export const googleSignOut = async (): Promise<void> => {
  try {
    await load().GoogleOneTapSignIn.signOut();
  } catch {
    // Our own logout must still finish.
  }
};
