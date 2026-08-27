const API_BASE_URL = `${window.location.protocol}//${window.location.hostname}:${window.location.port === "5500" ? "3000" : window.location.port}`;
const homeBtn = document.querySelector(".home-btn");
const blurDiv = document.querySelector(".blurDiv");

const verticalNavListWrapper = document.querySelector(".vertical-nav-list-wrapper");
const verticalListOpenBtn = document.querySelector(".vertical-nav-open-btn");
const verticalListCloseBtn = document.querySelector(".vertical-nav-close-btn");

function setVerticalNavState(isOpen) {
  verticalNavListWrapper.classList.toggle("active", isOpen);
  blurDiv.classList.toggle("active", isOpen);
  document.body.classList.toggle("no-scroll", isOpen);
}

function isLoggedIn() {
  const label = homeBtn?.textContent.trim();
  return !!label && label !== "login now";
}

function setHomeButtonContent(username, uuid) {
  if (!homeBtn) return;
  if (!username || !uuid) {
    homeBtn.innerHTML = "login now";
    return;
  }
  const headUrl = `${API_BASE_URL}/api/gethead/${uuid}`;
  homeBtn.innerHTML = `
    <img src="${headUrl}" alt="${username} head" class="home-btn-avatar">
    <span>${username}</span>
  `;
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
    if (res.ok && data.success && data.data?.username && data.data?.uuid) {
      setHomeButtonContent(data.data.username, data.data.uuid);
    } else {
      setHomeButtonContent();
    }
  } catch {
    setHomeButtonContent();
  }
}

if (!document.getElementById("home-container")) {
  refreshHomeBtnText();
}

verticalListOpenBtn.addEventListener("click", () => {
  setVerticalNavState(true);
});

verticalListCloseBtn.addEventListener("click", () => {
  setVerticalNavState(false);
});

blurDiv.addEventListener("click", (event) => {
  if (!verticalNavListWrapper.contains(event.target) && !verticalListOpenBtn.contains(event.target)) {
    setVerticalNavState(false);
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