import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [
    react({
      // 对 .tsx 文件使用 esbuild（原生支持 TypeScript）
      // 对 .jsx 文件使用 Babel
      include: /\.(jsx|tsx)$/,
    }),
  ],
});

