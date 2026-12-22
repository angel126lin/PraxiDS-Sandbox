import type { ReactNode } from 'react';
import { c, t } from '../ds';

/** One gallery entry: the Figma component name, its note, and live examples. */
export function Spec({ name, description, children, column }: { name: string; description?: string; children: ReactNode; column?: boolean }) {
  return (
    <section id={name.replace(/\W+/g, '-').toLowerCase()} style={{ display: 'flex', flexDirection: 'column', gap: 12, padding: '24px 0', borderBottom: `1px solid ${c('line/soft')}` }}>
      <div>
        <h3 style={{ ...t('Title/Card'), color: c('text/default'), margin: 0 }}>{name}</h3>
        {description ? <p style={{ ...t('Small/Label'), color: c('text/tertiary'), margin: '2px 0 0', maxWidth: 720 }}>{description}</p> : null}
      </div>
      <div style={{ display: 'flex', flexDirection: column ? 'column' : 'row', flexWrap: 'wrap', gap: 16, alignItems: column ? 'stretch' : 'center' }}>{children}</div>
    </section>
  );
}
