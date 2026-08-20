// Online player logic
const onlinePlayersList = document.querySelector(".online-players");
const onlinePlayerCount = document.querySelector(".online-players-number span");

async function loadOnlinePlayers() {
  if (!onlinePlayersList || !onlinePlayerCount) return;

  onlinePlayersList.classList.add("loading")
  onlinePlayersList.innerHTML ='Loading online players...';
  onlinePlayerCount.textContent = `0 / 99`;

  try {
    const res = await fetch(`${API_BASE_URL}/api/getonline`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
    });

    if (!res.ok) {
      throw new Error(`Status ${res.status}`);
    }

    const players = await res.json();

    onlinePlayerCount.textContent = `${players.length} / 99`;
    onlinePlayersList.classList.remove("loading")

    if (players.length === 0) {
      onlinePlayersList.classList.add("loading")
      onlinePlayersList.innerHTML = 'No players online';
      onlinePlayerCount.textContent = `0 / 99`;
      return;
    }

    onlinePlayersList.innerHTML = "";

    players.forEach((player) => {
      const li = document.createElement("li");
      const head = document.createElement("div");
      const name = document.createElement("div");
      const nameSpan = document.createElement("span");

      head.className = "player-head";
      head.style.backgroundImage = `url('${API_BASE_URL}/api/gethead/${player.uuid}')`;

      name.className = "player-name";
      name.append(nameSpan);
      nameSpan.textContent = player.username || "Unknown";

      li.appendChild(head);
      li.appendChild(name);
      onlinePlayersList.appendChild(li);
    });
  } catch (err) {
    onlinePlayersList.classList.add("loading")
    onlinePlayerCount.textContent = `0 / 99`;
    onlinePlayersList.innerHTML ='Failed to load online players';
  }
}

// Slider logic
document.addEventListener("DOMContentLoaded", () => {
  const slider = document.querySelector(".online-players");
  const prevBtn = document.querySelector(".swipe-left-btn");
  const nextBtn = document.querySelector(".right-left-btn");

  if (!slider || !prevBtn || !nextBtn) return;

  const getScrollAmount = () => {
    const firstItem = slider.querySelector("li");
    if (!firstItem) return 200;
    const style = getComputedStyle(slider);
    const gap = parseFloat(style.columnGap || style.gap) || 0;
    return firstItem.offsetWidth + gap;
  };

  const updateButtonStates = () => {
    const maxScroll = slider.scrollWidth - slider.clientWidth;
    const isScrollable = maxScroll > 1;

    prevBtn.classList.toggle("active", isScrollable);
    nextBtn.classList.toggle("active", isScrollable);

    prevBtn.classList.toggle("disabled", !isScrollable || slider.scrollLeft <= 0);
    nextBtn.classList.toggle("disabled", !isScrollable || slider.scrollLeft >= maxScroll - 1);
  };

  const observer = new MutationObserver(updateButtonStates);
  observer.observe(slider, { childList: true });

  prevBtn.addEventListener("click", () => {
    slider.scrollBy({ left: -getScrollAmount(), behavior: "smooth" });
  });

  nextBtn.addEventListener("click", () => {
    slider.scrollBy({ left: getScrollAmount(), behavior: "smooth" });
  });

  slider.addEventListener("scroll", updateButtonStates);
  window.addEventListener("resize", updateButtonStates);
  updateButtonStates();
});

// Leaderboard logic
const membersToShowList = document.querySelectorAll(".member-list-item");
const leaderboardList = document.querySelector(".leaderboard-list");
const leaderboardTitle = document.querySelector(".leaderboard-title span");
const leaderboardDesc = document.getElementById("leaderboard-desc");

const leaderboardEndpoints = {
  "most-playtime": "/api/leaderboard/playtime",
  "most-kills": "/api/leaderboard/kills",
  "most-deaths": "/api/leaderboard/deaths",
  richest: "/api/leaderboard/balance",
  "most-distance-covered": "/api/leaderboard/distance",
};

const categoryNames = {
  "most-playtime": "Most Playtime",
  "most-kills": "Most Kills",
  "most-deaths": "Most Deaths",
  richest: "Richest",
  "most-distance-covered": "Most Distance Covered",
};

function getCategoryDisplayName(categoryId) {
  return categoryNames[categoryId] || categoryId;
}

function updateLeaderboardDesc() {
  if (!leaderboardDesc) return;
  const loggedIn = typeof isLoggedIn === "function" ? isLoggedIn() : false;
  leaderboardDesc.classList.toggle("active", !loggedIn);
}

async function loadLeaderboard(categoryId) {
  const endpoint = leaderboardEndpoints[categoryId];

  if (!endpoint) {
    console.error(`Unknown category: ${categoryId}`);
    return;
  }

  try {
    leaderboardList.innerHTML = "";
    leaderboardTitle.textContent = getCategoryDisplayName(categoryId);

    leaderboardList.innerHTML =
      '<li class="loading">Loading leaderboard...</li>';

    const res = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
    });

    const data = await res.json();

    if (!res.ok || !data.success) {
      leaderboardList.innerHTML = `<li class="error">Error loading leaderboard: ${data.message || "Unknown error"}</li>`;
      return;
    }

    leaderboardList.innerHTML = "";

    if (!data.data || data.data.length === 0) {
      leaderboardList.innerHTML = '<li class="empty">No data available</li>';
      return;
    }

    data.data.forEach((entry, index) => {
      const li = document.createElement("li");
      li.className = "leaderboard-item";

      let rankDisplay = entry.rank || index + 1;
      let medalClass = "";

      const rankSpan = document.createElement("span");
      rankSpan.className = `rank ${medalClass}`;
      rankSpan.textContent = `${rankDisplay}`;

      const nameWrapper = document.createElement("span");
      nameWrapper.className = "name";

      const headDiv = document.createElement("div");
      headDiv.className = "head";
      const uuid = entry.uuid || entry.name?.uuid;
      if (uuid) {
        headDiv.style.backgroundImage = `url('${API_BASE_URL}/api/gethead/${uuid}')`;
      }

      const usernameText =
        typeof entry.name === "string"
          ? entry.name
          : entry.name?.username || "Unknown";

      const textNode = document.createTextNode(usernameText);
      nameWrapper.appendChild(headDiv);
      nameWrapper.appendChild(textNode);

      const valueSpan = document.createElement("span");
      valueSpan.className = "value";
      valueSpan.textContent = entry.score || "0";

      if (rankDisplay === 1) {
        rankSpan.textContent = "🥇";
        medalClass = "gold";
      } else if (rankDisplay === 2) {
        rankSpan.textContent = "🥈";
        medalClass = "silver";
      } else if (rankDisplay === 3) {
        rankSpan.textContent = "🥉";
        medalClass = "bronze";
      }

      li.appendChild(rankSpan);
      li.appendChild(nameWrapper);
      li.appendChild(valueSpan);

      leaderboardList.appendChild(li);
    });
  } catch (err) {
    console.error("Error fetching leaderboard:", err);
    leaderboardList.innerHTML =
      '<li class="error">Failed to load leaderboard. Check if server is running.</li>';
  }
}

membersToShowList.forEach((item) => {
  item.addEventListener("click", function () {
    membersToShowList.forEach((el) => el.classList.remove("active"));

    this.classList.add("active");

    const categoryId = this.id;
    loadLeaderboard(categoryId);
  });
});

document.addEventListener("DOMContentLoaded", function () {
  const mostKillsButton = document.getElementById("most-kills");
  if (mostKillsButton) {
    mostKillsButton.classList.add("active");
    loadLeaderboard("most-kills");
  }
  updateLeaderboardDesc();
  loadOnlinePlayers();

  const homeBtn = document.querySelector(".home-btn");
  if (homeBtn) {
    const observer = new MutationObserver(updateLeaderboardDesc);
    observer.observe(homeBtn, {
      characterData: true,
      childList: true,
      subtree: true,
    });
  }
});

window.addEventListener("load", function () {
  const mostKillsButton = document.getElementById("most-kills");
  if (mostKillsButton && !mostKillsButton.classList.contains("active")) {
    mostKillsButton.classList.add("active");
    loadLeaderboard("most-kills");
  }
  updateLeaderboardDesc();
});
