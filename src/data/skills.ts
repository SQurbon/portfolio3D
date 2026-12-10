export const technologyCatalog = [
  {
    id: 'current',
    groups: [
      { id: 'web', items: ['HTML', 'CSS', 'JavaScript', 'TypeScript', 'Canvas 2D', 'CSS 3D transforms'] },
      { id: 'libraries', items: ['React', 'React Router', 'Tailwind CSS', 'Zustand', 'Leaflet', 'Firebase Realtime Database'] },
      { id: 'build', items: ['Vite', 'npm', 'Oxlint'] },
      { id: 'interests', items: ['Node.js', 'Python', 'AI'] },
    ],
  },
  {
    id: 'next',
    groups: [
      { id: 'languages', items: ['SQL', 'Java', 'C#', 'Go', 'Rust', 'Kotlin', 'Swift', 'PHP', 'Ruby', 'C', 'C++', 'Dart', 'Bash'] },
      { id: 'frontend', items: ['Next.js', 'Vue.js', 'Nuxt', 'Angular', 'Svelte', 'SvelteKit', 'Astro', 'Qwik', 'SolidJS', 'Sass', 'Bootstrap', 'Material UI', 'shadcn/ui', 'Three.js', 'React Three Fiber', 'GSAP'] },
      { id: 'backend', items: ['Express', 'NestJS', 'Fastify', 'Hono', 'Django', 'Flask', 'FastAPI', 'Spring Boot', 'ASP.NET Core', 'Laravel', 'Ruby on Rails', 'GraphQL', 'tRPC', 'Socket.IO'] },
      { id: 'data', items: ['PostgreSQL', 'MySQL', 'SQLite', 'MariaDB', 'MongoDB', 'Redis', 'Elasticsearch', 'Supabase', 'Prisma ORM', 'Drizzle ORM'] },
      { id: 'delivery', items: ['Vitest', 'Jest', 'React Testing Library', 'Playwright', 'Cypress', 'Storybook', 'Docker', 'Kubernetes', 'GitHub Actions', 'Terraform', 'Vercel', 'AWS', 'Cloudflare Workers'] },
      { id: 'science', items: ['OpenAI API', 'Hugging Face Transformers', 'PyTorch', 'TensorFlow', 'scikit-learn', 'NumPy', 'pandas', 'LangChain', 'LlamaIndex', 'Ollama', 'Jupyter'] },
      { id: 'mobile', items: ['React Native', 'Expo', 'Flutter', 'Electron', 'Tauri', 'Ionic', 'Capacitor'] },
    ],
  },
] as const
