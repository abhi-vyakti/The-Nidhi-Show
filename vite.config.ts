import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// base './' keeps every asset path relative, so the build works on localhost
// and under https://abhi-vyakti.github.io/The-Nidhi-Show---CC/ without changes.
// preserveSymlinks lets you build through a junction/symlink when the real
// folder path contains '#' (e.g. D:\#Career\...), which Rollup treats as a URL fragment.
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  resolve: { preserveSymlinks: true },
})
