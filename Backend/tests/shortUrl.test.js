import test from 'node:test';
import assert from 'node:assert/strict';
import { isValidHttpUrl } from '../src/utils/helper.js';
import { assertValidSlug } from '../src/routes/shortUrl.route.js';
import { buildFullShortUrl, buildAnalytics } from '../src/services/shortUrl.service.js';

test('isValidHttpUrl accepts http/https and rejects unsafe protocols or invalid strings', () => {
    assert.equal(isValidHttpUrl('https://example.com/path?a=1'), true);
    assert.equal(isValidHttpUrl('http://localhost:3000'), true);
    assert.equal(isValidHttpUrl('javascript:alert(1)'), false);
    assert.equal(isValidHttpUrl('data:text/html,<script>'), false);
    assert.equal(isValidHttpUrl('not-a-url'), false);
    assert.equal(isValidHttpUrl(''), false);
});

test('assertValidSlug enforces format and reserved slugs', () => {
    assert.doesNotThrow(() => assertValidSlug('my-link_01'));
    assert.throws(() => assertValidSlug('ab'), { statusCode: 400 });
    assert.throws(() => assertValidSlug('bad/slug'), { statusCode: 400 });
    assert.throws(() => assertValidSlug('api'), { statusCode: 400 });
    assert.throws(() => assertValidSlug('Health'), { statusCode: 400 });
});

test('buildFullShortUrl normalizes trailing and leading slashes', () => {
    const prev = process.env.APP_URL;
    try {
        process.env.APP_URL = 'https://sho.rt/';
        assert.equal(buildFullShortUrl('/abc123'), 'https://sho.rt/abc123');
        process.env.APP_URL = 'https://sho.rt';
        assert.equal(buildFullShortUrl('abc123'), 'https://sho.rt/abc123');
    } finally {
        if (prev === undefined) delete process.env.APP_URL;
        else process.env.APP_URL = prev;
    }
});

test('buildAnalytics produces chronological 24h buckets without multi-day collisions', () => {
    const now = new Date(2026, 5, 10, 14, 30, 0, 0).getTime();
    const twoHoursAgo = new Date(2026, 5, 10, 12, 15, 0, 0).toISOString();
    const over24hAgoSameHour = new Date(2026, 5, 9, 12, 15, 0, 0).toISOString();

    const result = buildAnalytics(
        [
            {
                _id: '1',
                originalUrl: 'https://example.com',
                shortUrl: 'abc1234',
                clicks: 2,
                uniqueClicks: 2,
                createdAt: over24hAgoSameHour,
                clickEvents: [
                    { clickedAt: twoHoursAgo, country: 'US', city: 'NYC', region: 'NY', device: 'desktop', browser: 'Chrome', referrer: 'Direct' },
                    { clickedAt: over24hAgoSameHour, country: 'US', city: 'NYC', region: 'NY', device: 'mobile', browser: 'Safari', referrer: 'Direct' },
                ],
            },
        ],
        now
    );

    assert.equal(result.realtimeClicks.length, 24);
    assert.equal(result.realtimeClicks[23].label, '14:00');
    const bucket12 = result.realtimeClicks.find((b) => b.label === '12:00');
    assert.equal(bucket12.value, 1);
    assert.equal(result.totalClicks, 2);
    assert.equal(result.trafficByCountry[0].label, 'United States');
});
