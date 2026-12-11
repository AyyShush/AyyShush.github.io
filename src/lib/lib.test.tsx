import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Markdown, parseBlocks } from './markdown';
import { isStale, parseStatus } from './status';
import { safeHref } from './url';

const md = (s: string) => renderToStaticMarkup(<Markdown source={s} />);

describe('safeHref', () => {
  it('allows https, mailto and site paths', () => {
    expect(safeHref('https://x.dev/a')).toBe('https://x.dev/a');
    expect(safeHref('/projects/')).toBe('/projects/');
  });
  it('blocks script and protocol-relative URLs', () => {
    expect(safeHref('javascript:alert(1)')).toBeNull();
    expect(safeHref('//evil.example')).toBeNull();
    expect(safeHref('data:text/html,hi')).toBeNull();
  });
});

describe('markdown', () => {
  it('renders the supported subset', () => {
    const html = md(
      '## Title\n\nSome **bold** and `code` [link](https://a.dev).\n\n- one\n- two\n\n```\nx < y\n```',
    );
    expect(html).toContain('<h2>Title</h2>');
    expect(html).toContain('<strong>bold</strong>');
    expect(html).toContain('<code>code</code>');
    expect(html).toContain(
      '<a href="https://a.dev/" target="_blank" rel="noopener noreferrer">link<span class="visually-hidden"> (opens in a new tab)</span></a>',
    );
    expect(html).toContain('<ul><li>one</li><li>two</li></ul>');
    expect(html).toContain('x &lt; y');
  });

  it('never renders raw HTML or unsafe links', () => {
    const html = md('<script>alert(1)</script> [x](javascript:alert(1))');
    expect(html).not.toContain('<script>');
    expect(html).toContain('&lt;script&gt;');
    expect(html).not.toContain('javascript:');
  });

  it('maps a top-level # heading to h2', () => {
    expect(parseBlocks('# Top')[0]).toEqual({ kind: 'h', level: 2, text: 'Top' });
  });
});

describe('parseStatus', () => {
  const now = new Date('2026-12-06T12:00:00Z');
  const valid = {
    schemaVersion: 1,
    generatedAt: '2026-12-06T11:58:00Z',
    services: [
      { id: 'society', state: 'operational', availability: null },
      { id: 'vicewave', state: 'unknown', availability: null },
    ],
    summary: { monitoredServices: 2 },
  };

  it('accepts a valid payload and maps labels locally', () => {
    const snap = parseStatus(valid, now);
    expect(snap?.services.map((s) => s.label)).toEqual(['Society bots', 'ViceWave radio']);
    expect(snap && isStale(snap, now)).toBe(false);
  });

  it('drops unknown services and unknown fields', () => {
    const snap = parseStatus(
      {
        ...valid,
        services: [...valid.services, { id: 'secret-host', state: 'operational', ip: '10.0.0.1' }],
      },
      now,
    );
    expect(snap?.services).toHaveLength(2);
    expect(JSON.stringify(snap)).not.toContain('10.0.0.1');
  });

  it('rejects malformed payloads', () => {
    expect(parseStatus(null, now)).toBeNull();
    expect(parseStatus({ ...valid, schemaVersion: 2 }, now)).toBeNull();
    expect(parseStatus({ ...valid, generatedAt: 'yesterday' }, now)).toBeNull();
    expect(parseStatus({ ...valid, services: [{ id: 'society', state: 'fine' }] }, now)).toBeNull();
    expect(
      parseStatus(
        {
          ...valid,
          services: [
            {
              id: 'society',
              state: 'operational',
              availability: { percent: 120, windowSeconds: 60, coverageSeconds: 60 },
            },
          ],
        },
        now,
      ),
    ).toBeNull();
  });

  it('rejects timestamps from the future', () => {
    expect(parseStatus({ ...valid, generatedAt: '2026-12-06T13:00:00Z' }, now)).toBeNull();
  });

  it('marks old snapshots stale', () => {
    const snap = parseStatus({ ...valid, generatedAt: '2026-12-06T11:00:00Z' }, now);
    expect(snap && isStale(snap, now)).toBe(true);
  });

  it('reports availability as unknown when coverage is too low', () => {
    const snap = parseStatus(
      {
        ...valid,
        services: [
          {
            id: 'society',
            state: 'operational',
            availability: { percent: 100, windowSeconds: 86400, coverageSeconds: 3600 },
          },
        ],
      },
      now,
    );
    expect(snap?.services[0].availability).toBeNull();
  });

  describe('aggregate metrics', () => {
    const m = (o: object) => ({
      id: 'infra.cpu_avg',
      unit: 'percent',
      value: 23.5,
      windowSeconds: 3600,
      coverageSeconds: 3600,
      ...o,
    });
    const parse = (metrics: unknown) => parseStatus({ ...valid, metrics }, now);

    it('treats a feed without metrics as having none', () => {
      expect(parseStatus(valid, now)?.metrics).toEqual([]);
    });

    it('keeps approved aggregates with their local label', () => {
      expect(parse([m({})])?.metrics).toEqual([
        {
          id: 'infra.cpu_avg',
          label: 'Average CPU use',
          unit: 'percent',
          group: 'infrastructure',
          period: 'now',
          value: 23.5,
          windowSeconds: 3600,
        },
      ]);
    });

    it('drops unapproved ids and duplicates, including per-host series', () => {
      const snap = parse([m({}), m({ value: 99 }), m({ id: 'node.cpu', host: 'secret' })]);
      expect(snap?.metrics.map((x) => x.value)).toEqual([23.5]);
    });

    it('shows low coverage and nulls as unknown, never as zero', () => {
      expect(parse([m({ coverageSeconds: 600 })])?.metrics[0].value).toBeNull();
      expect(parse([m({ value: null })])?.metrics[0].value).toBeNull();
    });

    it('rejects the feed on malformed aggregates', () => {
      for (const bad of [
        m({ value: 101 }),
        m({ value: -1 }),
        m({ value: Number.NaN }),
        m({ unit: 'count' }),
        m({ coverageSeconds: 7200 }),
        m({ id: 'apps.bots_ready', unit: 'count', value: 2.5 }),
        m({ id: 'apps.gateway_latency', unit: 'ms', value: 700_000 }),
      ])
        expect(parse([bad])).toBeNull();
      expect(parse('lots')).toBeNull();
      expect(parse(Array.from({ length: 41 }, () => m({})))).toBeNull();
    });
  });
});

describe('safeHref backslash', () => {
  it('rejects /\\ which browsers treat as protocol-relative', () => {
    expect(safeHref('/\\evil.example/x')).toBeNull();
  });
});

describe('telemetry security boundaries', () => {
  it('rejects inherited identifiers and nonfinite coverage', () => {
    const now = new Date('2026-12-06T12:00:00Z');
    const base = { schemaVersion: 1, generatedAt: now.toISOString(), services: [] };
    expect(
      parseStatus({ ...base, services: [{ id: 'constructor', state: 'operational' }] }, now)
        ?.services,
    ).toEqual([]);
    expect(parseStatus({ ...base, metrics: [{ id: '__proto__' }] }, now)?.metrics).toEqual([]);
    expect(
      parseStatus(
        {
          ...base,
          metrics: [
            {
              id: 'infra.cpu_avg',
              unit: 'percent',
              value: 1,
              windowSeconds: 60,
              coverageSeconds: Number.NaN,
            },
          ],
        },
        now,
      ),
    ).toBeNull();
  });
  it('bounds streamed feed bodies', async () => {
    const { readStatusBody } = await import('./useStatus');
    expect(await readStatusBody(new Response('{"schemaVersion":1}'))).toEqual({ schemaVersion: 1 });
    await expect(readStatusBody(new Response('x'.repeat(32769)))).rejects.toThrow();
  });
});
