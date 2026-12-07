import { createClient } from '@supabase/supabase-js';

const rawUrl = import.meta.env.VITE_SUPABASE_URL || 'https://aanqrxplzkbdfaiuatcy.supabase.co';
const cleanUrl = rawUrl.replace(/\/rest\/v1\/?$/, '').replace(/\/+$/, '');
const supabaseKey =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  'sb_publishable_w0ugcIS03t3DNNumHqu-Ow_IAwdW5wa';

export const supabase = createClient(cleanUrl, supabaseKey);
