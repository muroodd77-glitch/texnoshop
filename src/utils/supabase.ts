import { createClient } from '@supabase/supabase-js';

const rawUrl = import.meta.env.VITE_SUPABASE_URL || 'https://xpdmrfiofirtpzbpwmrd.supabase.co';
const cleanUrl = rawUrl.replace(/\/rest\/v1\/?$/, '').replace(/\/+$/, '');
const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || 'sb_publishable_KmFWilh5jkKfK7kKmXIegw_pgsdyS8z';

export const supabase = createClient(cleanUrl, supabaseKey);
