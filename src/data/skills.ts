export type SkillCategoryId =
  | 'frontend'
  | 'backend'
  | 'databases'
  | 'mobile'
  | 'tools';

export interface SkillCategory {
  id: SkillCategoryId;
  label: string;
}

export interface SkillItem {
  id: string;
  name: string;
  icon: string;
  category: SkillCategoryId;
}

export const skillCategories: SkillCategory[] = [
  { id: 'frontend', label: 'Frontend' },
  { id: 'backend', label: 'Backend' },
  { id: 'databases', label: 'Databases' },
  { id: 'mobile', label: 'Mobile' },
  { id: 'tools', label: 'Tools' },
];

export const skills: SkillItem[] = [
  // Frontend (7)
  { id: 'html', name: 'HTML', icon: 'html', category: 'frontend' },
  { id: 'css', name: 'CSS', icon: 'css', category: 'frontend' },
  { id: 'javascript', name: 'JavaScript', icon: 'js', category: 'frontend' },
  { id: 'typescript', name: 'TypeScript', icon: 'ts', category: 'frontend' },
  { id: 'react', name: 'React', icon: 'react', category: 'frontend' },
  { id: 'nextjs', name: 'Next.js', icon: 'nextjs', category: 'frontend' },
  { id: 'tailwind', name: 'Tailwind CSS', icon: 'tailwind', category: 'frontend' },

  // Backend (5)
  { id: 'nodejs', name: 'Node.js', icon: 'nodejs', category: 'backend' },
  { id: 'expressjs', name: 'Express.js', icon: 'express', category: 'backend' },
  { id: 'php', name: 'PHP', icon: 'php', category: 'backend' },
  { id: 'python', name: 'Python', icon: 'python', category: 'backend' },
  { id: 'csharp', name: 'C#', icon: 'cs', category: 'backend' },

  // Databases (5)
  { id: 'mysql', name: 'MySQL', icon: 'mysql', category: 'databases' },
  { id: 'postgresql', name: 'PostgreSQL', icon: 'postgres', category: 'databases' },
  { id: 'sqlite', name: 'SQLite', icon: 'sqlite', category: 'databases' },
  { id: 'supabase', name: 'Supabase', icon: 'supabase', category: 'databases' },
  { id: 'prisma', name: 'Prisma', icon: 'prisma', category: 'databases' },

  // Mobile (2)
  { id: 'androidstudio', name: 'Android Studio', icon: 'androidstudio', category: 'mobile' },
  { id: 'kotlin', name: 'Kotlin', icon: 'kotlin', category: 'mobile' },

  // Tools (7)
  { id: 'git', name: 'Git', icon: 'git', category: 'tools' },
  { id: 'github', name: 'GitHub', icon: 'github', category: 'tools' },
  { id: 'vscode', name: 'VSCode', icon: 'vscode', category: 'tools' },
  { id: 'visualstudio', name: 'Visual Studio', icon: 'visualstudio', category: 'tools' },
  { id: 'figma', name: 'Figma', icon: 'figma', category: 'tools' },
  { id: 'docker', name: 'Docker', icon: 'docker', category: 'tools' },
  { id: 'vercel', name: 'Vercel', icon: 'vercel', category: 'tools' },
];
