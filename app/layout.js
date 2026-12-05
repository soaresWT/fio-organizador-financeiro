import './globals.css';

export const metadata = {
  title: 'Fio — Finanças pessoais',
  description: 'Seu dinheiro, com tudo no lugar.',
  applicationName: 'Fio',
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#10111a',
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
