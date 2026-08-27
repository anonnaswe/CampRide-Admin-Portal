import { jest } from '@jest/globals';

type QueryResult = { data?: any; error?: any; count?: number | null };

export function createQueryBuilder(result: QueryResult = { data: [], error: null }) {
  const builder: any = {};
  for (const method of ['select', 'eq', 'neq', 'in', 'order', 'insert', 'update']) {
    builder[method] = jest.fn(() => builder);
  }
  builder.single = jest.fn(() => Promise.resolve(result));
  builder.then = (resolve: any, reject: any) => Promise.resolve(result).then(resolve, reject);
  return builder;
}

export function createMockSupabaseClient(results: QueryResult[] = []) {
  const queue = [...results];
  const builders: any[] = [];
  const from = jest.fn(() => {
    const builder = createQueryBuilder(queue.shift() ?? { data: [], error: null });
    builders.push(builder);
    return builder;
  });
  return {
    client: {
      from,
      auth: {
        signInWithPassword: jest.fn(),
        signOut: jest.fn(),
        getUser: jest.fn(),
        updateUser: jest.fn(),
      },
      channel: jest.fn(),
      removeChannel: jest.fn(),
    } as any,
    from,
    builders,
  };
}
