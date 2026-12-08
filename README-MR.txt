LIVE DOSTI - STAGE 2
====================
या टप्प्यात Email/Password Registration, Login, Forgot Password, Logout आणि basic profile आहे.
config.js भरेपर्यंत Supabase authentication काम करणार नाही.

1) Supabase Dashboard उघडा: https://supabase.com/dashboard
2) तुमचा Project निवडा > Project Settings > API (किंवा API Keys).
3) Project URL आणि Publishable key (sb_publishable_...) कॉपी करा. जुन्या प्रोजेक्टमध्ये anon public key वापरू शकता.
4) service_role किंवा secret key कधीही वापरू नका किंवा शेअर करू नका.
5) GitHub Live-Dosti repository मधील config.js उघडा > Edit (pencil) करा.
6) PASTE_SUPABASE_PROJECT_URL_HERE आणि PASTE_SUPABASE_PUBLISHABLE_OR_ANON_KEY_HERE या placeholder च्या जागी तुमची मूल्ये भरा. Double quotes ठेवा. Commit changes करा.
7) Supabase > SQL Editor > New query उघडा. या ZIP मधील supabase-schema.sql मधील पूर्ण मजकूर paste करा आणि Run दाबा.
8) Supabase > Authentication > URL Configuration मध्ये Site URL आणि Redirect URL म्हणून:
   https://vivekyen2707.github.io/Live-Dosti/
   जोडा.
9) Authentication > Providers मध्ये Email provider enabled असल्याची खात्री करा.
10) ZIP Extract करा. index.html, style.css, script.js, config.js या फाइल्स GitHub repository च्या root मध्ये upload करून जुन्या फाइल्स replace करा. Commit changes करा. supabase-schema.sql फाइल reference म्हणून ठेवू शकता.
11) काही मिनिटांनी https://vivekyen2707.github.io/Live-Dosti/ उघडा. Create Account करून test करा. Email confirmation सुरू असल्यास Inbox मधील verification link उघडा, नंतर Login करा.

महत्त्वाच्या मर्यादा आणि सुरक्षा:
- या Stage मध्ये Chat, Video, Token Wallet किंवा Payments नाहीत.
- Browser मध्ये फक्त publishable/anon public key वापरायची. service_role/secret key कधीही GitHub/browser मध्ये ठेवू नका.
- SQL मध्ये profiles table व Row Level Security तयार होते. RLS बंद करू नका.
- 18+ checkbox ही वापरकर्त्याची स्वतःची घोषणा आहे; प्रत्यक्ष वय पडताळणी नाही. सार्वजनिक launch पूर्वी age assurance, privacy आणि कायदेशीर बाबी तपासा.
- Email reset/verification साठी Supabase Auth email settings आवश्यक असू शकतात.
