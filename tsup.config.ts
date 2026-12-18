import { defineConfig } from 'tsup';

export default defineConfig({
  entry: ['src/root.ts'],
  format: ['esm'],
  platform: 'node',
  target: 'node26',
  clean: true,
  treeshake: true,
  minify: true,
  splitting: false,
  dts: false,
});
