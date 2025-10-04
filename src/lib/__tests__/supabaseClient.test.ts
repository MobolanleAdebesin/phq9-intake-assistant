import { getSupabaseClient, __clearCache } from '../supabaseClient';

// Mock Supabase
jest.mock('@supabase/supabase-js', () => ({
  createClient: jest.fn(),
}));

describe('Supabase Client', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    __clearCache();
  });

  it('should create a client with correct configuration', () => {
    const { createClient } = require('@supabase/supabase-js');
    process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://test.supabase.co';
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = 'test-anon-key';

    const mockClient = { auth: 'mock' };
    createClient.mockReturnValue(mockClient);

    const client = getSupabaseClient();

    expect(createClient).toHaveBeenCalledWith(
      'https://test.supabase.co',
      'test-anon-key',
      {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
        },
      }
    );
    expect(client).toBe(mockClient);
  });

  it('should throw error when URL is missing', () => {
    delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = 'test-anon-key';

    expect(() => getSupabaseClient()).toThrow(
      'Missing Supabase env vars. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.'
    );
  });

  it('should throw error when anon key is missing', () => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://test.supabase.co';
    delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    expect(() => getSupabaseClient()).toThrow(
      'Missing Supabase env vars. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.'
    );
  });

  it('should cache the client instance', () => {
    // Reset the mock completely for this test
    const { createClient } = require('@supabase/supabase-js');
    createClient.mockClear();
    
    process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://test.supabase.co';
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = 'test-anon-key';

    const mockClient = { auth: 'mock' };
    createClient.mockReturnValue(mockClient);

    // Call getSupabaseClient multiple times
    const client1 = getSupabaseClient();
    const client2 = getSupabaseClient();
    const client3 = getSupabaseClient();

    // Should only create client once
    expect(createClient).toHaveBeenCalledTimes(1);
    expect(client1).toBe(mockClient);
    expect(client2).toBe(mockClient);
    expect(client3).toBe(mockClient);
    expect(client1).toBe(client2);
    expect(client2).toBe(client3);
  });
});
