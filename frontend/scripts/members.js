document.addEventListener("DOMContentLoaded", () => {
  // Maps each list item id to its API endpoint and display info
  const CATEGORIES = {
    "most-playtime": {
      endpoint: "/api/leaderboard/playtime",
      title: "most playtime",
    },
    "most-kills": {
      endpoint: "/api/leaderboard/kills",
      title: "most kills",
    },
    "most-deaths": {
      endpoint: "/api/leaderboard/deaths",
      title: "most deaths",
    },
    "richest": {
      endpoint: "/api/leaderboard/balance",
      title: "richest",
    },
    "most-distance-covered": {
      endpoint: "/api/leaderboard/distance",
      title: "most distance covered",
    },
  };

  const memberListItems = document.querySelectorAll(".member-list-item");
  const leaderboardTitle = document.querySelector(".leaderboard-title span");
  const leaderboardList = document.querySelector(".leaderboard-list");

  // --- Render helpers ---
  function renderLoading() {
    leaderboardList.innerHTML = `<li class="leaderboard-item">Loading...</li>`;
  }

  function renderError() {
    leaderboardList.innerHTML = `<li class="leaderboard-item">Failed to load leaderboard.</li>`;
  }

  function renderLeaderboard(data) {
    if (!data || data.length === 0) {
      leaderboardList.innerHTML = `<li class="leaderboard-item">No data available.</li>`;
      return;
    }

    leaderboardList.innerHTML = data
      .map(
        (entry) => `
          <li class="leaderboard-item">
            <span class="leaderboard-item-rank">#${entry.rank}</span>
            <span class="leaderboard-item-name">${entry.name}</span>
            <span class="leaderboard-item-value">${entry.value}</span>
          </li>
        `
      )
      .join("");
  }

  // --- Fetch + set active category ---
  async function loadCategory(categoryId) {
    const category = CATEGORIES[categoryId];
    if (!category) return;

    // Update active state
    memberListItems.forEach((item) => item.classList.remove("active"));
    document.getElementById(categoryId).classList.add("active");

    // Update title
    leaderboardTitle.textContent = category.title;

    renderLoading();

    try {
      const response = await fetch(`${API_BASE_URL}${category.endpoint}`);
      const result = await response.json();

      if (response.ok && result.success) {
        renderLeaderboard(result.data);
      } else {
        renderError();
      }
    } catch (error) {
      renderError();
    }
  }

  // --- Event listeners ---
  memberListItems.forEach((item) => {
    item.addEventListener("click", () => loadCategory(item.id));
  });

  // --- Load default category on page open ---
  loadCategory("most-kills");
});