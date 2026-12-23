import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://kszqunvbxbnenxoowufj.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImtzenF1bnZieGJuZW54b293dWZqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc4OTMxMDgsImV4cCI6MjExMzQ2OTEwOH0.7mJG7ynBbNjNW-zTA_jZrmLA3qFv4FyDT7chIvLKwRk';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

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
