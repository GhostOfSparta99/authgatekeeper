import { createClient } from '@supabase/supabase-js';

// Your existing Supabase project — anon key is publishable
const SUPABASE_URL = 'https://hyqmdnzkxhkvzynzqwug.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imh5cW1kbnpreGhrdnp5bnpxd3VnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzAyODM0MjksImV4cCI6MjA4NTg1OTQyOX0.Oo-jJIivU0YHRbloTJlpl_cwQ9CkrMq6tV9YQUu8F5w';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
