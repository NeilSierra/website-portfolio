export const profile = {
  name: 'Neil Sierra',
  shortName: 'Neil Sierra',
  monogram: 'NAS',
  githubUsername: 'NeilSierra',
  role: 'Full-Stack Developer',
  degree: 'BSIT-WM (3rd Year)',
  university: 'Lyceum of the Philippines University - Cavite',
  expectedGraduation: '2028',
  location: 'Cavite, PH',
  timezone: 'UTC+8',
  email: 'neilsierra.dev@gmail.com',
  resumeUrl: '/resume.pdf',
  portraitUrl: '/images/portrait.png',
  availability: {
    status: 'available' as const,
    label: 'Available for Internships & Freelance',
  },
  headline: 'Neil Sierra, Full-Stack Developer.',
  subheadline:
    'Third-year BSIT-WM student based in Cavite, PH. I design and build fast, reliable web and mobile applications with a focus on clean engineering and thoughtful user experience.',
  bio: [
    'I am a third-year BSIT Web & Mobile (BSIT-WM) student at Lyceum of the Philippines University - Cavite, focused on building fast, accessible full-stack web platforms and cross-platform mobile apps.',
    'From strict TypeScript backends and database schemas to micro-interactions and design systems, I care about the details that make software feel crisp, intentional, and reliable.',
  ],
  locationSummary:
    'Based in Cavite, Philippines (UTC+8), collaborating smoothly with local teams across Metro Manila & CALABARZON as well as remote clients worldwide.',
  hobbies: [
    {
      id: 'gaming' as const,
      label: 'Gaming',
      description:
        'Unwinding with competitive and story-driven games. I love studying how crisp HUDs, sound design, and responsive feedback make gameplay feel effortless.',
    },
    {
      id: 'table-tennis' as const,
      label: 'Table Tennis',
      description:
        'Fast rallies, spin reads, and footwork drills. Table tennis keeps my reflexes sharp and brings a fun competitive balance away from the keyboard.',
    },
    {
      id: 'coding' as const,
      label: 'Coding',
      description:
        'Outside coursework, I enjoy tinkering with side projects, UI micro-interactions, and clean developer tooling just for the craft of building.',
    },
    {
      id: 'manga-anime' as const,
      label: 'Manga / Manhwa',
      description:
        'Always catching up on weekly manga and manhwa chapters. Big fan of expressive paneling, pacing, and dynamic visual storytelling.',
    },
  ],
  socials: [
    { label: 'GitHub', href: 'https://github.com/NeilSierra', handle: '@NeilSierra' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/neil-sierra', handle: 'in/neil-sierra' },
    { label: 'Facebook', href: 'https://www.facebook.com/neilalfred.sierra', handle: 'neilalfred.sierra' },
    { label: 'Instagram', href: 'https://www.instagram.com/br1xk_', handle: '@br1xk_' },
  ],
} as const;
