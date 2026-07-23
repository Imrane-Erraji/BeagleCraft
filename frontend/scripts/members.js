document.addEventListener("DOMContentLoaded", () => {

  const tabs = document.querySelectorAll('.member-list-item');
  const leaderboardTitle = document.querySelector('.leaderboard-title span');
  const leaderboardList = document.querySelector('.leaderboard-list');

  const endpoints = {
    'most-playtime': { url: '/api/leaderboard/playtime', title: 'Most Playtime ⏳' },
    'most-kills': { url: '/api/leaderboard/kills', title: 'Most Kills ⚔️' },
    'most-deaths': { url: '/api/leaderboard/deaths', title: 'Most Deaths 💀' },
    'richest': { url: '/api/leaderboard/balance', title: 'Richest 💰' },
    'most-distance-covered': { url: '/api/leaderboard/distance', title: 'Most Distance Covered 🏃‍♂️' }
  };

  async function loadLeaderboard(tabId) {
    tabs.forEach(tab => tab.classList.remove('active'));
    document.getElementById(tabId).classList.add('active');

    const config = endpoints[tabId];

    leaderboardTitle.textContent = config.title;
    leaderboardList.innerHTML = '<li style="text-align: center; color: var(--text-muted-color);">Loading stats... 🔄</li>';

    try {
      const response = await fetch(`${API_BASE_URL}${config.url}`);
      const result = await response.json();

      leaderboardList.innerHTML = ''; 

      if (result.success && result.data && result.data.length > 0) {
        result.data.forEach(player => {
          const li = document.createElement('li');
          li.classList.add('leaderboard-item');
          
          li.innerHTML = `
            <div style="display: flex; justify-content: space-between; padding: 1rem; border-bottom: 1px solid #333;">
              <span style="font-weight: bold; color: #bb86fc;">#${player.rank}</span>
              <span style="font-weight: 500;">${player.name}</span>
              <span style="color: #03dac6;">${player.value}</span>
            </div>
          `;
          leaderboardList.appendChild(li);
        });
      } else {
        leaderboardList.innerHTML = '<li style="text-align: center;">No data found for this category.</li>';
      }
    } catch (error) {
      console.error("Error fetching leaderboard:", error);
      leaderboardList.innerHTML = '<li style="text-align: center; color: #f44336;">Network error. Please try again. ⚠️</li>';
    }
  }

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      loadLeaderboard(tab.id);
    });
  });

  loadLeaderboard('most-kills');
});
