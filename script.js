const canvas = document.getElementById("hero-lightpass");
const context = canvas.getContext("2d");

const frameCount = 212;
const currentFrame = index => (
  `frames/frames2/frame_${index.toString().padStart(4, '0')}.jpg`
);

// Loader elements
const loader = document.getElementById('loader');
const loaderProgress = document.getElementById('loader-progress');
const enterBtn = document.getElementById('enter-btn');

// Audio elements
const bgAudio = document.getElementById('bg-audio');
const audioToggle = document.getElementById('audio-toggle');
const audioIcon = document.getElementById('audio-icon');

let isAudioPlaying = false;

// Preload frames and track progress
let loadedCount = 0;
const images = [];

const showEnterButton = () => {
  enterBtn.style.opacity = '1';
  enterBtn.style.pointerEvents = 'auto'; // Ensure it's clickable
};

const preloadImages = () => {
  for (let i = 1; i <= frameCount; i++) {
    const img = new Image();
    img.src = currentFrame(i);
    img.onload = () => {
      loadedCount++;
      const progress = (loadedCount / frameCount) * 100;
      loaderProgress.style.width = `${progress}%`;
      
      if (loadedCount === frameCount) {
        // All images loaded, show Enter button
        setTimeout(showEnterButton, 500);
      }
    };
    img.onerror = () => {
      loadedCount++; // Increment anyway to not block the loader
      if (loadedCount === frameCount) setTimeout(showEnterButton, 500);
    };
    images.push(img);
  }
};

// Fallback: If images take too long or fail, show button anyway after 3 seconds
setTimeout(showEnterButton, 3000);
window.addEventListener('load', showEnterButton);

enterBtn.addEventListener('click', () => {
  // Hide loader immediately
  loader.style.opacity = '0';
  setTimeout(() => {
    loader.style.display = 'none';
  }, 1000);

  // Start audio on user interaction
  bgAudio.volume = 0.5;
  const playPromise = bgAudio.play();
  if (playPromise !== undefined) {
    playPromise.then(() => {
      isAudioPlaying = true;
      audioIcon.innerText = "Sound Off";
    }).catch(e => console.log("Audio autoplay prevented", e));
  }
});

audioToggle.addEventListener('click', () => {
  if (isAudioPlaying) {
    bgAudio.pause();
    isAudioPlaying = false;
    audioIcon.innerText = "Sound On";
  } else {
    bgAudio.play();
    isAudioPlaying = true;
    audioIcon.innerText = "Sound Off";
  }
});

preloadImages();

// Initial Canvas Setup
const initialImg = new Image();
initialImg.src = currentFrame(1);
canvas.width = 1920;
canvas.height = 1080;
initialImg.onload = function() {
  context.drawImage(initialImg, 0, 0);
}

// Scroll Update Logic
const updateImage = index => {
  // Use preloaded image if available
  const img = images[index - 1] || initialImg; 
  context.drawImage(img, 0, 0);
}

// Text Beats sync to scroll progress
// Percentages: 0-15%, 15-40%, 40-65%, 65-85%, 85-100%
const beats = [
  { element: document.getElementById('beat-1'), start: 0, end: 0.15 },
  { element: document.getElementById('beat-2'), start: 0.15, end: 0.40 },
  { element: document.getElementById('beat-3'), start: 0.40, end: 0.65 },
  { element: document.getElementById('beat-4'), start: 0.65, end: 0.85 },
  { element: document.getElementById('beat-5'), start: 0.85, end: 1.00 }
];

const nav = document.getElementById('main-nav');

// Video Player UI Elements
const videoControls = document.getElementById('video-controls');
const stageTitle = document.getElementById('stage-title');
const stageProgress = document.getElementById('stage-progress');
const stageThumb = document.getElementById('stage-thumb');
const frameCounter = document.getElementById('frame-counter');

window.addEventListener('scroll', () => {  
  // Canvas animation logic
  const scrollTop = document.documentElement.scrollTop;
  // Calculate max scroll for just the pinned section (the spacer)
  // We subtract the window height to get the actual scrollable distance of the container
  const scrollContainer = document.getElementById('scroll-container');
  const maxScrollTop = scrollContainer.scrollHeight - window.innerHeight;
  
  // Calculate raw progress inside the pinned section, bounded between 0 and 1
  let scrollFraction = scrollTop / maxScrollTop;
  if (scrollFraction < 0) scrollFraction = 0;
  if (scrollFraction > 1) scrollFraction = 1;

  const frameIndex = Math.min(
    frameCount - 1,
    Math.floor(scrollFraction * frameCount)
  );
  
  requestAnimationFrame(() => updateImage(frameIndex + 1));

  // Sync Text Beats
  let activeTitle = "Hero Pose";
  beats.forEach(beat => {
    // We want the text to be active in the middle of its range
    // and fade out near the edges. 
    // For simplicity, we make it active if scrollFraction is within its range.
    if (scrollFraction >= beat.start && scrollFraction < beat.end) {
      beat.element.classList.add('active');
      activeTitle = beat.element.querySelector('h1, h2').innerText;
    } else {
      beat.element.classList.remove('active');
    }
  });

  // Nav and Video UI fade-in logic
  if (scrollTop > 100) {
    nav.classList.add('visible');
    videoControls.classList.add('visible');
  } else {
    nav.classList.remove('visible');
    videoControls.classList.remove('visible');
  }

  // Update Video Player UI
  const currentF = frameIndex + 1;
  frameCounter.innerText = `${currentF} / ${frameCount}`;
  
  const pct = (scrollFraction * 100).toFixed(2);
  stageProgress.style.width = `${pct}%`;
  stageThumb.style.left = `${pct}%`;
  
  stageTitle.innerText = activeTitle;
});
