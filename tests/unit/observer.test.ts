import { DashboardRealtimeObserver } from '@/lib/patterns/observer/DashboardRealtimeObserver';

it('Observer notifies subscribers on Supabase realtime changes and can unsubscribe', () => {
  const callbacks: Array<() => void> = [];
  const channel: any = {
    on: jest.fn((_event, _filter, callback) => { callbacks.push(callback); return channel; }),
    subscribe: jest.fn(() => channel),
  };
  const client: any = { channel: jest.fn(() => channel), removeChannel: jest.fn() };
  const observer = new DashboardRealtimeObserver(client);
  const listener = jest.fn();
  const unsubscribe = observer.subscribe(listener);

  observer.start();
  observer.start(); // idempotent branch
  callbacks[0]();
  expect(listener).toHaveBeenCalledTimes(1);

  unsubscribe();
  callbacks[1]();
  expect(listener).toHaveBeenCalledTimes(1);
  observer.stop();
  observer.stop(); // safe when already stopped
  expect(client.removeChannel).toHaveBeenCalledWith(channel);
});
