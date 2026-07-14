const sideBarMenu = document.querySelector(".sidebar")
const sideBarOpenBtn = document.querySelector(".sidebar-open-btn")
const sideBarCloseBtn = document.querySelector(".sidebar-close-btn")
const blurDiv = document.querySelector(".blurDiv")

document.querySelectorAll('.side-list li').forEach(item => {
  item.addEventListener('click', function() {
    const targetPage = this.getAttribute('data-link');
    
    if (targetPage) {
      window.location.href = targetPage;
    }
  });
});

sideBarOpenBtn.addEventListener("click", ()=>{
  sideBarMenu.classList.toggle("active")
  blurDiv.classList.toggle("active")
})
sideBarCloseBtn.addEventListener("click", ()=>{
  blurDiv.classList.toggle("active")
  sideBarMenu.classList.toggle("active")
})

document.addEventListener("click", (event) => {
  if (!sideBarMenu.contains(event.target) && !sideBarOpenBtn.contains(event.target)) {
    sideBarMenu.classList.remove("active")
    blurDiv.classList.remove("active")
  }
});

const copyIpBtn = document.querySelector('.copy-ip');
const ipToCopy = document.querySelector('.ip-adress').innerText;
const copied = document.querySelector('.copied');

copyIpBtn.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(ipToCopy);
    
    // Optional: Visual feedback
    copied.style.display = "block"
    
    setTimeout(() => {
      copied.style.display = "none"
    }, 2000);
    
  } catch (err) {
    console.error('Failed to copy: ', err);
  }
});

const discordLink = document.querySelector(".discord-link");
discordLink.addEventListener("click", ()=>{
  window.open("https://discord.gg/pTCVmu2vC", "_blank")
})

document.querySelector('.play-now').addEventListener('click', () => {
    const footerBanner = document.getElementById('play-now');
    
    footerBanner.scrollIntoView({
        behavior: 'smooth', 
        block: 'start'      
    });
});

const viewport = document.querySelector('.slider-viewport');
const track = document.querySelector('.slider-track');
const dotsContainer = document.querySelector('.slider-dots');
const originalSlides = Array.from(track.children);
const slideCount = originalSlides.length;

const AUTOPLAY_DELAY = 4000;
const TRANSITION = 'transform 0.5s ease';

// --- Clone first & last slide for infinite loop illusion ---
const firstClone = originalSlides[0].cloneNode(true);
const lastClone = originalSlides[slideCount - 1].cloneNode(true);
track.appendChild(firstClone);
track.insertBefore(lastClone, originalSlides[0]);

const allSlides = Array.from(track.children); // [lastClone, ...original, firstClone]
let currentIndex = 1; // start at first real slide
let slideWidth = viewport.offsetWidth;
let isAnimating = false; // guard against overlapping transitions

function setPosition(withTransition = true) {
  track.style.transition = withTransition ? TRANSITION : 'none';
  track.style.transform = `translateX(${-currentIndex * slideWidth}px)`;
}

// Force the browser to paint the current transform/transition state
// before we change anything else — without this, "instant" jumps get
// batched with the next animated move and appear to scroll through
// every slide.
function forceReflow() {
  // eslint-disable-next-line no-unused-expressions
  track.offsetHeight;
}

// Initial position (no transition on load)
setPosition(false);
forceReflow();

// --- Dots (only for real slides) ---
originalSlides.forEach((_, i) => {
  const dot = document.createElement('div');
  dot.classList.add('dot');
  if (i === 0) dot.classList.add('active');
  dot.addEventListener('click', () => {
    if (isAnimating) return;
    goToSlide(i + 1); // +1 to account for prepended clone
    resetAutoplay();
  });
  dotsContainer.appendChild(dot);
});
const dots = document.querySelectorAll('.dot');

function updateDots() {
  const realIndex = getRealIndex();
  dots.forEach(d => d.classList.remove('active'));
  dots[realIndex].classList.add('active');
}

function getRealIndex() {
  if (currentIndex === 0) return slideCount - 1;
  if (currentIndex === allSlides.length - 1) return 0;
  return currentIndex - 1;
}

function goToSlide(index) {
  if (isAnimating) return;
  isAnimating = true;
  currentIndex = index;
  setPosition(true);
  updateDots();
}

// --- Handle infinite loop jump after transition ends ---
track.addEventListener('transitionend', (e) => {
  if (e.target !== track || e.propertyName !== 'transform') return;

  if (currentIndex === 0) {
    currentIndex = allSlides.length - 2; // real last slide
    setPosition(false);
    forceReflow(); // commit the jump before transitions can run again
  } else if (currentIndex === allSlides.length - 1) {
    currentIndex = 1; // real first slide
    setPosition(false);
    forceReflow();
  }

  updateDots();
  isAnimating = false;
});

// --- Autoplay ---
let autoplayInterval;
function startAutoplay() {
  autoplayInterval = setInterval(() => {
    if (!isAnimating) goToSlide(currentIndex + 1);
  }, AUTOPLAY_DELAY);
}
function stopAutoplay() {
  clearInterval(autoplayInterval);
}
function resetAutoplay() {
  stopAutoplay();
  startAutoplay();
}

// --- Drag / Swipe (mouse + touch via Pointer Events) ---
let isDragging = false;
let startX = 0;
let currentTranslate = 0;
let prevTranslate = 0;

track.addEventListener('pointerdown', (e) => {
  if (e.target.closest('button')) return;
  if (isAnimating) return;

  isDragging = true;
  startX = e.clientX;
  prevTranslate = -currentIndex * slideWidth;
  track.classList.add('dragging');
  stopAutoplay();
  track.setPointerCapture(e.pointerId);
});

track.addEventListener('pointermove', (e) => {
  if (!isDragging) return;
  let dx = e.clientX - startX;

  const maxDrag = slideWidth;
  dx = Math.max(-maxDrag, Math.min(maxDrag, dx));

  currentTranslate = prevTranslate + dx;
  track.style.transform = `translateX(${currentTranslate}px)`;
});

track.addEventListener('pointerup', (e) => {
  if (!isDragging) return;
  isDragging = false;
  track.classList.remove('dragging');

  const dx = e.clientX - startX;
  const threshold = slideWidth * 0.2;

  if (dx < -threshold) {
    goToSlide(currentIndex + 1);
  } else if (dx > threshold) {
    goToSlide(currentIndex - 1);
  } else {
    setPosition(true); // snap back
  }
  resetAutoplay();
});

track.addEventListener('pointercancel', () => {
  isDragging = false;
  track.classList.remove('dragging');
  setPosition(true);
  resetAutoplay();
});

// --- Recalculate on resize ---
window.addEventListener('resize', () => {
  slideWidth = viewport.offsetWidth;
  setPosition(false);
  forceReflow();
});

startAutoplay();