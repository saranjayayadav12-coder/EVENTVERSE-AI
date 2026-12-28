import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const stylesDir = path.resolve(import.meta.dirname, '../src/styles');
const tokensCss = readFileSync(path.join(stylesDir, 'tokens.css'), 'utf8');
const globalCss = readFileSync(path.join(stylesDir, 'global.css'), 'utf8');

describe('Design System tokens and CSS accessibility foundations (DS-01)', () => {
  it('defines required semantic, stale/unknown, AI provenance, chart, z-index, and motion tokens', () => {
    const requiredTokens = [
      '--ev-neutral-50',
      '--ev-neutral-950',
      '--ev-surface-raised',
      '--ev-scrim',
      '--ev-neutral-bg',
      '--ev-info-bg',
      '--ev-success-bg',
      '--ev-warning-bg',
      '--ev-danger-bg',
      '--ev-stale-bg',
      '--ev-stale-fg',
      '--ev-stale-border',
      '--ev-ai-bg',
      '--ev-ai-fg',
      '--ev-ai-border',
      '--ev-chart-1',
      '--ev-chart-6',
      '--ev-font-semibold',
      '--ev-leading-tight',
      '--ev-z-sticky',
      '--ev-z-modal',
      '--ev-z-emergency',
      '--ev-duration-fast',
      '--ev-ease-standard',
      '--ev-target-touch',
      '--ev-shadow-lg',
    ];

    for (const token of requiredTokens) {
      expect(tokensCss, `missing token ${token}`).toContain(`${token}:`);
    }
  });

  it('defines dark-theme overrides for semantic, stale, AI, and chart tokens', () => {
    const darkBlock = tokensCss.split(":root[data-theme='dark']")[1] ?? '';
    expect(darkBlock).toContain('--ev-stale-bg:');
    expect(darkBlock).toContain('--ev-ai-bg:');
    expect(darkBlock).toContain('--ev-chart-1:');
    expect(darkBlock).toContain('--ev-shadow-lg:');
    expect(darkBlock).toContain('--ev-scrim:');
  });

  it('uses logical properties for skip link and sets scroll-padding-top for WCAG 2.2 2.4.11', () => {
    expect(globalCss).toContain('scroll-padding-top:');
    expect(globalCss).toContain('inset-inline-start: -9999px;');
    expect(globalCss).toContain('inset-inline-start: var(--ev-space-4);');
    expect(globalCss).not.toMatch(/\.ev-skip-link\s*\{[^}]*\bleft:/);
  });
});
