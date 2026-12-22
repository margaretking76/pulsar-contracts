import { describe, it, expect, beforeEach, afterAll } from 'vitest';
import { render } from '@testing-library/react';
import { createElement } from 'react';
import axe from 'axe-core';
import fs from 'node:fs';
import path from 'node:path';

import { CheckoutWidget } from '../../src/components/CheckoutWidget';
import { PaymentTable } from '../../src/components/PaymentTable';
import { AdminPanel } from '../../src/components/AdminPanel';

const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21aa'];
const REPORT_DIR = path.resolve(__dirname, '../../a11y-reports');

interface ViewCase {
  name: string;
  renderView: () => ReturnType<typeof render>;
}

const views: ViewCase[] = [
  {
    name: 'CheckoutWidget',
    renderView: () => render(createElement(CheckoutWidget)),
  },
  {
    name: 'PaymentTable',
    renderView: () => render(createElement(PaymentTable)),
  },
  {
    name: 'AdminPanel',
    renderView: () => render(createElement(AdminPanel)),
  },
];

interface ViewReport {
  view: string;
  violations: Array<{
    id: string;
    impact: string | null;
    description: string;
    help: string;
    helpUrl: string;
    tags: string[];
    nodes: Array<{ html: string; target: string[]; failureSummary?: string }>;
  }>;
  passes: number;
  incomplete: number;
}

const reports: ViewReport[] = [];

beforeEach(() => {
  document.body.innerHTML = '';
});

afterAll(() => {
  fs.mkdirSync(REPORT_DIR, { recursive: true });
  const reportPath = path.join(REPORT_DIR, 'accessibility-report.json');
  const summary = {
    generatedAt: new Date().toISOString(),
    standard: 'WCAG 2.1 AA',
    tags: WCAG_TAGS,
    totalViolations: reports.reduce((sum, r) => sum + r.violations.length, 0),
    views: reports,
  };
  fs.writeFileSync(reportPath, JSON.stringify(summary, null, 2), 'utf8');
});

describe('Accessibility (WCAG 2.1 AA)', () => {
  for (const view of views) {
    it(`${view.name} has no WCAG 2.1 AA violations`, async () => {
      const { container } = view.renderView();

      const results = await axe.run(container, {
        runOnly: {
          type: 'tag',
          values: WCAG_TAGS,
        },
      });

      reports.push({
        view: view.name,
        violations: results.violations.map((v) => ({
          id: v.id,
          impact: v.impact ?? null,
          description: v.description,
          help: v.help,
          helpUrl: v.helpUrl,
          tags: v.tags,
          nodes: v.nodes.map((n) => ({
            html: n.html,
            target: n.target.map(String),
            failureSummary: n.failureSummary,
          })),
        })),
        passes: results.passes.length,
        incomplete: results.incomplete.length,
      });

      if (results.violations.length > 0) {
        const details = results.violations
          .map(
            (v) =>
              `- [${v.impact ?? 'unknown'}] ${v.id}: ${v.help} (${v.helpUrl})\n` +
              v.nodes
                .map((n) => `    ${n.target.join(' ')} -> ${n.html}`)
                .join('\n'),
          )
          .join('\n');
        throw new Error(
          `${view.name} has ${results.violations.length} accessibility violation(s):\n${details}`,
        );
      }

      expect(results.violations).toHaveLength(0);
    });
  }
});