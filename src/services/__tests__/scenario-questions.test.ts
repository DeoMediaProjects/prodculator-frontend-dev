import axios, { AxiosError } from 'axios';
import { expect, it, vi } from 'vitest';

it('renews the session and retries statutory questions after a 401', async () => {
  vi.resetModules();
  const calls: string[] = [];
  let refreshed = false;
  const client = axios.create({
    adapter: async (config) => {
      const path = config.url ?? '';
      calls.push(path);
      if (path === '/api/auth/refresh') refreshed = true;
      const response = {
        config,
        data: refreshed
          ? { mode: 'comparison', limit: 3, scenarios: [] }
          : { detail: 'Not authenticated' },
        headers: {},
        status: refreshed ? 200 : 401,
        statusText: refreshed ? 'OK' : 'Unauthorized',
      };
      if (!refreshed) {
        throw new AxiosError('Unauthorized', undefined, config, undefined, response);
      }
      return response;
    },
  });
  const create = vi.spyOn(axios, 'create').mockReturnValue(client);
  document.cookie = 'pc_csrf_token=test-session; path=/';

  try {
    const { getScenarioQuestions } = await import('@/services/api');
    await expect(getScenarioQuestions(['GB', 'IE'], 'comparison')).resolves.toEqual({
      mode: 'comparison',
      limit: 3,
      scenarios: [],
    });
    const questionsPath = '/api/scenarios/questions?territories=GB%2CIE&mode=comparison';
    expect(calls).toEqual([questionsPath, '/api/auth/refresh', questionsPath]);
  } finally {
    document.cookie = 'pc_csrf_token=; Max-Age=0; path=/';
    create.mockRestore();
  }
});
