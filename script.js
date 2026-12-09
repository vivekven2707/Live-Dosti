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

function say(text, type = "success") {
  msg.textContent = text;
  msg.className = type;
}

function switchTab(showSignup) {
  signup.classList.toggle("hidden", !showSignup);
  login.classList.toggle("hidden", showSignup);

  document.getElementById("signupTab")
    .classList.toggle("active", showSignup);

  document.getElementById("loginTab")
    .classList.toggle("active", !showSignup);

  msg.textContent = "";
  msg.className = "";
}

document.getElementById("signupTab").addEventListener("click", () => {
  switchTab(true);
});

document.getElementById("loginTab").addEventListener("click", () => {
  switchTab(false);
});

if (
  !url ||
  !key ||
  url.includes("PASTE_") ||
  key.includes("PASTE_")
) {
  say("Supabase Configuration बाकी आहे. config.js तपासा.", "error");
} else {
  const sb = createClient(url, key);

  let currentAvatarUrl = "";

  function isAdult(dob) {
    if (!dob) return false;

    const birthDate = new Date(`${dob}T00:00:00`);

    if (Number.isNaN(birthDate.getTime())) return false;
    if (birthDate > new Date()) return false;

    const today = new Date();
    const eighteenthBirthday = new Date(
      birthDate.getFullYear() + 18,
      birthDate.getMonth(),
      birthDate.getDate()
    );

    return today >= eighteenthBirthday;
  }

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

    if (!data) {
      currentAvatarUrl = "";
      document.getElementById("profileName").textContent =
        "Name: " + (user.user_metadata?.full_name || "—");
      document.getElementById("profileMobile").textContent =
        "Mobile: " + (user.user_metadata?.mobile || "Not added");
      document.getElementById("profileStatus").textContent =
        "अजून profile save केलेले नाही.";
      return;
    }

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

    currentAvatarUrl = data.avatar_url || "";

    if (currentAva
        
