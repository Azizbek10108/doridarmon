import './globals.css'
import { Toaster } from 'react-hot-toast'
export const metadata = { title: 'Doridarmon - Dorixona', description: 'Dorixona boshqaruv paneli' }
export default function RootLayout({ children }) {
  return (
    <html lang="uz">
      <body>
        {children}
        <Toaster position="top-center" toastOptions={{ duration: 3000 }} />
      </body>
    </html>
  )
}
