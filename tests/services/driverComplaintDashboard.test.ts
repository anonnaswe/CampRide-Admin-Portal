import { ComplaintService } from '@/services/ComplaintService';
import { DashboardService } from '@/services/DashboardService';
import { DriverService } from '@/services/DriverService';
import { createMockSupabaseClient } from '../mocks/supabaseMock';

describe('DriverService', () => {
  it('filters KYC and reviews a driver', async () => {
    const mock = createMockSupabaseClient([{ data: [{ id: 1, status: 'pending' }], error: null }, { error: null }]);
    const service = new DriverService(mock.client);
    expect(await service.getKycRequests('pending')).toHaveLength(1);
    expect(mock.builders[0].eq).toHaveBeenCalledWith('status', 'pending');
    await service.reviewKyc(1, 'approved');
    expect(mock.builders[1].update).toHaveBeenCalledWith({ status: 'approved' });
  });

  it('does not add status filter for all', async () => {
    const mock = createMockSupabaseClient([{ data: [], error: null }]);
    await new DriverService(mock.client).getKycRequests('all');
    expect(mock.builders[0].eq).not.toHaveBeenCalled();
  });
});

describe('ComplaintService', () => {
  it('loads, creates and resolves complaints with mocked DB calls', async () => {
    const complaint = { id: 1, user_id: 'u1', title: 'Late', description: 'Driver late', status: 'pending', created_at: 'x' };
    const mock = createMockSupabaseClient([{ data: [complaint], error: null }, { data: [{ id: 'u1' }], error: null }, { error: null }, { error: null }]);
    const service = new ComplaintService(mock.client);
    expect(await service.getAllComplaints()).toHaveLength(1);
    expect(await service.getEligibleProfiles()).toHaveLength(1);
    const { id, created_at, ...input } = complaint;
    await service.createComplaint(input as any);
    await service.updateStatus(1, 'resolved');
    expect(mock.builders[3].update).toHaveBeenCalledWith({ status: 'resolved' });
  });

  it('rejects a complaint without a user', async () => {
    const mock = createMockSupabaseClient();
    await expect(new ComplaintService(mock.client).createComplaint({ user_id: '', title: 'x', description: 'y', status: 'pending' })).rejects.toThrow('must belong to a user');
  });
});

describe('DashboardService', () => {
  it('aggregates passenger, driver, revenue and pending KYC stats', async () => {
    const mock = createMockSupabaseClient([
      { count: 12, data: null, error: null },
      { count: 4, data: null, error: null },
      { data: [{ fare: 100 }, { fare: 50 }], error: null },
      { count: 2, data: null, error: null },
    ]);
    await expect(new DashboardService(mock.client).getStats()).resolves.toEqual({ totalPassengers: 12, totalDrivers: 4, totalRevenue: 150, pendingKyc: 2 });
  });

  it('throws when any dashboard query fails', async () => {
    const mock = createMockSupabaseClient([
      { error: { message: 'stats failed' } }, { error: null }, { data: [], error: null }, { error: null },
    ]);
    await expect(new DashboardService(mock.client).getStats()).rejects.toThrow('stats failed');
  });
});
