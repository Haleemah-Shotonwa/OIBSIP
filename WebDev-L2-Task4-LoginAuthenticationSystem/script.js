const USERS_KEY = "northstar.users";
const SESSION_KEY = "northstar.session";

function getUsers() {
  try {
    const stored = JSON.parse(localStorage.getItem(USERS_KEY) || "[]");
    return Array.isArray(stored) ? stored : [];
  } catch (error) {
    throw new Error("Saved account data could not be read.");
  }
}

function normalizeIdentity(identity) {
  return identity.trim().toLowerCase();
}

async function hashPassword(password, salt) {
  const bytes = new TextEncoder().encode(`${salt}:${password}`);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, "0")).join("");
}

function makeSalt() {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return Array.from(bytes, byte => byte.toString(16).padStart(2, "0")).join("");
}

function showAuthMode(mode) {
  const isRegister = mode === "register";
  document.querySelector("#login-form").hidden = isRegister;
  document.querySelector("#register-form").hidden = !isRegister;
  document.querySelector("#login-switch").hidden = isRegister;
  document.querySelector("#register-switch").hidden = !isRegister;
  document.querySelector("#form-eyebrow").textContent = isRegister ? "GET STARTED" : "WELCOME BACK";
  document.querySelector("#form-title").textContent = isRegister ? "Create your account" : "Sign in to your account";
  document.querySelector("#form-subtitle").textContent = isRegister
    ? "It only takes a moment to get started."
    : "Enter your details below to continue.";
  document.querySelector("#login-message").textContent = "";
  document.querySelector("#register-message").textContent = "";
  document.querySelector(isRegister ? "#register-identity" : "#login-identity").focus();
}

function showMessage(element, message, isError) {
  element.textContent = message;
  element.classList.toggle("is-error", isError);
  element.classList.toggle("is-success", !isError);
}

async function handleRegister(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const identity = form.elements.identity.value.trim();
  const password = form.elements.password.value;
  const message = document.querySelector("#register-message");

  if (!identity || !password) {
    showMessage(message, "Please complete both fields.", true);
    return;
  }
  if (password.length < 8 || !/\d/.test(password)) {
    showMessage(message, "Use at least 8 characters and include at least 1 number.", true);
    return;
  }

  try {
    const users = getUsers();
    const normalizedIdentity = normalizeIdentity(identity);
    if (users.some(user => user.identity === normalizedIdentity)) {
      showMessage(message, "An account with that username or email already exists.", true);
      return;
    }

    const salt = makeSalt();
    const passwordHash = await hashPassword(password, salt);
    users.push({ identity: normalizedIdentity, displayIdentity: identity, salt, passwordHash });
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
    form.reset();
    showAuthMode("login");
    showMessage(document.querySelector("#login-message"), "Account created. You can now sign in.", false);
  } catch (error) {
    showMessage(message, error.message || "Your account could not be created. Please try again.", true);
  }
}

async function handleLogin(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const identity = normalizeIdentity(form.elements.identity.value);
  const password = form.elements.password.value;
  const message = document.querySelector("#login-message");

  if (!identity || !password) {
    showMessage(message, "Enter your username or email and password.", true);
    return;
  }

  try {
    const user = getUsers().find(account => account.identity === identity);
    const passwordHash = user ? await hashPassword(password, user.salt) : "";
    if (!user || passwordHash !== user.passwordHash) {
      showMessage(message, "The username/email or password is incorrect.", true);
      return;
    }
    sessionStorage.setItem(SESSION_KEY, JSON.stringify({ identity: user.identity }));
    window.location.assign("dashboard.html");
  } catch (error) {
    showMessage(message, error.message || "Sign in failed. Please try again.", true);
  }
}

function initializeAuthPage() {
  if (sessionStorage.getItem(SESSION_KEY)) {
    window.location.replace("dashboard.html");
    return;
  }

  document.querySelectorAll("[data-show]").forEach(button => {
    button.addEventListener("click", () => showAuthMode(button.dataset.show));
  });
  document.querySelector("#register-form").addEventListener("submit", handleRegister);
  document.querySelector("#login-form").addEventListener("submit", handleLogin);
}

function initializeDashboard() {
  let session;
  try {
    session = JSON.parse(sessionStorage.getItem(SESSION_KEY) || "null");
  } catch (error) {
    session = null;
  }
  if (!session || typeof session.identity !== "string") {
    sessionStorage.removeItem(SESSION_KEY);
    window.location.replace("index.html");
    return;
  }

  const account = getUsers().find(user => user.identity === session.identity);
  if (!account) {
    sessionStorage.removeItem(SESSION_KEY);
    window.location.replace("index.html");
    return;
  }
  document.querySelector("#dashboard-identity").textContent = account.displayIdentity;
  document.querySelector("#logout-button").addEventListener("click", () => {
    sessionStorage.removeItem(SESSION_KEY);
    window.location.replace("index.html");
  });
}

if (document.body.dataset.page === "auth") {
  initializeAuthPage();
} else if (document.body.dataset.page === "dashboard") {
  initializeDashboard();
}