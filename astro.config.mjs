import { defineConfig } from 'astro/config';
import nightTheme from './src/theme/integration.mjs';

export default defineConfig({
  build: { format: 'directory' },
  integrations: [nightTheme()],
});
