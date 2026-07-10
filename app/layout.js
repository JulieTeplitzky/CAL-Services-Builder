// app/layout.js
import './globals.css';

export const metadata = {
  title: 'CAL Services Explorer',
  description: 'Browse the CAL service catalogue by category, attribute, and region.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
