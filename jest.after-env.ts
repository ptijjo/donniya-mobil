import { server } from '@/test/msw/server';

beforeAll(() => {
  server.listen({ onUnhandledRequest: 'error' });
});

afterEach(() => {
  server.resetHandlers();
  const store = require('expo-secure-store') as { __mem: Map<string, string> };
  store.__mem.clear();
  const router = require('expo-router') as {
    __router: { push: jest.Mock; replace: jest.Mock; back: jest.Mock };
  };
  router.__router.push.mockClear();
  router.__router.replace.mockClear();
  router.__router.back.mockClear();
  (global as { __routeParams?: Record<string, string> }).__routeParams = {};
});

afterAll(() => {
  server.close();
});
