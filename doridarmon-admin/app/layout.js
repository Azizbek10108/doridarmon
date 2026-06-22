import './globals.css';
import { Toaster } from 'react-hot-toast';

export const metadata = {
  title: 'Doridarmon Admin Panel',
  description: 'Doridarmon boshqaruv paneli',
};

export default function RootLayout({ children }) {
  return (
    <html lang="uz">
      <body>
        <Toaster position="top-right" />
        {children}
      </body>
    </html>
  );
}
