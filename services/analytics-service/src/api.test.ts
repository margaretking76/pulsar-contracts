// SPDX-License-Identifier: MIT
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import request from 'supertest';
import { createApp } from './api';
import { AnalyticsCache } from './cache';

describe('analytics API authentication', () => {
  const validKey = 'test-analytics-key';
  let app: ReturnType<typeof createApp>;

  beforeEach(() => {
    process.env.ANALYTICS_API_KEYS = validKey;
    app = createApp();
  });

  afterEach(() => {
    delete process.env.ANALYTICS_API_KEYS;
  });

  it('returns 401 when no Authorization header is provided', async () => {
    const res = await request(app).get('/analytics/revenue');
    expect(res.status).toBe(401);
  });

  it('returns 401 when the Authorization header is not a Bearer token', async () => {
    const res = await request(app)
      .get('/analytics/revenue')
      .set('Authorization', 'Basic abc123');
    expect(res.status).toBe(401);
  });

  it('returns 403 when the API key is invalid', async () => {
    const res = await request(app)
      .get('/analytics/revenue')
      .set('Authorization', 'Bearer wrong-key');
    expect(res.status).toBe(403);
  });

  it('allows access with a valid API key', async () => {
    const res = await request(app)
      .get('/analytics/revenue')
      .set('Authorization', `Bearer ${validKey}`);
    expect(res.status).toBe(200);
  });

  it('protects every analytics route', async () => {
    const routes = ['/analytics/revenue', '/analytics/top-merchants', '/analytics/customer-segments'];
    for (const route of routes) {
      const unauth = await request(app).get(route);
      expect(unauth.status).toBe(401);

      const auth = await request(app)
        .get(route)
        .set('Authorization', `Bearer ${validKey}`);
      expect(auth.status).toBe(200);
    }
  });

  it('returns an empty-state meta payload for trends when no data exists', async () => {
    const start = '2024-01-01';
    const end = '2024-01-31';
    const res = await request(app)
      .get(`/analytics/trends?start=${start}&end=${end}`)
      .set('Authorization', `Bearer ${validKey}`);

    expect(res.status).toBe(200);
    expect(res.body.trends).toEqual([]);
    expect(res.body.meta).toEqual({ start, end, record_count: 0 });
    expect(res.body.empty).toBe(true);
  });
});

describe('analytics API summary response schema', () => {
  const validKey = 'test-analytics-key';
  let app: ReturnType<typeof createApp>;

  beforeEach(() => {
    process.env.ANALYTICS_API_KEYS = validKey;
    app = createApp();
  });

  afterEach(() => {
    delete process.env.ANALYTICS_API_KEYS;
  });

  // Snapshot test for GET /analytics/summary.
  // The snapshot covers payment_count, total_payment_volume, refund_count,
  // refund_rate, top_merchants_by_volume and any other fields returned by the
  // endpoint. If the response schema changes intentionally, update the
  // snapshot manually (e.g. `vitest -u`) and review the diff carefully.
  it('matches the summary response snapshot', async () => {
    const res = await request(app)
      .get('/analytics/summary')
      .set('Authorization', `Bearer ${validKey}`);

    expect(res.status).toBe(200);
    expect(res.body).toMatchSnapshot();
  });
});

describe('analytics cache metrics', () => {
  const validKey = 'test-analytics-key';
  let app: ReturnType<typeof createApp>;

  beforeEach(() => {
    process.env.ANALYTICS_API_KEYS = validKey;
    app = createApp();
  });

  afterEach(() => {
    delete process.env.ANALYTICS_API_KEYS;
  });

  it('counts hits and misses in AnalyticsCache', async () => {
    const cache = new AnalyticsCache<number>(60_000);
    expect(cache.hitCount).toBe(0);
    expect(cache.missCount).toBe(0);

    // First get is a miss
    expect(cache.get('a')).toBeUndefined();
    expect(cache.missCount).toBe(1);
    expect(cache.hitCount).toBe(0);

    // getOrCompute on a missing key computes and counts a miss
    const computed = await cache.getOrCompute('a', async () => 42);
    expect(computed).toBe(42);
    expect(cache.missCount).toBe(2);
    expect(cache.hitCount).toBe(0);

    // Subsequent get is a hit
    expect(cache.get('a')).toBe(42);
    expect(cache.hitCount).toBe(1);
    expect(cache.missCount).toBe(2);

    // getOrCompute on a cached key is a hit and does not recompute
    let calls = 0;
    const cached = await cache.getOrCompute('a', async () => {
      calls += 1;
      return 99;
    });
    expect(cached).toBe(42);
    expect(calls).toBe(0);
    expect(cache.hitCount).toBe(2);
    expect(cache.missCount).toBe(2);
  });

  it('exposes cache hit/miss counters on /health', async () => {
    const res = await request(app)
      .get('/health')
      .set('Authorization', `Bearer ${validKey}`);
    expect(res.status).toBe(200);
    expect(res.body.cache).toBeDefined();
    expect(typeof res.body.cache.hitCount).toBe('number');
    expect(typeof res.body.cache.missCount).toBe('number');
  });
});
