import { resolve } from 'node:path';
import { defineConfig } from 'vite';

// Cok sayfali yapi (MPA): mevcut prototipin sayfa-basina-HTML modeli korunur.
// Yeni ekran tasindikca buraya girdi eklenir.
export default defineConfig({
  // MPA: bilinmeyen yol index.html'e (oradan login'e) dusmesin, 404 versin.
  appType: 'mpa',
  server: { port: 5173 },
  build: {
    rollupOptions: {
      input: {
        index: resolve(__dirname, 'index.html'),
        login: resolve(__dirname, 'login.html'),
        stocks: resolve(__dirname, 'stocks.html'),
        customerHome: resolve(__dirname, 'customer-home.html'),
        products: resolve(__dirname, 'products.html'),
        entryExit: resolve(__dirname, 'entry-exit.html'),
        quickCount: resolve(__dirname, 'quick-count.html'),
        stockTrace: resolve(__dirname, 'stock-trace.html'),
        uniqueStock: resolve(__dirname, 'unique-stock.html'),
        finder: resolve(__dirname, 'finder.html'),
      },
    },
  },
});
