const verticalNavListWrapper = document.querySelector(".vertical-nav-list-wrapper")
const verticalListOpenBtn = document.querySelector(".vertical-nav-open-btn")
const verticalListCloseBtn = document.querySelector(".vertical-nav-close-btn")
const blurDiv = document.querySelector(".blurDiv")

document.querySelectorAll('.nav-list.vertical li').forEach(item => {
  item.addEventListener('click', function() {
    const targetPage = this.getAttribute('data-link');
    
    if (targetPage) {
      window.location.href = targetPage;
    }
  });
});


const API_BASE_URL = `${window.location.protocol}//${window.location.hostname}:${window.location.port === "5500" ? "3000" : window.location.port}`;

const homeBtn = document.querySelector(".home-btn");
const logoutBtn = document.getElementById("logout-btn");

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

if (homeBtn) {
  refreshHomeBtnText();
}

if (logoutBtn) {
  logoutBtn.addEventListener("click", () => {
    if (homeBtn) homeBtn.textContent = "login now";
  });
}

document.querySelectorAll(".home-btn").forEach((button) => {
  button.addEventListener("click", () => {
    const targetPage = button.getAttribute("data-link");
    if (targetPage) {
      window.location.href = targetPage;
    }
  });
});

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