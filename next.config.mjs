/** @type {import('next').NextConfig} */
const nextConfig = {
  // Osobny katalog builda dla testów (NEXT_DIST_DIR=.next-test), żeby testy
  // nie kolidowały z uruchomionym równolegle `npm run dev`.
  distDir: process.env.NEXT_DIST_DIR || '.next',

  // Projekt nie używa ESLinta – bez tej opcji `next build` wypisuje ostrzeżenie.
  eslint: { ignoreDuringBuilds: true },

  // Nagłówki bezpieczeństwa dodawane do każdej odpowiedzi.
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        ],
      },
    ];
  },
};

export default nextConfig;
