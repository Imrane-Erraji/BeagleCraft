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
  const imagePreview = document.getElementById("imagePreview");
  const removePhotoBtn = document.getElementById("removePhotoBtn");
  const submitBtn = document.getElementById("submitBtn");
  const toast = document.getElementById("toast");

  const API_URL = "/api/news"; // Base API URL
  const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

  let selectedFile = null;

  // ─────────────────────────────────────
  // Toast helper
  // ─────────────────────────────────────
  function showToast(message, type = "success") {
    toast.textContent = message;
    toast.className = `toast ${type}`;
    toast.classList.remove("hidden");
    // Auto-hide after 5 seconds
    clearTimeout(toast._timeout);
    toast._timeout = setTimeout(() => {
      toast.classList.add("hidden");
    }, 5000);
  }

  function hideToast() {
    toast.classList.add("hidden");
    clearTimeout(toast._timeout);
  }

  // ─────────────────────────────────────
  // File handling
  // ─────────────────────────────────────
  function updateFileUI(file) {
    if (file) {
      fileUploadArea.classList.add("has-file");
      fileLabel.textContent = file.name;
      removePhotoBtn.classList.add("visible");

      // Generate preview
      const reader = new FileReader();
      reader.onload = (e) => {
        imagePreview.src = e.target.result;
        imagePreview.classList.add("visible");
      };
      reader.readAsDataURL(file);
    } else {
      fileUploadArea.classList.remove("has-file");
      fileLabel.textContent = "Choose an image";
      imagePreview.src = "";
      imagePreview.classList.remove("visible");
      removePhotoBtn.classList.remove("visible");
    }
  }

  photoInput.addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) {
      selectedFile = null;
      updateFileUI(null);
      return;
    }

    // Validate file type
    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
    if (!allowedTypes.includes(file.type)) {
      showToast(
        "❌ Invalid file type. Please upload a JPG, PNG, or WebP image.",
        "error",
      );
      photoInput.value = "";
      selectedFile = null;
      updateFileUI(null);
      return;
    }

    // Validate file size
    if (file.size > MAX_FILE_SIZE) {
      showToast("❌ File is too large. Maximum size is 5MB.", "error");
      photoInput.value = "";
      selectedFile = null;
      updateFileUI(null);
      return;
    }

    selectedFile = file;
    updateFileUI(file);
  });

  removePhotoBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    selectedFile = null;
    photoInput.value = "";
    updateFileUI(null);
  });

  // ─────────────────────────────────────
  // Form submission
  // ─────────────────────────────────────
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    hideToast();

    // Validate
    const title = titleInput.value.trim();
    const content = contentInput.value.trim();

    if (!title) {
      showToast("⚠️ Please enter a headline.", "error");
      titleInput.focus();
      return;
    }
    if (title.length < 3) {
      showToast("⚠️ Headline must be at least 3 characters.", "error");
      titleInput.focus();
      return;
    }
    if (!content) {
      showToast("⚠️ Please write the article content.", "error");
      contentInput.focus();
      return;
    }
    if (content.length < 20) {
      showToast(
        "⚠️ Content should be at least 20 characters for a meaningful article.",
        "error",
      );
      contentInput.focus();
      return;
    }
    if (!selectedFile) {
      showToast("⚠️ Please select a featured photo.", "error");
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
        // Note: Do NOT set Content-Type header when sending FormData;
        // the browser sets it automatically with the correct boundary.
      });

      const data = await response.json();

      if (response.ok && data.success) {
        showToast(
          "✅ " + (data.Message || "New post created successfully!"),
          "success",
        );
        // Reset form
        form.reset();
        selectedFile = null;
        updateFileUI(null);
        photoInput.value = "";
        titleInput.focus();
      } else {
        // Handle API-level errors
        const errMsg = data.Message || data.message || "Something went wrong.";
        showToast("❌ " + errMsg, "error");
      }
    } catch (err) {
      console.error("Network/Server error:", err);
      showToast(
        "❌ Network error. Please check your connection and try again.",
        "error",
      );
    } finally {
      submitBtn.classList.remove("loading");
      submitBtn.disabled = false;
    }
  });

  // ─────────────────────────────────────
  // Initial focus for convenience
  // ─────────────────────────────────────
  titleInput.focus();

  console.log("📰 News Dashboard ready — POST →", API_URL);
})();
