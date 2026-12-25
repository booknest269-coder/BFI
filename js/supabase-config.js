// ============================================================================
// BookNest — Supabase Configuration
// ============================================================================
// Get these values from your Supabase project:
//   Settings → API → Project URL and Project API keys → anon public key
// Replace the placeholder values below with your actual keys.
// ============================================================================

window.SUPABASE_CONFIG = {
  supabaseUrl: 'https://utueboiafwwfrogirbhj.supabase.co',
  supabaseAnonKey: 'sb_publishable_LNz-PQqdksWzdVjEskP2pw_xxLpm8-2'
};

// Do not edit below this line unless you know what you're doing.
if (
  window.SUPABASE_CONFIG.supabaseUrl.includes('YOUR_PROJECT_REF') ||
  window.SUPABASE_CONFIG.supabaseAnonKey.includes('YOUR_ANON_PUBLIC_KEY')
) {
  console.warn(
    '⚠️ Supabase not configured. Edit js/supabase-config.js with your project URL and anon key. ' +
    'Falling back to mock data.'
  );
}
