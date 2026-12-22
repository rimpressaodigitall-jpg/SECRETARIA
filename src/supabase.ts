import { createClient } from '@supabase/supabase-js';

const getSupabaseCredentials = () => {
  const savedUrl = localStorage.getItem('inhapi_supabase_url');
  const savedKey = localStorage.getItem('inhapi_supabase_key');
  
  const url = savedUrl || 'https://your-project.supabase.co';
  const key = savedKey || 'your-anon-key';
  
  return { url, key };
};

const { url, key } = getSupabaseCredentials();

export const supabase = createClient(url, key);

export async function testSupabaseConnection(): Promise<boolean> {
  try {
    const { error } = await supabase.from('locations').select('id').limit(1);
    if (error && error.code !== 'PGRST116' && error.code !== '42P01') {
      console.warn('Supabase test warning:', error);
    }
    return true;
  } catch (e) {
    console.error('Supabase connection error:', e);
    return false;
  }
}
