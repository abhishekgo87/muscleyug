import { Alert, Platform } from 'react-native';

export const confirm = (message: string, action: string, cancel: string): Promise<boolean> => {
  if (Platform.OS === 'web') return Promise.resolve(window.confirm(message));
  return new Promise((resolve) => {
    Alert.alert(
      message,
      undefined,
      [
        { text: cancel, style: 'cancel', onPress: () => resolve(false) },
        { text: action, onPress: () => resolve(true) }
      ],
      { cancelable: true, onDismiss: () => resolve(false) }
    );
  });
};

export const tell = (message: string): void => {
  if (Platform.OS === 'web') window.alert(message);
  else Alert.alert(message);
};
