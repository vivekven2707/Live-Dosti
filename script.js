import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const $ = (id) => document.getElementById(id);

const url = window.LIVE_DOSTI_SUPABASE_URL;
const key = window.LIVE_DOSTI_SUPABASE_ANON_KEY;

const msg = $("message");
const signupForm = $("signupForm");
const loginForm = $("loginForm");
const authPanel = $("authPanel");
const profilePanel = $("profilePanel");
const profileForm = $("profileForm");
const photoInput = $("profilePhoto");
const avatarPreview = $("avatarPreview");
const signupTab = $("signupTab");
const loginTab = $("loginTab");

$("year").textContent = new Date().getFullYear();

function say(text, type = "success") {
  msg.textContent = text;
  msg.className = type;
}

function switchTab(showSignup) {
  signupForm.classList.toggle("hidden", !showSignup);
  loginForm.classList.toggle("hidden", showSignup);

  signupTab.classList.toggle("active", showSignup);
  loginTab.classList.toggle("active", !showSignup);

  msg.textContent = "";
  msg.className = "";
}

signupTab.addEventListener("click", () => switchTab(true));
loginTab.addEventListener("click", () => switchTab(false));

if (!url || !key || url.includes("PASTE_") || key.includes("PASTE_")) {
  say("Supabase Configuration बाकी आहे. config.js तपासा.", "error");
} else {
  const sb = createClient(url, key);
  let currentAvatarUrl = "";

  function isAdult(dob) {
    if (!dob) return false;

    const birthDate = new Date(`${dob}T00:00:00`);
    if (Number.isNaN(birthDate.getTime()) || birthDate > new Date()) {
      return false;
    }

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

      $("profileGreeting").textContent =
        "Welcome, " + (user.user_metadata?.full_name || "Friend") + "!";

      $("profileName").textContent =
        "Name: " + (user.user_metadata?.full_name || "—");

      $("profileMobile").textContent =
        "Mobile: " + (user.user_metadata?.mobile || "Not added");

      $("profileStatus").textContent =
        "अजून profile save केलेले नाही.";

      avatarPreview.removeAttribute("src");
      avatarPreview.style.display = "none";
      return;
    }

    $("profileFullName").value = data.full_name || "";
    $("profileDob").value = data.date_of_birth || "";
    $("profileGender").value = data.gender || "";
    $("profileCity").value = data.city || "";
    $("profileBio").value = data.bio || "";

    currentAvatarUrl = data.avatar_url || "";

    if (currentAvatarUrl) {
      avatarPreview.src = currentAvatarUrl;
      avatarPreview.style.display = "block";
    } else {
      avatarPreview.removeAttribute("src");
      avatarPreview.style.display = "none";
    }

    $("profileGreeting").textContent =
      "Welcome, " + (data.full_name || "Friend") + "!";

    $("profileName").textContent =
      "Name: " + (data.full_name || "—");

    $("profileMobile").textContent =
      "Mobile: " + (user.user_metadata?.mobile || "Not added");

    $("profileStatus").textContent = user.email_confirmed_at
      ? "Email verified"
      : "Email verification pending";
  }

  async function showUser(user) {
    authPanel.classList.add("hidden");
    profilePanel.classList.remove("hidden");

    $("profileEmail").textContent = user.email || "";

    await loadProfile(user);
  }

  signupForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const button = signupForm.querySelector('button[type="submit"]');
    button.disabled = true;
    button.textContent = "Creating account...";

    try {
      const { data, error } = await sb.auth.signUp({
        email: $("signupEmail").value.trim(),
        password: $("signupPassword").value,
        options: {
          data: {
            full_name: $("fullName").value.trim(),
            mobile: $("mobile").value.trim(),
            age_confirmed: $("ageConfirm").checked,
            terms_accepted: $("termsConfirm").checked
          }
        }
      });

      if (error) throw error;

      if (data.session && data.user) {
        await showUser(data.user);
        say("Account तयार झाले.");
      } else {
        switchTab(false);
        say("Registration स्वीकारले. Email verification पूर्ण करा.");
      }
    } catch (error) {
      say(error.message || "Account तयार करताना त्रुटी आली.", "error");
    } finally {
      button.disabled = false;
      button.textContent = "Create Account →";
    }
  });

  loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const button = loginForm.querySelector('button[type="submit"]');
    button.disabled = true;
    button.textContent = "Logging in...";

    try {
      const { data, error } = await sb.auth.signInWithPassword({
        email: $("loginEmail").value.trim(),
        password: $("loginPassword").value
      });

      if (error) throw error;

      await showUser(data.user);
      say("Login यशस्वी.");
    } catch (error) {
      say(error.message || "Login करताना त्रुटी आली.", "error");
    } finally {
      button.disabled = false;
      button.textContent = "Login →";
    }
  });

  $("forgotButton").addEventListener("click", async () => {
    const email = $("loginEmail").value.trim();

    if (!email) {
      say("आधी Login Email भरा.", "error");
      return;
    }

    try {
      const { error } = await sb.auth.resetPasswordForEmail(email, {
        
