import { createClient } from '@supabase/supabase-js';

const getSupabaseCredentials = () => {
  const savedUrl = localStorage.getItem('inhapi_supabase_url');
  const savedKey = localStorage.getItem('inhapi_supabase_key');
  
  const url = savedUrl || 'https://kszqunvbxbnenxoowufj.supabase.co';
  const key = savedKey || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImtzenF1bnZieGJuZW54b293dWZqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc4OTMxMDgsImV4cCI6MjExMzQ2OTEwOH0.7mJG7ynBbNjNW-zTA_jZrmLA3qFv4FyDT7chIvLKwRk';
  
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
