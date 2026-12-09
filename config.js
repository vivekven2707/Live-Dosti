// ⚠️ महत्त्वाचे: खालील URL तुमच्या Supabase/Firebase प्रोजेक्टचा आहे.
// हे GitHub वर commit करू नका - .env वापरा किंवा server-side ठेवा.

const CONFIG = {
  SUPABASE_URL: "https://YOUR_PROJECT.supabase.co",
  SUPABASE_ANON_KEY: "YOUR_ANON_PUBLIC_KEY",
  MAX_FILE_SIZE: 2 * 1024 * 1024, // 2MB
  ALLOWED_IMAGE_TYPES: ["image/jpeg", "image/png", "image/webp"],
  MIN_AGE: 18
};

// Freeze करा जेणेकरून runtime वर बदल होऊ नये
Object.freeze(CONFIG);
window.APP_CONFIG = CONFIG;
