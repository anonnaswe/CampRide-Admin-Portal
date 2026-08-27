import { POST as farePost } from '@/app/api/fare/route';
import { POST as reportPost } from '@/app/api/reports/route';

describe('API route handlers', () => {
  it('calculates fare through Strategy', async () => {
    const response = await farePost(new Request('http://localhost/api/fare', { method: 'POST', body: JSON.stringify({ type: 'standard', distanceKm: 5 }) }));
    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({ fare: 160 });
  });

  it('returns 400 for invalid fare', async () => {
    const response = await farePost(new Request('http://localhost/api/fare', { method: 'POST', body: JSON.stringify({ type: 'standard', distanceKm: -1 }) }));
    expect(response.status).toBe(400);
  });

  it('generates a report through the Factory', async () => {
    const response = await reportPost(new Request('http://localhost/api/reports', { method: 'POST', body: JSON.stringify({ type: 'revenue', rides: [{ id: 1, fare: 80, status: 'completed', created_at: '2026-08-27T00:00:00Z' }] }) }));
    expect(response.status).toBe(200);
    const body = await response.json();
    expect(body.summary.totalRevenue).toBe(80);
  });

  it('returns 400 for unsupported report type', async () => {
    const response = await reportPost(new Request('http://localhost/api/reports', { method: 'POST', body: JSON.stringify({ type: 'x', rides: [] }) }));
    expect(response.status).toBe(400);
  });
});
