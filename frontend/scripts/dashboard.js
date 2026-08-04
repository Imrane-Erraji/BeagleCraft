(function () {
  // ─────────────────────────────────────
  // DOM references
  // ─────────────────────────────────────
  const form = document.getElementById("newsForm");
  const titleInput = document.getElementById("title");
  const contentInput = document.getElementById("content");
  const photoInput = document.getElementById("photo");
  const fileUploadArea = document.getElementById("fileUploadArea");
  const fileLabel = document.getElementById("fileLabel");
  const fileMeta = document.getElementById("fileMeta");
  const dimsLabel = document.getElementById("dimsLabel");
  const sizeLabel = document.getElementById("sizeLabel");
  const imagePreview = document.getElementById("imagePreview");
  const removePhotoBtn = document.getElementById("removePhotoBtn");
  const submitBtn = document.getElementById("submitBtn");
  const toast = document.getElementById("toast");
  const titleError = document.getElementById("titleError");
  const contentError = document.getElementById("contentError");
  const photoError = document.getElementById("photoError");

  const API_URL = "/api/news";
  const newsTableBody = document.getElementById("newsTableBody");
  const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
  const ALLOWED_TYPES = ["image/jpeg", "image/png"];
  const MIN_ASPECT_RATIO = 1.2;

  let selectedFile = null;

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatDate(value) {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "-";
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    }).format(date);
  }

  async function loadNewsTable() {
    newsTableBody.innerHTML = '<tr><td colspan="5" class="loading-row">Loading...</td></tr>';

    try {
      const response = await fetch(API_URL);
      if (!response.ok) throw new Error("Failed to fetch news");

      const newsItems = await response.json();
      if (!Array.isArray(newsItems) || newsItems.length === 0) {
        newsTableBody.innerHTML = '<tr><td colspan="5" class="empty-state">No news yet.</td></tr>';
        return;
      }

      newsTableBody.innerHTML = newsItems
        .map((item, index) => {
          const deleteButton =
            index === 0
              ? `<button class="row-action-btn delete" data-id="${escapeHtml(item.id)}">Delete</button>`
              : "";

          return `
            <tr data-id="${escapeHtml(item.id)}">
              <td class="col-photo">
                <img src="${escapeHtml(item.photo)}" alt="${escapeHtml(item.title)}" />
              </td>
              <td class="col-title">${escapeHtml(item.title)}</td>
              <td class="col-content">${escapeHtml(item.content)}</td>
              <td>${formatDate(item.date)}</td>
              <td class="col-actions">${deleteButton}</td>
            </tr>
          `;
        })
        .join("");
    } catch (error) {
      console.error(error);
      newsTableBody.innerHTML = '<tr><td colspan="5" class="empty-state">Unable to load news at this time.</td></tr>';
    }
  }

  newsTableBody.addEventListener("click", async (event) => {
    const deleteButton = event.target.closest("button.delete");
    if (!deleteButton) return;

    const id = deleteButton.dataset.id;
    if (!id) return;

    if (!confirm("Delete the latest news item?")) return;

    deleteButton.disabled = true;

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
      });
      const data = await response.json();

      if (response.ok && data.success) {
        showToast(data.Message || data.message || "News deleted successfully!", "success");
        await loadNewsTable();
      } else {
        showToast(data.Message || data.message || "Unable to delete news.", "error");
        deleteButton.disabled = false;
      }
    } catch (error) {
      console.error(error);
      showToast("Delete request failed. Please try again.", "error");
      deleteButton.disabled = false;
    }
  });

  // ─────────────────────────────────────
  // Toast helper
  // ─────────────────────────────────────
  function showToast(message, type = "success") {
    toast.textContent = message;
    toast.className = `toast ${type}`;
    toast.classList.remove("hidden");
    clearTimeout(toast._timeout);
    toast._timeout = setTimeout(() => {
      toast.classList.add("hidden");
    }, 5000);
  }

  function hideToast() {
    toast.classList.add("hidden");
    clearTimeout(toast._timeout);
  }

  function formatBytes(bytes) {
    return (bytes / (1024 * 1024)).toFixed(2) + " MB";
  }

  // ─────────────────────────────────────
  // Inline field error helpers
  // ─────────────────────────────────────
  function setFieldError(errorEl, inputEl, message) {
    errorEl.textContent = message;
    errorEl.classList.add("visible");
    if (inputEl) inputEl.classList.add("invalid");
  }

  function clearFieldError(errorEl, inputEl) {
    errorEl.textContent = "";
    errorEl.classList.remove("visible");
    if (inputEl) inputEl.classList.remove("invalid");
  }

  function clearAllFieldErrors() {
    clearFieldError(titleError, titleInput);
    clearFieldError(contentError, contentInput);
    clearFieldError(photoError, null);
  }

  // ─────────────────────────────────────
  // File UI helpers
  // ─────────────────────────────────────
  function clearFileUI() {
    fileUploadArea.classList.remove("has-file", "has-error");
    fileLabel.textContent = "Choose an image";
    imagePreview.src = "";
    imagePreview.classList.remove("visible");
    removePhotoBtn.classList.remove("visible");
    fileMeta.classList.remove("visible");
    dimsLabel.textContent = "";
    sizeLabel.textContent = "";
  }

  function setFileUIError(file) {
    fileUploadArea.classList.remove("has-file");
    fileUploadArea.classList.add("has-error");
    fileLabel.textContent = file ? file.name : "Choose an image";
    imagePreview.src = "";
    imagePreview.classList.remove("visible");
    removePhotoBtn.classList.remove("visible");
    fileMeta.classList.remove("visible");
  }

  function setFileUISuccess(file, dataUrl, width, height) {
    fileUploadArea.classList.remove("has-error");
    fileUploadArea.classList.add("has-file");
    fileLabel.textContent = file.name;
    imagePreview.src = dataUrl;
    imagePreview.classList.add("visible");
    removePhotoBtn.classList.add("visible");
    dimsLabel.textContent = `${width} × ${height} px`;
    sizeLabel.textContent = formatBytes(file.size);
    fileMeta.classList.add("visible");
  }

  // ─────────────────────────────────────
  // validation
  // ─────────────────────────────────────
  function processFile(file) {
    clearFieldError(photoError, null);

    if (!file) {
      selectedFile = null;
      clearFileUI();
      return;
    }

    // Validate type (PNG or JPG only)
    if (!ALLOWED_TYPES.includes(file.type)) {
      setFieldError(photoError, null, "Only PNG or JPG images are allowed.");
      photoInput.value = "";
      selectedFile = null;
      setFileUIError(null);
      return;
    }

    // Validate size (max 10MB)
    if (file.size > MAX_FILE_SIZE) {
      setFieldError(
        photoError,
        null,
        `File is too large (${formatBytes(file.size)}). Maximum size is 10MB.`,
      );
      photoInput.value = "";
      selectedFile = null;
      setFileUIError(null);
      return;
    }

    // Read file and validate dimensions (landscape only)
    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target.result;
      const img = new Image();
      img.onload = () => {
        const w = img.naturalWidth;
        const h = img.naturalHeight;
        const ratio = w / h;

        if (w <= h) {
          setFieldError(
            photoError,
            null,
            `Image must be landscape (wider than tall). Got ${w}×${h}.`,
          );
          photoInput.value = "";
          selectedFile = null;
          setFileUIError(file);
          return;
        }

        if (ratio < MIN_ASPECT_RATIO) {
          setFieldError(
            photoError,
            null,
            `Image is too close to square (${w}×${h}). Use a wider landscape shape, like 1920×1080.`,
          );
          photoInput.value = "";
          selectedFile = null;
          setFileUIError(file);
          return;
        }

        // All checks passed
        selectedFile = file;
        clearFieldError(photoError, null);
        setFileUISuccess(file, dataUrl, w, h);
      };
      img.onerror = () => {
        setFieldError(
          photoError,
          null,
          "Could not read this image. It may be corrupted.",
        );
        photoInput.value = "";
        selectedFile = null;
        setFileUIError(null);
      };
      img.src = dataUrl;
    };
    reader.onerror = () => {
      setFieldError(photoError, null, "Failed to read the file.");
      photoInput.value = "";
      selectedFile = null;
      setFileUIError(null);
    };
    reader.readAsDataURL(file);
  }

  titleInput.addEventListener("input", () => {
    if (titleError.classList.contains("visible")) {
      clearFieldError(titleError, titleInput);
    }
  });
  contentInput.addEventListener("input", () => {
    if (contentError.classList.contains("visible")) {
      clearFieldError(contentError, contentInput);
    }
  });

  // ─────────────────────────────────────
  // Event listeners
  // ─────────────────────────────────────
  photoInput.addEventListener("change", (e) => {
    processFile(e.target.files[0]);
  });

  fileUploadArea.addEventListener("dragover", (e) => {
    e.preventDefault();
    fileUploadArea.classList.add("dragover");
  });
  fileUploadArea.addEventListener("dragleave", () => {
    fileUploadArea.classList.remove("dragover");
  });
  fileUploadArea.addEventListener("drop", (e) => {
    e.preventDefault();
    fileUploadArea.classList.remove("dragover");
    if (e.dataTransfer.files && e.dataTransfer.files.length) {
      photoInput.files = e.dataTransfer.files;
      processFile(e.dataTransfer.files[0]);
    }
  });

  removePhotoBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    e.preventDefault();
    selectedFile = null;
    photoInput.value = "";
    clearFileUI();
    clearFieldError(photoError, null);
  });

  // ─────────────────────────────────────
  // Form submission
  // ─────────────────────────────────────
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    hideToast();
    clearAllFieldErrors();

    // Validate
    const title = titleInput.value.trim();
    const content = contentInput.value.trim();
    let hasError = false;
    let firstInvalidField = null;

    if (!title) {
      setFieldError(titleError, titleInput, "Please enter a headline.");
      hasError = true;
      firstInvalidField = firstInvalidField || titleInput;
    } else if (title.length < 3) {
      setFieldError(
        titleError,
        titleInput,
        "Headline must be at least 3 characters.",
      );
      hasError = true;
      firstInvalidField = firstInvalidField || titleInput;
    }

    if (!content) {
      setFieldError(
        contentError,
        contentInput,
        "Please write the article content.",
      );
      hasError = true;
      firstInvalidField = firstInvalidField || contentInput;
    } else if (content.length < 20) {
      setFieldError(
        contentError,
        contentInput,
        "Content should be at least 20 characters for a meaningful article.",
      );
      hasError = true;
      firstInvalidField = firstInvalidField || contentInput;
    }

    if (!selectedFile) {
      setFieldError(
        photoError,
        null,
        "Please select a valid featured photo.",
      );
      hasError = true;
    }

    if (hasError) {
      if (firstInvalidField) firstInvalidField.focus();
      return;
    }

    // Build FormData
    const formData = new FormData();
    formData.append("title", title);
    formData.append("content", content);
    formData.append("photo", selectedFile);

    // Show loading state
    submitBtn.classList.add("loading");
    submitBtn.disabled = true;

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (response.ok && data.success) {
        showToast(data.message || "New post created successfully!", "success");
        form.reset();
        selectedFile = null;
        clearFileUI();
        clearAllFieldErrors();
        photoInput.value = "";
        titleInput.focus();
      } else {
        const errMsg = data.message || "Something went wrong.";
        showToast(errMsg, "error");
      }
    } catch (err) {
      console.error("Network/Server error:", err);
      showToast(
        "Network error. Please check your connection and try again.",
        "error",
      );
    } finally {
      submitBtn.classList.remove("loading");
      submitBtn.disabled = false;
    }
  });

  titleInput.focus();
  loadNewsTable();
})();