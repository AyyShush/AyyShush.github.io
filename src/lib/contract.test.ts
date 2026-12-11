import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { METRIC_DEFS, parseStatus, SERVICE_LABELS, STALE_AFTER_MS } from './status';

const contract = JSON.parse(readFileSync('contracts/public-status-v1.json', 'utf8'));
const fixture = JSON.parse(readFileSync('contracts/synthetic-status-v1.json', 'utf8'));

describe('shared publisher contract', () => {
  it('matches all public metric IDs and units', () => {
    expect(
      Object.fromEntries(Object.entries(METRIC_DEFS).map(([id, def]) => [id, def.unit])),
    ).toEqual(contract.metrics);
    expect(Object.keys(SERVICE_LABELS).sort()).toEqual([...contract.services].sort());
    expect(STALE_AFTER_MS).toBe(contract.staleAfterSeconds * 1000);
  });
  it('accepts the shared unknown-only synthetic fixture', () => {
    const snap = parseStatus(fixture, new Date(fixture.generatedAt));
    expect(snap?.metrics).toHaveLength(17);
    expect(snap?.metrics.every((metric) => metric.value === null)).toBe(true);
  });
});
