const API_BASE_URL = `${window.location.protocol}//${window.location.hostname}:${window.location.port === "5500" ? "3000" : window.location.port}`;
const homeBtn = document.querySelector(".home-btn");
const blurDiv = document.querySelector(".blurDiv");

const verticalNavListWrapper = document.querySelector(".vertical-nav-list-wrapper");
const verticalListOpenBtn = document.querySelector(".vertical-nav-open-btn");
const verticalListCloseBtn = document.querySelector(".vertical-nav-close-btn");

// ---------- skin preview (read-only, no controls) ----------

let skinViewer = null;
let skinview3dLib = null;

async function ensureSkinViewer() {
  if (skinViewer) return skinViewer;

  const canvas = document.getElementById("player-skin-canvas");
  if (!canvas) return null;

  if (!skinview3dLib) {
    skinview3dLib = await import("https://esm.run/skinview3d@3.4.2");
  }

  skinViewer = new skinview3dLib.SkinViewer({
    canvas,
    width: 120,
    height: 160,
    zoom: 0.85,
    fov: 45,
  });

  // Purely a showcase — no createOrbitControls(), so it can't be dragged/zoomed.
  skinViewer.autoRotate = true;
  skinViewer.autoRotateSpeed = 0.8;

  return skinViewer;
}

async function fetchPlayerSkin() {
  try {
    const res = await fetch(`${API_BASE_URL}/api/stats/skin`, {
      method: "GET",
      credentials: "include",
    });
    if (!res.ok) return null;

    const data = await res.json();
    if (!data || data.success === false) return null;

    // Flexible about the response shape until the real one is confirmed.
    const raw =
      data.skin ??
      data.data?.skin ??
      data.data?.skinUrl ??
      data.url ??
      null;

    if (!raw || typeof raw !== "string") return null;

    // Support a bare base64 string as well as a full URL / data URI.
    if (!raw.startsWith("http") && !raw.startsWith("data:")) {
      return `data:image/png;base64,${raw}`;
    }
    return raw;
  } catch (err) {
    console.warn("Could not fetch player skin:", err);
    return null;
  }
}

async function loadPlayerSkin() {
  const viewer = await ensureSkinViewer();
  if (!viewer) return;

  const skinSrc = await fetchPlayerSkin();
  if (!skinSrc) {
    console.warn("No skin available for this player.");
    return;
  }

  try {
    await viewer.loadSkin(skinSrc, { model: "auto-detect" });
  } catch (err) {
    console.warn("Failed to render player skin:", err);
  }
}

function isLoggedIn() {
  const label = homeBtn?.textContent.trim();
  return !!label && label !== "login now";
}

function focusActiveLoginStep() {
  const usernameCard = document.querySelector(".login-card-form");
  const verifyCard = document.querySelector(".verify-card-form");
  const usernameInput = document.getElementById("username-input");
  const firstCodeBox = document.querySelector(".code-box");
 
  if (usernameCard && usernameCard.style.display !== "none" && usernameInput) {
    usernameInput.focus();
  } else if (verifyCard && verifyCard.style.display !== "none" && firstCodeBox) {
    firstCodeBox.focus();
  }
}
 

document.querySelectorAll('.nav-list.vertical li, .home-btn').forEach(item => {
  item.addEventListener('click', function(e) {
    const targetPage = this.getAttribute('data-link');
    if(!targetPage) return
    const currentPath = window.location.pathname;
    const isAlreadyOnPage = currentPath.endsWith(targetPage) || (targetPage === 'home.html' && currentPath === '/');
    
    if (isAlreadyOnPage) {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      
      if (this.classList.contains('home-btn') && !isLoggedIn()) {
        setTimeout(focusActiveLoginStep, 300);
      }
      return;
    }

    window.location.href = targetPage;

  });
});

async function refreshHomeBtnText() {
  if (!homeBtn) return;
  try {
    const res = await fetch(`${API_BASE_URL}/api/stats`, {
      method: "GET",
      credentials: "include",
    });
    const data = await res.json();
    homeBtn.textContent =
      res.ok && data.success && data.data?.username
        ? data.data.username
        : "login now";
  } catch {
    homeBtn.textContent = "login now";
  }
}

if (!document.getElementById("home-container")) {
  refreshHomeBtnText();
}

verticalListOpenBtn.addEventListener("click", ()=>{
  verticalNavListWrapper.classList.toggle("active")
  blurDiv.classList.toggle("active")
})
verticalListCloseBtn.addEventListener("click", ()=>{
  blurDiv.classList.toggle("active")
  verticalNavListWrapper.classList.toggle("active")
})

blurDiv.addEventListener("click", (event) => {
  if (!verticalNavListWrapper.contains(event.target) && !verticalListOpenBtn.contains(event.target)) {
    verticalNavListWrapper.classList.remove("active")
    blurDiv.classList.remove("active")
  }
});

const copyIpAdressBtn = document.querySelector('.copy-ip-adress');
const ipAdress = document.getElementById('ip-adress').innerText;
const ipAdressCopied = document.querySelector('.ip-adress-copied');

copyIpAdressBtn.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(ipAdress);
    
    ipAdressCopied.style.display = "block"
    
    setTimeout(() => {
      ipAdressCopied.style.display = "none"
    }, 2000);
    
  } catch (err) {
    window.alert("Failed to copy the ip")
  }
});

const discordLink = document.querySelector(".discord-link");
discordLink.addEventListener("click", ()=>{
  window.open("https://discord.gg/pTCVmu2vC", "_blank")
})

const ziadGithub = "https://github.com/ZiadGaballa" 
const imranGithub = "https://github.com/Imrane-Erraji"
const ziad = document.getElementById("ziad")
const imrane = document.getElementById("imrane")
ziad.addEventListener("click", ()=>{
  window.open(ziadGithub, "_blank")
})
imrane.addEventListener("click", ()=>{
  window.open(imranGithub, "_blank")
})