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
  leaderboardDesc.style.display = loggedIn ? "none" : "block";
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

      const nameSpan = document.createElement("span");
      nameSpan.className = "name";
      nameSpan.textContent = entry.name.username || "Unknown";

      const valueSpan = document.createElement("span");
      valueSpan.className = "value";
      valueSpan.textContent = entry.score || "0";

      if (rankDisplay === 1) {
        rankSpan.textContent = "🥇"
        medalClass = "gold";}
      else if (rankDisplay === 2) {
        rankSpan.textContent = "🥈"
        medalClass = "silver"
      }
      else if (rankDisplay === 3){ 
        rankSpan.textContent = "🥉"
        medalClass = "bronze"
      }

      li.appendChild(rankSpan);
      li.appendChild(nameSpan);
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

  const homeBtn = document.querySelector('.home-btn');
  if (homeBtn) {
    const observer = new MutationObserver(updateLeaderboardDesc);
    observer.observe(homeBtn, { characterData: true, childList: true, subtree: true });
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
