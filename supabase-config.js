// supabase-config.js
// Supabase connection configuration for Prime Cargo Flow

const SUPABASE_URL = 'https://tfggijvctlpfxrqsxsje.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRmZ2dpanZjdGxwZnhycXN4c2plIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzc3Mjg2MzEsImV4cCI6MjA5MzMwNDYzMX0.tpfs0a_EwD_UQUGGLQD5JIzXdVZGe6886LGkM_PspG0';

// Initialize the Supabase client
const _supabase = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

console.log('✅ Supabase connected: ' + SUPABASE_URL);
