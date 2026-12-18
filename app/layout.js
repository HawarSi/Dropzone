import './globals.css';

export const metadata = {
  title: 'DropZone',
  description: 'Your PUBG companion',
};

export default function RootLayout({ children }) {
  return (
    <html lang="no">
      <body>{children}</body>
    </html>
  );
}
