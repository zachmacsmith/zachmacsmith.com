import { defineConfig } from 'astro/config';
import tailwind from '@astrojs/tailwind';
import rehypeTables from './src/lib/rehype-tables.mjs';

export default defineConfig({
  integrations: [tailwind()],
  markdown: {
    rehypePlugins: [rehypeTables],
    shikiConfig: {
      theme: 'github-light',
      wrap: true,
    },
  },
});
