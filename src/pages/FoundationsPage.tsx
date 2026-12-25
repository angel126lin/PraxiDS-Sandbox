import { useState } from 'react';
import { Icon, Input, LucideIcon, color, c, elevation, iconNames, iconStroke, lucideIconNames, radius, spacing, t, textStyles, type ColorToken, type ElevationName, type TextStyleName } from '../ds';
import { useThemeMode } from '../ds/foundations/theme';

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section style={{ display: 'flex', flexDirection: 'column', gap: 16, marginBottom: 48 }}>
      <h2 style={{ ...t('Title/Section'), color: c('text/default'), margin: 0 }}>{title}</h2>
      {children}
    </section>
  );
}

export function FoundationsPage() {
  const { mode } = useThemeMode();
  const [iconQuery, setIconQuery] = useState('');
  const groups = Object.keys(color.light).reduce<Record<string, ColorToken[]>>((acc, k) => {
    const g = k.split('/')[0];
    (acc[g] ??= []).push(k as ColorToken);
    return acc;
  }, {});

  return (
    <div style={{ padding: 48, maxWidth: 1196 }}>
      <h1 style={{ ...t('Title/Page'), color: c('text/default'), margin: '0 0 8px' }}>Foundations</h1>
      <p style={{ ...t('Body/Default'), color: c('text/secondary'), margin: '0 0 40px' }}>
        Every value here is a token copied 1:1 from the Figma variables and styles. Change one in <code>src/ds/foundations/tokens.ts</code> and every component follows. Showing the <b>{mode}</b> mode.
      </p>

      <Section title="Color">
        {Object.entries(groups).map(([g, tokens]) => (
          <div key={g} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <span style={{ ...t('Small/Label strong'), color: c('text/secondary') }}>{g}</span>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
              {tokens.map((tk) => (
                <div key={tk} style={{ width: 96, display: 'flex', flexDirection: 'column', gap: 6 }} title={`${tk}: ${color[mode][tk]}`}>
                  <div style={{ height: 48, borderRadius: 6, backgroundColor: c(tk), boxShadow: `inset 0 0 0 1px ${c('line/default')}` }} />
                  <span style={{ ...t('Small/Caption'), color: c('text/secondary'), overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{tk.split('/')[1]}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </Section>

      <Section title="Typography">
        <div style={{ display: 'grid', gridTemplateColumns: '180px 1fr auto', gap: '12px 24px', alignItems: 'center' }}>
          {(Object.keys(textStyles) as TextStyleName[]).map((name) => {
            const s = textStyles[name];
            return (
              <div key={name} style={{ display: 'contents' }}>
                <span style={{ ...t('Small/Caption'), color: c('text/secondary') }}>{name}</span>
                <span style={{ ...t(name), color: c('text/default') }}>Revenue from contracts with customers</span>
                <span style={{ ...t('Small/Caption'), color: c('text/tertiary'), whiteSpace: 'nowrap' }}>
                  {s.fontFamily.includes('Plex') ? 'IBM Plex Mono' : 'Inter'} {s.fontWeight} {s.fontSize}/{s.lineHeight}
                </span>
              </div>
            );
          })}
        </div>
      </Section>

      <Section title="Effects">
        <div style={{ display: 'flex', gap: 32, flexWrap: 'wrap', padding: 16, backgroundColor: c('bg/app'), borderRadius: 8 }}>
          {(Object.keys(elevation) as ElevationName[]).map((e) => (
            <div key={e} style={{ width: 180, height: 100, borderRadius: 8, backgroundColor: c('bg/raised'), boxShadow: elevation[e], display: 'flex', alignItems: 'flex-end', padding: 12, ...t('Small/Caption'), color: c('text/secondary') }}>
              {e}
            </div>
          ))}
        </div>
      </Section>

      <Section title="Corner radius">
        <div style={{ display: 'flex', gap: 24 }}>
          {Object.entries(radius).map(([k, v]) => (
            <div key={k} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
              <div style={{ width: 56, height: 56, borderRadius: v, backgroundColor: c('accent/subtle'), boxShadow: `inset 0 0 0 1px ${c('line/strong')}` }} />
              <span style={{ ...t('Small/Caption'), color: c('text/secondary') }}>
                {k.split('/')[1]} · {v}
              </span>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Spacing">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {Object.entries(spacing).map(([k, v]) => (
            <div key={k} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <span style={{ ...t('Small/Caption'), color: c('text/secondary'), width: 120 }}>
                {k} · {v}
              </span>
              <span style={{ width: v, height: 12, borderRadius: 2, backgroundColor: c('control/default') }} />
            </div>
          ))}
        </div>
      </Section>

      <Section title="Icon stroke">
        <div style={{ display: 'flex', gap: 24 }}>
          {(['S', 'M', 'L'] as const).map((k) => (
            <div key={k} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
              <LucideIcon name="house" size={32} stroke={k} color="text/label" />
              <span style={{ ...t('Small/Caption'), color: c('text/secondary') }}>
                {k} · {iconStroke[`icon-stroke/${k}`]}
              </span>
            </div>
          ))}
        </div>
      </Section>

      <Section title={`Lucide icons (${lucideIconNames.length})`}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))', gap: 8 }}>
          {lucideIconNames.map((n) => (
            <div key={n} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, padding: '12px 4px', borderRadius: 6, boxShadow: `inset 0 0 0 1px ${c('line/soft')}` }}>
              <LucideIcon name={n} size={16} color="text/label" />
              <span style={{ ...t('Small/Tooltip'), color: c('text/secondary'), textAlign: 'center' }}>{n}</span>
            </div>
          ))}
        </div>
      </Section>

      <Section title={`Icons (${iconNames.length})`}>
        <Input placeholder="Filter icons" value={iconQuery} onChange={(e) => setIconQuery(e.target.value)} sx={{ width: 280 }} inputProps={{ 'aria-label': 'Filter icons' }} />
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))', gap: 8 }}>
          {iconNames
            .filter((n) => n.includes(iconQuery.trim().toLowerCase()))
            .map((n) => (
              <div key={n} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, padding: '12px 4px', borderRadius: 6, boxShadow: `inset 0 0 0 1px ${c('line/soft')}` }}>
                <Icon name={n} size={24} color={n === 'advisor' ? 'ai/default' : 'text/default'} />
                <span style={{ ...t('Small/Tooltip'), color: c('text/secondary'), textAlign: 'center', wordBreak: 'break-all' }}>{n}</span>
              </div>
            ))}
        </div>
      </Section>
    </div>
  );
}
