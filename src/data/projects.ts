export type ProjectCategory = 'Full-Stack' | 'Frontend / UI' | 'Mobile' | 'Client Work';

export interface Project {
  index: string;
  slug: string;
  title: string;
  year: string;
  role: string;
  category: ProjectCategory;
  status: 'Shipped' | 'In Progress' | 'Open Source';
  summary: string;
  metrics: { label: string; value: string }[];
  stack: string[];
  liveUrl?: string;
  repoUrl?: string;
  // TODO: Replace empty string with "/images/projects/<slug>.webp" once screenshots are ready
  coverImage: string;
  featured: boolean;
  caseStudy: {
    problem: string;
    architecture: string;
    uiCraft: string;
    outcome: string;
  };
}

// TODO: Replace these placeholder projects with your real shipped builds
export const projects: Project[] = [
  {
    index: '01',
    slug: 'campus-queue-telemetry',
    title: 'Lorem Ipsum Dolor Sit',
    year: '2026',
    role: 'Consectetur Adipiscing',
    category: 'Full-Stack',
    status: 'Shipped',
    summary:
      'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.',
    metrics: [
      { label: 'Lorem Ipsum', value: '99 Dolor' },
      { label: 'Sit Amet', value: '42% Elit' },
    ],
    stack: ['Next.js', 'TypeScript', 'Tailwind CSS', 'PostgreSQL'],
    liveUrl: 'https://example.com',
    repoUrl: 'https://github.com/NeilSierra',
    coverImage: '',
    featured: true,
    caseStudy: {
      problem:
        'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.',
      architecture:
        'Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.',
      uiCraft:
        'Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.',
      outcome:
        'Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.',
    },
  },
  {
    index: '02',
    slug: 'transit-ph-mobile-companion',
    title: 'Adipiscing Elit Tempor',
    year: '2026',
    role: 'Eiusmod Incididunt',
    category: 'Mobile',
    status: 'Shipped',
    summary:
      'Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.',
    metrics: [
      { label: 'Dolor Sit', value: 'Amet / Elit' },
      { label: 'Tempor Ut', value: '100% Labore' },
    ],
    stack: ['React Native', 'TypeScript', 'Node.js', 'REST API'],
    repoUrl: 'https://github.com/NeilSierra',
    coverImage: '',
    featured: true,
    caseStudy: {
      problem:
        'Sed ut perspiciatis unde omnis iste natus error sit voluptatem accusantium doloremque laudantium, totam rem aperiam.',
      architecture:
        'Eaque ipsa quae ab illo inventore veritatis et quasi architecto beatae vitae dicta sunt explicabo.',
      uiCraft:
        'Nemo enim ipsam voluptatem quia voluptas sit aspernatur aut odit aut fugit, sed quia consequuntur magni dolores.',
      outcome:
        'Neque porro quisquam est, qui dolorem ipsum quia dolor sit amet, consectetur, adipisci velit.',
    },
  },
  {
    index: '03',
    slug: 'studio-kinetix-commerce',
    title: 'Labore Et Dolore Magna',
    year: '2025',
    role: 'Magna Aliqua',
    category: 'Client Work',
    status: 'Shipped',
    summary:
      'Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.',
    metrics: [
      { label: 'Enim Minim', value: '3 Veniam' },
      { label: 'Quis Nostrud', value: '100 Ullamco' },
    ],
    stack: ['Next.js', 'TypeScript', 'Tailwind CSS', 'Vercel'],
    liveUrl: 'https://example.com',
    coverImage: '',
    featured: true,
    caseStudy: {
      problem:
        'Ut enim ad minima veniam, quis nostrum exercitationem ullam corporis suscipit laboriosam, nisi ut aliquid ex ea commodi.',
      architecture:
        'Quis autem vel eum iure reprehenderit qui in ea voluptate velit esse quam nihil molestiae consequatur.',
      uiCraft:
        'Vel illum qui dolorem eum fugiat quo voluptas nulla pariatur, at vero eos et accusamus et iusto odio.',
      outcome:
        'Dignissimos ducimus qui blanditiis praesentium voluptatum deleniti atque corrupti quos dolores et quas molestias.',
    },
  },
  {
    index: '04',
    slug: 'devpulse-telemetry-console',
    title: 'Ullamco Laboris Nisi',
    year: '2025',
    role: 'Aliquip Commodo',
    category: 'Frontend / UI',
    status: 'Open Source',
    summary:
      'Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.',
    metrics: [
      { label: 'Fugiat Nulla', value: '60 Pariatur' },
      { label: 'Sint Occaecat', value: '48 KB' },
    ],
    stack: ['React', 'TypeScript', 'Tailwind CSS', 'WebSockets'],
    repoUrl: 'https://github.com/NeilSierra',
    coverImage: '',
    featured: false,
    caseStudy: {
      problem:
        'Nam libero tempore, cum soluta nobis est eligendi optio cumque nihil impedit quo minus id quod maxime placeat.',
      architecture:
        'Temporibus autem quibusdam et aut officiis debitis aut rerum necessitatibus saepe eveniet ut et voluptates repudiandae.',
      uiCraft:
        'Itaque earum rerum hic tenetur a sapiente delectus, ut aut reiciendis voluptatibus maiores alias consequatur.',
      outcome:
        'Aut perferendis doloribus asperiores repellat, lorem ipsum dolor sit amet, consectetur adipiscing elit.',
    },
  },
  {
    index: '05',
    slug: 'civicdesk-barangay-portal',
    title: 'Cupidatat Non Proident',
    year: '2025',
    role: 'Officia Deserunt',
    category: 'Full-Stack',
    status: 'Shipped',
    summary:
      'Sed ut perspiciatis unde omnis iste natus error sit voluptatem accusantium doloremque laudantium.',
    metrics: [
      { label: 'Mollit Anim', value: '3x Laborum' },
      { label: 'Iste Natus', value: 'Totam Rem' },
    ],
    stack: ['Next.js', 'TypeScript', 'PostgreSQL', 'Tailwind CSS'],
    repoUrl: 'https://github.com/NeilSierra',
    coverImage: '',
    featured: false,
    caseStudy: {
      problem:
        'Et harum quidem rerum facilis est et expedita distinctio, nam libero tempore cum soluta nobis est eligendi optio.',
      architecture:
        'Cumque nihil impedit quo minus id quod maxime placeat facere possimus, omnis voluptas assumenda est.',
      uiCraft:
        'Omnis dolor repellendus. Temporibus autem quibusdam et aut officiis debitis aut rerum necessitatibus saepe.',
      outcome:
        'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore.',
    },
  },
];

export function getProjectBySlug(slug: string): Project | undefined {
  return projects.find((project) => project.slug === slug);
}
