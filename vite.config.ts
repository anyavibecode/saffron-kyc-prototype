// Настройка Vite для заготовки прототипа.
//
// Нельзя: host '0.0.0.0' или --host, allowedHosts: true, https —
// иначе страница видна в сети или Vite перестаёт проверять Host.

import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Vite слушает только 127.0.0.1, порт не меняется сам.
const VITE_HOST = '127.0.0.1'
const VITE_PORT = 5173

// Папка src/ — для псевдонимов ниже.
const SRC = fileURLToPath(new URL('./src', import.meta.url))

// Две страницы: прототип (index.html) и Style Guide (style-guide.html).
const page = (name: string) => fileURLToPath(new URL(`./${name}`, import.meta.url))

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    // Компоненты shadcn в src/components/ui импортируют через эти пути.
    // Массив, а не объект: Vite берёт первое совпадение. Частные пути — раньше
    // общего '@', иначе '@' перехватит '@/registry/…' и поведёт в src/registry/.
    // 'cn' — только точное совпадение; пакет cn не ставим.
    alias: [
      { find: /^cn$/, replacement: `${SRC}/lib/utils.ts` },
      { find: '@/registry/new-york-v4/ui', replacement: `${SRC}/components/ui` },
      { find: '@/registry/new-york-v4/hooks', replacement: `${SRC}/hooks` },
      { find: '@', replacement: SRC },
    ],
  },
  build: {
    rolldownOptions: {
      input: {
        main: page('index.html'),
        styleGuide: page('style-guide.html'),
      },
    },
  },
  server: {
    host: VITE_HOST,
    port: VITE_PORT,
    strictPort: true,
    // CORS выключен: Vite не ставит Access-Control-Allow-Origin ни одному адресу.
    // По умолчанию Vite разрешает любой порт localhost и 127.0.0.1,
    // и чужая страница, например localhost:3000, могла бы читать ответы.
    cors: false,
    // Проверка Host включена — allowedHosts не задаём (по умолчанию []).
    // Прокси нет.
  },
})
