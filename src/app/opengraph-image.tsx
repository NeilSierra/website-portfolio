import { ImageResponse } from 'next/og';
import { profile } from '@/data/profile';

export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpenGraphImage() {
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
          backgroundImage:
            'radial-gradient(#262A36 1.2px, transparent 1.2px)',
          backgroundSize: '20px 20px',
          border: '1px solid #22252F',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div
              style={{
                width: '12px',
                height: '12px',
                borderRadius: '9999px',
                backgroundColor: '#22C55E',
              }}
            />
            <span style={{ fontSize: 22, color: '#A1A7B5', letterSpacing: '0.06em' }}>
              {profile.availability.label.toUpperCase()}
            </span>
          </div>
          <span style={{ fontSize: 22, color: '#60A5FA', fontWeight: 700 }}>
            01 // PORTFOLIO
          </span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div style={{ width: '72px', height: '6px', backgroundColor: '#60A5FA' }} />
          <div style={{ fontSize: 68, fontWeight: 700, lineHeight: 1.05, letterSpacing: '-0.03em' }}>
            {profile.name}
          </div>
          <div style={{ fontSize: 32, color: '#A1A7B5', lineHeight: 1.3 }}>
            {`${profile.role} · ${profile.degree} · ${profile.university}`}
          </div>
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
          <span>{profile.email}</span>
          <span>{`${profile.location} · ${profile.timezone}`}</span>
        </div>
      </div>
    ),
    size
  );
}
