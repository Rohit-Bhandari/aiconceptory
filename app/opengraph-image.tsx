import { ImageResponse } from 'next/og';

export const dynamic = 'force-static';
export const alt = 'AIConceptory: From zero to AI engineer.';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          background: '#F7F4EE',
          color: '#24211C',
          padding: 80,
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', fontSize: 40, fontWeight: 700 }}>
          <svg width="56" height="56" viewBox="0 0 24 24" style={{ marginRight: 16 }}>
            <path d="M2 5c3 0 5 14 10 14s7-14 10-14" fill="none" stroke="#C93F14" strokeWidth="2" />
            <circle cx="12" cy="19" r="2.5" fill="#C93F14" />
          </svg>
          AIConceptory
        </div>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ fontSize: 108, fontWeight: 700, lineHeight: 1.0, letterSpacing: -3 }}>
            From zero to AI engineer.
          </div>
          <div style={{ width: 120, height: 8, background: '#C93F14', marginTop: 40 }} />
        </div>
        <div style={{ fontSize: 30, color: '#756E62' }}>
          A structured journey to understand, build and master artificial intelligence.
        </div>
      </div>
    ),
    size,
  );
}
