// supabase-config.js
// Supabase connection configuration for Prime Cargo Flow

const SUPABASE_URL = 'https://cntxycpcxmjzeoeahbwu.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNudHh5Y3BjeG1qemVvZWFoYnd1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzYxOTIxMTAsImV4cCI6MjA5MTc2ODExMH0.prJ_D82YDMIff0iVv7pEqoEiAp6nssJqykBUIlnhVIo';

// Initialize the Supabase client
const _supabase = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

console.log('✅ Supabase connected: ' + SUPABASE_URL);
