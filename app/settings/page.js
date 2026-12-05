import { AuthGuard, SettingsClient } from '../auth-components';

export const metadata = { title: 'Configurações — Fio', robots: { index: false, follow: false } };

export default function SettingsPage() {
  return <AuthGuard><SettingsClient /></AuthGuard>;
}
