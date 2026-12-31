import { Button, Screen, Txt } from './ui';

/** Shown before the language is known, so it speaks both. */
export const LoadFailed = ({ onRetry }: { onRetry: () => void }) => (
  <Screen>
    <Txt kind="heading">आपका डेटा नहीं खुला। वह फोन में सुरक्षित है। फोन में थोड़ी जगह खाली करके फिर कोशिश करें।</Txt>
    <Txt>Your data could not be opened. It is still on the phone. Free some space and try again.</Txt>
    <Button label="फिर कोशिश करें / Try again" onPress={onRetry} />
  </Screen>
);
