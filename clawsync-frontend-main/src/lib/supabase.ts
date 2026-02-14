import { createClient } from '@supabase/supabase-js';

// Get Supabase credentials from environment variables
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;

console.log('Supabase Config:', {
    url: SUPABASE_URL,
    hasKey: !!SUPABASE_ANON_KEY,
    envKeys: Object.keys(import.meta.env)
});

if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    console.error('Missing Supabase environment variables!', {
        SUPABASE_URL,
        SUPABASE_ANON_KEY: SUPABASE_ANON_KEY ? '[PRESENT]' : '[MISSING]'
    });
}

export const supabase = createClient(
    SUPABASE_URL || 'https://placeholder.supabase.co',
    SUPABASE_ANON_KEY || 'placeholder-key'
);
