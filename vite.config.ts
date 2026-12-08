import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
return {
    base: process.env.GITHUB_ACTIONS === 'true'
      ? '/maria/'
      : '/',
    plugins: [
      react(),
      tailwindcss(),
      // Copies static folders (src/assets, assets, js, css) into dist/ so both
      // Vite production builds and standalone static deployments resolve cleanly.
      {
        name: 'copy-static-site-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const foldersToCopy = [
            ['src/assets', 'src/assets'],
            ['assets', 'assets'],
            ['js', 'js'],
            ['css', 'css'],
          ];
          for (const [srcRel, distRel] of foldersToCopy) {
            const srcPath = path.resolve(__dirname, srcRel);
            const distPath = path.resolve(distDir, distRel);
            if (fs.existsSync(distDir) && fs.existsSync(srcPath)) {
              fs.cpSync(srcPath, distPath, {recursive: true, force: true});
            }
          }
        },
      },
    ],
    build: {
      rollupOptions: {
        input: {
          main: path.resolve(__dirname, 'index.html'),
          impressum: path.resolve(__dirname, 'impressum.html'),
          datenschutz: path.resolve(__dirname, 'datenschutz.html'),
          notFound: path.resolve(__dirname, '404.html'),
          flyer: path.resolve(__dirname, 'flyer-a5.html'),
        },
      },
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
