import { useState } from 'react';
import { tell } from '@/lib/confirm';
import { useStore } from '@/lib/store';
import { Button } from './ui';

export const LoginButton = ({ label, kind }: { label?: string; kind?: 'main' | 'link' }) => {
  const { t, login } = useStore();
  const [busy, setBusy] = useState(false);

  const press = async () => {
    setBusy(true);
    try {
      await login();
    } catch (err) {
      console.warn('Login failed', err);
      tell(t.loginFailed);
    } finally {
      setBusy(false);
    }
  };

  return <Button label={label ?? t.google} kind={kind ?? 'main'} disabled={busy} onPress={press} />;
};
