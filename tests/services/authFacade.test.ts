import { AuthService } from '@/services/AuthService';
import { CampRideAdminFacade } from '@/services/CampRideAdminFacade';
import { createMockSupabaseClient } from '../mocks/supabaseMock';

describe('AuthService', () => {
  it('signs in an active admin', async () => {
    const mock = createMockSupabaseClient([{ data: { role: 'admin', status: 'active' }, error: null }]);
    mock.client.auth.signInWithPassword.mockResolvedValue({ data: { user: { id: 'a1' } }, error: null });
    await expect(new AuthService(mock.client).signInAdmin('a@x.com', 'secret')).resolves.toBeUndefined();
  });

  it('signs out an unauthorized user', async () => {
    const mock = createMockSupabaseClient([{ data: { role: 'passenger', status: 'active' }, error: null }]);
    mock.client.auth.signInWithPassword.mockResolvedValue({ data: { user: { id: 'u1' } }, error: null });
    mock.client.auth.signOut.mockResolvedValue({ error: null });
    await expect(new AuthService(mock.client).signInAdmin('u@x.com', 'secret')).rejects.toThrow('Unauthorized');
    expect(mock.client.auth.signOut).toHaveBeenCalled();
  });

  it('reads and updates current admin profile/password', async () => {
    const mock = createMockSupabaseClient([{ data: { name: 'Admin' }, error: null }, { error: null }]);
    mock.client.auth.getUser.mockResolvedValue({ data: { user: { id: 'a1', email: 'a@x.com' } }, error: null });
    mock.client.auth.updateUser.mockResolvedValue({ error: null });
    const service = new AuthService(mock.client);
    expect(await service.getCurrentAdminProfile()).toEqual({ id: 'a1', name: 'Admin', email: 'a@x.com' });
    await service.updateProfileName('New Admin');
    await service.updatePassword('123456');
    expect(mock.client.auth.updateUser).toHaveBeenCalledWith({ password: '123456' });
  });

  it('validates short passwords', async () => {
    const mock = createMockSupabaseClient();
    await expect(new AuthService(mock.client).updatePassword('123')).rejects.toThrow('at least 6');
  });
});

describe('CampRideAdminFacade', () => {
  it('delegates to its services', async () => {
    const auth: any = { signInAdmin: jest.fn(), signOut: jest.fn(), getCurrentAdminProfile: jest.fn(), updateProfileName: jest.fn(), updatePassword: jest.fn() };
    const rides: any = { getAllRides: jest.fn().mockResolvedValue([1]), getRideProfiles: jest.fn().mockResolvedValue([2]), createRide: jest.fn(), updateStatus: jest.fn() };
    const drivers: any = { getKycRequests: jest.fn(), reviewKyc: jest.fn() };
    const complaints: any = { getAllComplaints: jest.fn().mockResolvedValue([3]), getEligibleProfiles: jest.fn().mockResolvedValue([4]), createComplaint: jest.fn(), updateStatus: jest.fn() };
    const dashboard: any = { getStats: jest.fn() };
    const facade = new CampRideAdminFacade(auth, rides, drivers, complaints, dashboard);
    expect(await facade.getRidesAndProfiles()).toEqual([[1], [2]]);
    expect(await facade.getComplaintsAndProfiles()).toEqual([[3], [4]]);
    facade.getDriverKyc('pending');
    expect(drivers.getKycRequests).toHaveBeenCalledWith('pending');
  });
});
