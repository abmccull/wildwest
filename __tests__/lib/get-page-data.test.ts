jest.mock('@supabase/supabase-js', () => ({
  createClient: jest.fn(),
}));

import { createClient } from '@supabase/supabase-js';
import { getPageBySlug, getPagesByCity, getRelatedPages } from '@/lib/get-page-data';

const createClientMock = createClient as jest.MockedFunction<typeof createClient>;

describe('get-page-data', () => {
  const originalEnv = { ...process.env };

  beforeEach(() => {
    createClientMock.mockReset();
    delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    delete process.env.SUPABASE_SECRET_KEY;
    delete process.env.SUPABASE_SERVICE_ROLE_KEY;
    delete process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
    delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  });

  afterEach(() => {
    process.env = { ...originalEnv };
  });

  it('returns null for a slug lookup when Supabase is not configured', async () => {
    await expect(
      getPageBySlug('salt-lake-city-ut', 'hardwood-floor-installation')
    ).resolves.toBeNull();
    expect(createClientMock).not.toHaveBeenCalled();
  });

  it('returns an empty list for city pages when Supabase is not configured', async () => {
    await expect(getPagesByCity('salt-lake-city-ut')).resolves.toEqual([]);
    expect(createClientMock).not.toHaveBeenCalled();
  });

  it('returns an empty list for related pages when Supabase is not configured', async () => {
    await expect(getRelatedPages('Salt Lake City', 'flooring')).resolves.toEqual([]);
    expect(createClientMock).not.toHaveBeenCalled();
  });
});
