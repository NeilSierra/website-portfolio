import { ImageResponse } from 'next/og';
import { getProjectBySlug, projects } from '@/data/projects';
import { profile } from '@/data/profile';

export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }));
}

export default async function ProjectOpenGraphImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);

  const title = project?.title ?? 'Project Case Study';
  const index = project?.index ?? '00';
  const category = project?.category ?? 'Case Study';
  const summary = project?.summary ?? profile.subheadline;
  const stack = project?.stack.slice(0, 4).join(' · ') ?? 'Next.js · TypeScript';

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          backgroundColor: '#0A0B0B',
          color: '#F3F4F6',
          padding: '64px',
          backgroundImage: 'radial-gradient(#262A36 1.2px, transparent 1.2px)',
          backgroundSize: '20px 20px',
          border: '1px solid #22252F',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ fontSize: 24, color: '#60A5FA', fontWeight: 700 }}>
            {`${index} // ${category.toUpperCase()}`}
          </span>
          <span style={{ fontSize: 22, color: '#767D8C' }}>{profile.name}</span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          <div style={{ fontSize: 60, fontWeight: 700, lineHeight: 1.08, letterSpacing: '-0.03em' }}>
            {title}
          </div>
          <div style={{ fontSize: 26, color: '#A1A7B5', lineHeight: 1.4 }}>{summary}</div>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            borderTop: '1px solid #22252F',
            paddingTop: '24px',
            fontSize: 22,
            color: '#767D8C',
          }}
        >
          <span>{stack}</span>
          <span>CASE STUDY</span>
        </div>
      </div>
    ),
    size
  );
}
