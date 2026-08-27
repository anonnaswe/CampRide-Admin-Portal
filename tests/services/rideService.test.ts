import { RideService } from '@/services/RideService';
import { createMockSupabaseClient } from '../mocks/supabaseMock';

const ride = { id: 1, passenger_id: 'p1', driver_id: 'd1', pickup_location: 'A', drop_location: 'B', status: 'requested', fare: 120, created_at: '2026-08-27T00:00:00Z' } as const;

describe('RideService with mocked Supabase', () => {
  it('loads rides and profiles without hitting a real database', async () => {
    const mock = createMockSupabaseClient([{ data: [ride], error: null }, { data: [{ id: 'p1', name: 'P', email: 'p@x.com', role: 'passenger' }], error: null }]);
    const service = new RideService(mock.client);
    expect(await service.getAllRides()).toHaveLength(1);
    expect(await service.getRideProfiles()).toHaveLength(1);
    expect(mock.from).toHaveBeenCalledTimes(2);
  });

  test.each([
    [{ ...ride, id: undefined, created_at: undefined, passenger_id: '' }, 'Passenger and driver are required.'],
    [{ ...ride, id: undefined, created_at: undefined, fare: -1 }, 'Fare cannot be negative.'],
  ])('validates createRide edge cases', async (badRide: any, message) => {
    const mock = createMockSupabaseClient();
    const service = new RideService(mock.client);
    const { id, created_at, ...input } = badRide;
    await expect(service.createRide(input)).rejects.toThrow(message);
    expect(mock.from).not.toHaveBeenCalled();
  });

  it('creates a ride and updates status', async () => {
    const mock = createMockSupabaseClient([{ error: null }, { error: null }]);
    const service = new RideService(mock.client);
    const { id, created_at, ...input } = ride;
    await service.createRide(input);
    await service.updateStatus(1, 'completed');
    expect(mock.builders[0].insert).toHaveBeenCalledWith(input);
    expect(mock.builders[1].update).toHaveBeenCalledWith({ status: 'completed' });
  });

  it('surfaces Supabase errors', async () => {
    const mock = createMockSupabaseClient([{ data: null, error: { message: 'db down' } }]);
    await expect(new RideService(mock.client).getAllRides()).rejects.toThrow('db down');
  });
});
