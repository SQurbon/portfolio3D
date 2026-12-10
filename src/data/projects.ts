export type Project = {
  slug: 'mini-shop' | 'islamic-calligraphy-center' | 'firebase-chat'
  material: string
  accent: string
  technologies: string[]
  liveUrl?: string
  sourceUrl?: string
  previewType: 'shop' | 'calligraphy' | 'chat'
}

export const projects: Project[] = [
  {
    slug: 'mini-shop', material: 'oak', accent: '#e7ae72',
    technologies: ['React', 'TypeScript', 'Zustand', 'Leaflet'], previewType: 'shop',
  },
  {
    slug: 'islamic-calligraphy-center', material: 'paint', accent: '#90b6a5',
    technologies: ['React', 'TypeScript', 'Leaflet', 'i18n'], previewType: 'calligraphy',
  },
  {
    slug: 'firebase-chat', material: 'metal', accent: '#aeb9e5',
    technologies: ['React', 'Firebase', 'Realtime Database', 'TypeScript'], previewType: 'chat',
  },
]
