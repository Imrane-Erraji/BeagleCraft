document.addEventListener("DOMContentLoaded", () => {
  const newsContainer = document.querySelector("#news-container");

  fetchNews();

  async function fetchNews() {
    try {
      const res = await fetch(`${API_BASE_URL}/api/news`, {
        method: "GET",
        headers: { "Content-Type": "application/json" },
      });

      if (!res.ok) {
        throw new Error(`Server responded with ${res.status}`);
      }

      const news = await res.json();
      renderNews(news);
    } catch (err) {
      newsContainer.innerHTML = `<p class="news-error">Couldn't load news right now. Please try again later.</p>`;
    }
  }

  function renderNews(news) {
    if (!Array.isArray(news) || news.length === 0) {
      newsContainer.innerHTML = `<p class="news-error">No news yet, check back soon.</p>`;
      return;
    }

    news.sort((a, b) => new Date(b.date) - new Date(a.date));

    news.forEach((item) => {
      const newsWrapper = document.createElement("div");
      newsWrapper.classList.add("piece-of-news-wrapper");
      newsWrapper.id = item.id;

      const titleEl = document.createElement("div");
      titleEl.classList.add("news-title");

      const imgEl = document.createElement("img");
      imgEl.classList.add("news-img");

      const contentEl = document.createElement("p");
      contentEl.classList.add("news-content");

      titleEl.textContent = item.title;
      contentEl.textContent = item.content;

      imgEl.src = item.photo;
      imgEl.alt = item.title;

      newsWrapper.appendChild(titleEl);
      newsWrapper.appendChild(imgEl);
      newsWrapper.appendChild(contentEl);

      newsContainer.appendChild(newsWrapper);
    });
  }
});