
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const url = window.LIVE_DOSTI_SUPABASE_URL;
const key = window.LIVE_DOSTI_SUPABASE_ANON_KEY;

const msg = document.getElementById("message");
const signup = document.getElementById("signupForm");
const login = document.getElementById("loginForm");
const auth = document.getElementById("authPanel");
const profile = document.getElementById("profilePanel");

const profileForm = document.getElementById("profileForm");
const photoInput = document.getElementById("profilePhoto");
const avatarPreview = document.getElementById("avatarPreview");

document.getElementById("year").textContent =
  new Date().getFullYear();

function say(t, c = "success") {
  msg.textContent = t;
  msg.className = c;
}

function tab(s) {
  signup.classList.toggle("hidden", !s);
  login.classList.toggle("hidden", s);

  document.getElementById("signupTab")
    .classList.toggle("active", s);

  document.getElementById("loginTab")
    .classList.toggle("active", !s);

  msg.textContent = "";
  msg.className = "";
}

document.getElementById("signupTab").onclick = () => tab(true);
document.getElementById("loginTab").onclick = () => tab(false);

if (
  !url ||
  !key ||
  url.includes("PASTE_") ||
  key.includes("PASTE_")
) {
  say("Supabase Configuration बाकी आहे. config.js तपासा.", "error");

} else {

  const sb = createClient(url, key);

  // Calculate 18+ age
  function isAdult(dob) {
    if (!dob) return false;

    const birth = new Date(dob + "T00:00:00");

    if (Number.isNaN(birth.getTime())) return false;
    if (birth > new Date()) return false;

    const today = new Date();
    const cutoff = new Date(
      today.getFullYear() - 18,
      today.getMonth(),
      today.getDate()
    );

    return birth <= cutoff;
  }

  // Load existing profile
  async function loadProfile(user) {

    const { data, error } = await sb
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .maybeSingle();

    if (error) {
      say("Profile Load Error: " + error.message, "error");
      return;
    }

    if (!data) return;

    document.getElementById("profileFullName").value =
      data.full_name || "";

    document.getElementById("profileDob").value =
      data.date_of_birth || "";

    document.getElementById("profileGender").value =
      data.gender || "";

    document.getElementById("profileCity").value =
      data.city || "";

    document.getElementById("profileBio").value =
      data.bio || "";

    if (data.avatar_url) {
      avatarPreview.src = data.avatar_url;
      avatarPreview.style.display = "block";
    }

    document.getElementById("profileName").textContent =
      data.full_name || "";
  }

  // Show logged-in user
  async function showUser(u) {

    const m = u.user_metadata || {};

    document.getElementById("profileGreeting").textContent =
      "Welcome, " + (m.full_name || "Friend") + "!";

    document.getElementById("profileEmail").textContent =
      u.email || "";

    document.getElementById("profileName").textContent =
      m.full_name || "—";

    document.getElementById("profileMobile").textContent =
      m.mobile || "Not added";

    document.getElementById("profileStatus").textContent =
      u.email_confirmed_at
        ? "Email verified"
        : "Email verification pending";

    auth.classList.add("hidden");
    profile.classList.remove("hidden");

    await loadProfile(u);
  }

  // Registration
  signup.onsubmit = async e => {

    e.preventDefault();

    const b = signup.querySelector('button[type="submit"]');

    b.disabled = true;
    b.textContent = "Creating account...";

    const { data, error } = await sb.auth.signUp({
      email: document.getElementById("signupEmail").value.trim(),
      password: document.getElementById("signupPassword").value,

      options: {
        data: {
          full_name: document.getElementById("fullName").value.trim(),
          mobile: document.getElementById("mobile").value.trim(),
          age_confirmed: true,
          terms_accepted: true
        }
      }
    });

    b.disabled = false;
    b.textContent = "Create Account →";

    if (error) {
      say(error.message, "error");

    } else if (data.session) {
      await showUser(data.user);

    } else {
      say("Registration स्वीकारले. Email Verification पूर्ण करा.");
      tab(false);
    }
  };

  // Login
  login.onsubmit = async e => {

    e.preventDefault();

    const b = login.querySelector('button[type="submit"]');

    b.disabled = true;
    b.textContent = "Logging in...";

    const { data, error } = await sb.auth.signInWithPassword({
      email: document.getElementById("loginEmail").value.trim(),
      password: document.getElementById("loginPassword").value
    });

    b.disabled = false;
    b.textContent = "Login →";

    if (error) {
      say(error.message, "error");
    } else {
      await showUser(data.user);
    }
  };

  // Forgot Password
  document.getElementById("forgotButton").onclick = async () => {

    const email =
      document.getElementById("loginEmail").value.trim();

    if (!email) {
      return say("आधी Login Email भरा.", "error");
    }

    const { error } = await sb.auth.resetPasswordForEmail(email, {
      redirectTo: location.origin + location.pathname
    });

    if (error) {
      say(error.message, "error");
    } else {
      say("Password reset link पाठवला असल्यास Email तपासा.");
    }
  };

  // Photo Preview
  photoInput.onchange = () => {

    const file = photoInput.files[0];

    if (!file) return;

    const allowed = [
      "image/jpeg",
      "image/png",
      "image/webp"
    ];

    if (!allowed.includes(file.type)) {
      photoInput.value = "";
      return say("फक्त JPG, PNG किंवा WEBP फोटो निवडा.", "error");
    }

    if (file.size > 5 * 1024 * 1024) {
      photoInput.value = "";
      return say("Photo Maximum 5 MB असावा.", "error");
    }

    const previewURL = URL.createObjectURL(file);

    avatarPreview.src = previewURL;
    avatarPreview.style.display = "block";
  };

  // Save and Update Profile
  profileForm.onsubmit = async e => {

    e.preventDefault();

    const { data: sessionData, error: sessionError } =
      await sb.auth.getUser();

    if (sessionError || !sessionData.user) {
      return say("कृपया पुन्हा Login करा.", "error");
    }

    const user = sessionData.user;

    const fullName =
      document.getElementById("profileFullName").value.trim();

    const dob =
      document.getElementById("profileDob").value;

    const gender =
      document.getElementById("profileGender").value;

    const city =
      document.getElementById("profileCity").value.trim();

    const bio =
      document.getElementById("profileBio").value.trim();

    if (!fullName || !dob || !gender || !city) {
      return say("सर्व आवश्यक माहिती भरा.", "error");
    }

    if (!isAdult(dob)) {
      return say("ही वेबसाइट वापरण्यासाठी वय 18+ असणे आवश्यक आहे.", "error");
    }

    const button = profileForm.querySelector('button[type="submit"]');

    button.disabled = true;
    button.textContent = "Saving Profile...";

    try {

      let avatarURL = null;

      // Upload Profile Photo
      const file = photoInput.files[0];

      if (file) {

        const allowed = [
          "image/jpeg",
          "image/png",
          "image/webp"
        ];

        if (!allowed.includes(file.type)) {
          throw new Error("Invalid image format.");
        }

        if (file.size > 5 * 1024 * 1024) {
          throw new Error("Photo size must be under 5 MB.");
        }

        const extension = file.type.split("/")[1];

        const filePath =
          user.id + "/" + Date.now() + "." + extension;

        const { error: uploadError } = await sb.storage
          .from("profile-photos")
          .upload(filePath, file, {
            cacheControl: "3600",
            upsert: false,
            contentType: file.type
          });

        if (uploadError) throw uploadError;

        const { data: publicData } = sb.storage
          .from("profile-photos")
          .getPublicUrl(filePath);

        avatarURL = publicData.publicUrl;
      }

      // Save profile in Database
      const profileData = {
        id: user.id,
        full_name: fullName,
        date_of_birth: dob,
        gender: gender,
        city: city,
        bio: bio,
        updated_at: new Date().toISOString()
      };

      if (avatarURL) {
        profileData.avatar_url = avatarURL;
      }

      const { error: saveError } = await sb
        .from("profiles")
        .upsert(profileData, {
          onConflict: "id"
        });

      if (saveError) throw saveError;

      document.getElementById("profileGreeting").textContent =
        "Welcome, " + fullName + "!";

      document.getElementById("profileName").textContent =
        fullName;

      photoInput.value = "";

      say("Profile Successfully Saved! 🎉");

    } catch (error) {

      say("Profile Error: " + error.message, "error");

    } finally {

      button.disabled = false;
      button.textContent = "Save Profile →";
    }
  };

  // Logout
  document.getElementById("logoutButton").onclick = async () => {

    const { error } = await sb.auth.signOut();

    if (error) {
      say(error.message, "error");

    } else {

      profile.classList.add("hidden");
      auth.classList.remove("hidden");

      tab(false);
      say("Logout यशस्वी.");
    }
  };

  // Restore Login Session
  sb.auth.getSession().then(async ({ data, error }) => {

    if (error) {
      say(error.message, "error");

    } else if (data.session) {
      await showUser(data.session.user);
    }
  });

}
