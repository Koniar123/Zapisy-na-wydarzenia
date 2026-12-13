// Główny layout – wspólny dla wszystkich stron (komponent serwerowy).
// Tu ładujemy CSS Bootstrapa raz dla całej aplikacji.
import 'bootstrap/dist/css/bootstrap.min.css';
import './globals.css';
import AppNavbar from '@/components/AppNavbar';
import ToastContainer from '@/components/ToastContainer';

export const metadata = {
  title: 'Zapisy na wydarzenia',
  description: 'Aplikacja do zapisów na wydarzenia i szkolenia',
};

export default function RootLayout({ children }) {
  return (
    <html lang="pl">
      <body className="d-flex flex-column min-vh-100">
        <AppNavbar />
        <main className="container py-4 flex-grow-1">{children}</main>
        <footer className="border-top py-3 text-center text-secondary small">
          Zapisy na wydarzenia · Next.js + Bootstrap + Playwright
        </footer>
        <ToastContainer />
      </body>
    </html>
  );
}
