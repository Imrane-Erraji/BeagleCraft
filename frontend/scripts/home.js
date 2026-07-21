const nextBtn = document.getElementById("next-btn");
const verifyBtn = document.getElementById("verify-btn");
const backToUsernameLink = document.getElementById("back-to-username");
const resendCodeLink = document.getElementById("resend-code");

const userNameCard = document.querySelector(".login-card-form");
const verifyLoginCard = document.querySelector(".verify-card-form");
const statsWrapper = document.querySelector(".stats-wrapper");
const playerInfoWrapper = document.querySelector(".player-info-wrapper")
const homeContainer = document.querySelector("#home-container")
const logoutBtn = document.getElementById("logout-btn");
const ranksSectionWrapper = document.querySelector(".ranks-section-wrapper");

const usernameInput = document.getElementById("username-input");
const loginError = userNameCard.querySelector("#login-error");
const verifyError = verifyLoginCard.querySelector("#verify-error");

const row = document.getElementById("codeRow");
const inputs = Array.from(row.querySelectorAll(".code-box"));

const skinCanvas = document.getElementById("skin-viewer-canvas");
let skinViewerInstance = null;

const USERNAME_REGEX = /^[A-Za-z0-9_]{3,16}$/;

userNameCard.style.display = "none";
verifyLoginCard.style.display = "none";
playerInfoWrapper.style.display = "none";
statsWrapper.style.display = "none";
ranksSectionWrapper.style.display = "none";
homeContainer.style.display = "flex";

let pendingUsername = "";
let isVerifying = false;

// ---------- helpers ----------

function getCode() {
  return inputs.map((i) => i.value).join("");
}

function isCodeComplete() {
  return inputs.every((input) => input.value.trim().length === 1);
}

function updateFilledState(input) {
  input.classList.toggle("filled", input.value !== "");
}

function setInputsError(hasError) {
  inputs.forEach((i) => i.classList.toggle("error", hasError));
  if (hasError) {
    row.classList.remove("shake");
    void row.offsetWidth;
    row.classList.add("shake");
  }
}

function clearCodeInputs() {
  inputs.forEach((i) => {
    i.value = "";
    updateFilledState(i);
    i.classList.remove("error");
  });
}


function setStatValue(id, value) {
  document.getElementById(id).textContent =
    value === undefined || value === null || value === "" ? "—" : value;
}

// ---------- login flow ----------

async function submitUsername() {
  const username = usernameInput.value.trim();
  loginError.textContent = "";

  if (!username) {
    loginError.textContent = "Please enter a username.";
    usernameInput.focus();
    return;
  }

  if (!USERNAME_REGEX.test(username)) {
    loginError.textContent =
      "Usernames must be 3-16 characters (letters, numbers, underscores only).";
    usernameInput.focus();
    return;
  }

  nextBtn.disabled = true;
  nextBtn.style.opacity = 0.5;
  nextBtn.textContent = "sending...";

  try {
    const res = await fetch(`${API_BASE_URL}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ username }),
    });
    const data = await res.json();

    if (!res.ok || !data.success) {
      loginError.textContent = data.message || "Something went wrong.";
      return;
    }

    pendingUsername = username;
    clearCodeInputs();
    userNameCard.style.display = "none";
    verifyLoginCard.style.display = "flex";
    verifyError.textContent = "";
    inputs[0].focus();
  } catch (err) {
    loginError.textContent = "Network error — is the server running?";
  } finally {
    nextBtn.disabled = false;
    nextBtn.style.opacity = 1;
    nextBtn.textContent = "next";
  }
}

nextBtn.addEventListener("click", submitUsername);

usernameInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    submitUsername();
  }
});

// ---------- verify flow ----------

async function onComplete(code) {
  if (isVerifying) return; 
  isVerifying = true;

  if (verifyError) verifyError.textContent = "";
  setInputsError(false);

  verifyBtn.disabled = true;
  const originalLabel = verifyBtn.textContent;
  verifyBtn.textContent = "verifying...";
  inputs.forEach((i) => (i.disabled = true));

  try {
    const res = await fetch(`${API_BASE_URL}/api/auth/verify`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ code }),
    });
    const data = await res.json();

    if (!res.ok || !data.success) {
      setInputsError(true);
      if (verifyError)
        verifyError.textContent = data.message || "Invalid code, try again.";
        clearCodeInputs();
        return;
    }

    verifyLoginCard.style.display = "none";
    await loadAndShowStats(data.user?.username || pendingUsername);
  } catch (err) {
    setInputsError(true);
    if (verifyError)
      verifyError.textContent = "Network error — is the server running?";
      clearCodeInputs();
  } finally {
    verifyBtn.disabled = false;
    verifyBtn.textContent = originalLabel;
    inputs.forEach((i) => (i.disabled = false));
    isVerifying = false;
  }
}

function checkComplete() {
  if (isCodeComplete()) {
    onComplete(getCode());
  }
}

verifyBtn.addEventListener("click", () => {
  if (!isCodeComplete()) {
    setInputsError(true);
    if (verifyError) verifyError.textContent = "Please enter all 6 digits.";
    return;
  }
  onComplete(getCode());
});

backToUsernameLink.addEventListener("click", () => {
  verifyLoginCard.style.display = "none";
  userNameCard.style.display = "flex";
  verifyError.textContent = "";
  clearCodeInputs();
  usernameInput.focus();
});

resendCodeLink.addEventListener("click", async () => {
  if (!pendingUsername || resendCodeLink.classList.contains("disabled")) return;

  resendCodeLink.classList.add("disabled");
  const originalText = resendCodeLink.textContent;
  resendCodeLink.textContent = "sending...";

  try {
    const res = await fetch(`${API_BASE_URL}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ username: pendingUsername }),
    });
    const data = await res.json();
    if (!res.ok || !data.success) {
      verifyError.textContent = data.message || "Could not resend code.";
    } else {
      verifyError.textContent = "";
      clearCodeInputs();
      inputs[0].focus();
    }
  } catch (err) {
    verifyError.textContent = "Network error — is the server running?";
  } finally {
    resendCodeLink.textContent = originalText;
    setTimeout(() => resendCodeLink.classList.remove("disabled"), 15000);
  }
});

// ---------- stats ----------
function renderStats(s, username) {
  document.getElementById("player-username").textContent = username || s.username || "";
  setStatValue("stat-kills", s.kills);
  setStatValue("stat-deaths", s.deaths);
  setStatValue("stat-kdratio", s.kdratio);
  setStatValue("stat-balance", s.balance);
  setStatValue("stat-distance", s.distance);
  setStatValue("stat-playtime", s.playtime);
  
  if (homeBtn) homeBtn.textContent = username || s.username || "";

  if (skinCanvas) {
    // s.skin maps to `/uploads/Skins/${uuid}.png` from your backend response
    const skinUrl = s.skin ? `${API_BASE_URL}${s.skin}` : `https://mc-heads.net/skin/${actualUsername}`;

    if (!skinViewerInstance) {
      skinViewerInstance = new skinview3d.SkinViewer({
        canvas: skinCanvas,
        width: 150,
        height: 250,
        skin: skinUrl
      });
      skinViewerInstance.animation = new skinview3d.WalkingAnimation();
      skinViewerInstance.autoRotate = true;
      skinViewerInstance.autoRotateSpeed = 0.5;
    } else {
      skinViewerInstance.loadSkin(skinUrl);
    }
  }

  homeContainer.style.display = "grid"; 
  playerInfoWrapper.style.display = "flex";
  statsWrapper.style.display = "flex";
  ranksSectionWrapper.style.display = "block";

  loadPlayerSkin();
}

async function loadAndShowStats(username) {
  try {
    const res = await fetch(`${API_BASE_URL}/api/stats`, {
      method: "GET",
      credentials: "include",
    });
    const data = await res.json();

    if (!res.ok || !data.success) {
      userNameCard.style.display = "flex";
      if (loginError)
        loginError.textContent = data.message || "Could not load stats.";
      return;
    }

    renderStats(data.data, username)
  
  } catch (err) {
    if (homeBtn) homeBtn.textContent = "login now";
    userNameCard.style.display = "flex";
    homeContainer.style.display = "flex";
    playerInfoWrapper.style.display = "none";
    ranksSectionWrapper.style.display = "none";
    if (loginError) loginError.textContent = "Network error loading stats.";
  }
}

if (logoutBtn) {
  logoutBtn.addEventListener("click", async () => {
    logoutBtn.disabled = true;
    try {
      await fetch(`${API_BASE_URL}/api/auth/logout`, {
        method: "POST",
        credentials: "include",
      });
    } catch (err) {
    } finally {
      homeBtn.textContent = "login now"
      statsWrapper.style.display = "none";
      homeContainer.style.display = "flex";
      playerInfoWrapper.style.display = "none";
      ranksSectionWrapper.style.display = "none";
      userNameCard.style.display = "flex";
      usernameInput.value = "";
      pendingUsername = "";
      logoutBtn.disabled = false;
    }
  });
}

(async function checkExistingSession() {
  try {
    const res = await fetch(`${API_BASE_URL}/api/stats`, {
      method: "GET",
      credentials: "include",
    });
    const data = await res.json();

    if (res.ok && data.success) {
      renderStats(data.data, data.data?.username)
      return
    }
  } catch (err) {}
  userNameCard.style.display = "flex";
})();

// ---------- code input behavior ----------

inputs.forEach((input, index) => {
  input.addEventListener("input", (e) => {
    const digit = e.target.value.replace(/\D/g, "").slice(-1);
    input.value = digit;
    updateFilledState(input);
    input.classList.remove("error");

    if (digit && index < inputs.length - 1) {
      inputs[index + 1].focus();
    }
    checkComplete();
  });

  input.addEventListener("keydown", (e) => {
    if (e.key === "Backspace") {
      if (input.value) {
        input.value = "";
        updateFilledState(input);
      } else if (index > 0) {
        inputs[index - 1].value = "";
        updateFilledState(inputs[index - 1]);
        inputs[index - 1].focus();
      }
      e.preventDefault();
    } else if (e.key === "ArrowLeft" && index > 0) {
      e.preventDefault();
      inputs[index - 1].focus();
    } else if (e.key === "ArrowRight" && index < inputs.length - 1) {
      e.preventDefault();
      inputs[index + 1].focus();
    } else if (e.key === "Enter") {
      e.preventDefault();
      verifyBtn.click();
    }
  });

  input.addEventListener("focus", () => input.select());

  input.addEventListener("paste", (e) => {
    e.preventDefault();
    const pasted = (e.clipboardData || window.clipboardData)
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, inputs.length);

    if (!pasted) return;

    inputs.forEach((inp, i) => {
      inp.value = pasted[i] || "";
      updateFilledState(inp);
    });

    const nextIndex =
      pasted.length < inputs.length ? pasted.length : inputs.length - 1;
    inputs[nextIndex].focus();
    checkComplete();
  });
});

// ---------- ranks ----------
let ranksPrice = [
  {rankName: "vip", rankPrice: "$5.00"},
  {rankName: "vip-plus", rankPrice: "$9.00"},
  {rankName: "mvp", rankPrice: "$12.99"},
  {rankName: "mvp-plus", rankPrice: "$29.99"}
]

ranksPrice.forEach(rank => {
  const priceElement = document.getElementById(`${rank.rankName}-rank-price`);
  
  if (priceElement) {
    priceElement.textContent = rank.rankPrice;
  }
});

document.querySelectorAll('.buy-rank-btn').forEach(item => {
  item.addEventListener('click', function(e) {
    const targetPage = this.getAttribute('data-link');
    window.open(targetPage, "_blank")
  });
});