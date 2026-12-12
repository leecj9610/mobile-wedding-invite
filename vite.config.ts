import fs from 'fs';
import path from 'path';
import { defineConfig, loadEnv, Plugin } from 'vite';
import react from '@vitejs/plugin-react';

function copyImagesFolder(): Plugin {
  return {
    name: 'copy-images-folder',
    closeBundle() {
      const srcDir = path.resolve(__dirname, 'images');
      const outDir = path.resolve(__dirname, 'dist/images');
      if (fs.existsSync(srcDir)) {
        fs.cpSync(srcDir, outDir, { recursive: true });
      }
    },
  };
}

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, '.', '');
    return {
      server: {
        port: 3000,
        host: '0.0.0.0',
      },
      plugins: [react(), copyImagesFolder()],
      build: {
        rollupOptions: {
          input: {
            main: path.resolve(__dirname, 'index.html'),
            jeju: path.resolve(__dirname, 'jeju.html'),
          },
        },
      },
      resolve: {
        alias: {
          '@': path.resolve(__dirname, '.'),
        }
      }
    };
});