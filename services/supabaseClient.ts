import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://gzkaybxywjkhgvdxbybi.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imd6a2F5Ynh5d2praGd2ZHhieWJpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQ5MTc5MzAsImV4cCI6MjA4MDQ5MzkzMH0.1UeL2zcMoqFW85Vw630xR5GJHZh5mNgIbmGkdW_qCp4';

export const supabase = createClient(supabaseUrl, supabaseKey);