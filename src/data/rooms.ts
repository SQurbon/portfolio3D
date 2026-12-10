export type Room = {
  slug: 'about' | 'skills' | 'commissions'
  image: string
  imageOverlay?: string
  accent: string
  depth: number
  side: -1 | 1
}

export const rooms: Room[] = [
  { slug: 'about', image: '/rooms/about.webp', accent: '#f1ce98', depth: 610, side: -1 },
  {
    slug: 'skills', image: '/rooms/skills.webp', imageOverlay: '/rooms/skills-flat-green.webp',
    accent: '#9bddcf', depth: 1450, side: 1,
  },
  { slug: 'commissions', image: '/rooms/commissions.webp', accent: '#f3c19a', depth: 2330, side: -1 },
]

export const openCommissions = { door: 'commissions', inspect: true }
