var initSpeed = parseFloat(localStorage.getItem("speedFaceBook")) || 1;

// Add Font Awesome CSS
const fontAwesome = document.createElement('link');
fontAwesome.rel = 'stylesheet';
document.head.appendChild(fontAwesome);

// Create speed display div
const speedDisplay = document.createElement('div');
speedDisplay.id = 'speedDisplay';
speedDisplay.innerHTML = `${initSpeed}`;

// Create container for controls
const controlsContainer = document.createElement('div');
controlsContainer.id = 'controlsContainer';

// Create decrease speed button
const decreaseBtn = document.createElement('button');
decreaseBtn.id = 'decreaseBtn';
decreaseBtn.innerHTML = '-';

// Create increase speed button
const increaseBtn = document.createElement('button');
increaseBtn.id = 'increaseBtn';
increaseBtn.innerHTML = '+';

// Keep track of the video we've already attached listeners to,
// so we can re-apply the chosen speed whenever Facebook resets it
// (e.g. after seeking, quality switch, or swapping the <video> element).
let trackedVideo = null;

// Function to get the video element that is currently relevant
function getActiveVideo() {
  const listVideo = document.getElementsByTagName('video');
  let video = listVideo[1];
  if (listVideo.length === 2) {
    video = listVideo[0];
  }
  return video || listVideo[0] || null;
}

// Function to update Facebook's session storage
function updateFacebookSpeed(speed) {
  try {
    const sessionData = sessionStorage.getItem('fb-player-playback-rate');
    if (sessionData) {
      const data = JSON.parse(sessionData);
      data.data = speed;
      sessionStorage.setItem('fb-player-playback-rate', JSON.stringify(data));
    }
  } catch (e) {
    console.error('Error updating Facebook speed:', e);
  }
}

// Function to set video speed on the currently active video
function setVideoSpeed(speed) {
  initSpeed = speed;
  localStorage.setItem("speedFaceBook", speed);
  speedDisplay.innerHTML = `${speed}`;
  updateFacebookSpeed(speed);

  const video = getActiveVideo();
  if (video) {
    video.playbackRate = speed;
  }
}

// Re-apply the chosen speed if the video's rate drifted away from it
// (Facebook resets playbackRate to 1 on events like seeking/loadedmetadata).
function enforceSpeed() {
  const video = getActiveVideo();
  if (video && video.playbackRate !== initSpeed) {
    video.playbackRate = initSpeed;
  }
}

// Attach listeners to a video element so the chosen speed survives
// seeking, quality changes, and the element being reloaded.
function attachVideoListeners(video) {
  if (!video || video === trackedVideo) {
    return;
  }
  trackedVideo = video;
  ['loadedmetadata', 'seeked', 'seeking', 'play', 'playing', 'ratechange', 'durationchange'].forEach((evt) => {
    video.addEventListener(evt, enforceSpeed);
  });
  video.playbackRate = initSpeed;
}

// Function to wait for video element, attach listeners and set initial speed
function waitForVideo() {
  const video = getActiveVideo();
  if (video) {
    attachVideoListeners(video);
    setVideoSpeed(initSpeed);
  } else {
    setTimeout(waitForVideo, 500);
  }
}

// Start waiting for video element
waitForVideo();

// Periodically check whether Facebook swapped the video element,
// and keep enforcing the chosen speed on the active one.
setInterval(() => {
  const video = getActiveVideo();
  if (video && video !== trackedVideo) {
    attachVideoListeners(video);
  }
  enforceSpeed();
}, 500);

// Detect URL changes
let lastUrl = window.location.href;
const urlObserver = new MutationObserver(() => {
  if (window.location.href === "https://www.facebook.com") {
    return;
  }
  if (window.location.href !== lastUrl) {
    lastUrl = window.location.href;
    trackedVideo = null;
    setTimeout(waitForVideo, 1000);
  }
});

// Start observing URL changes
urlObserver.observe(document.body, { subtree: true, childList: true });

// Add click event listeners to buttons
decreaseBtn.addEventListener('click', () => {
  const newSpeed = Math.max(0.25, initSpeed - 0.25);
  setVideoSpeed(newSpeed);
  showControls();
});

increaseBtn.addEventListener('click', () => {
  const newSpeed = Math.min(16, initSpeed + 0.25);
  setVideoSpeed(newSpeed);
  showControls();
});

speedDisplay.addEventListener('click', () => {
  setVideoSpeed(1);
  showControls();
});

// Add elements to container
controlsContainer.appendChild(decreaseBtn);
controlsContainer.appendChild(speedDisplay);
controlsContainer.appendChild(increaseBtn);
document.body.appendChild(controlsContainer);

// Function to show controls
function showControls() {
  controlsContainer.classList.remove('hidden');

  if (window.hideControlsTimeout) {
    clearTimeout(window.hideControlsTimeout);
  }

  window.hideControlsTimeout = setTimeout(() => {
    controlsContainer.classList.add('hidden');
  }, 5000);
}

// Show controls initially and set timeout to hide them
showControls();

// Replace deprecated onkeypress with addEventListener
document.addEventListener('keydown', function(evt) {
  if (evt.ctrlKey || evt.altKey || evt.shiftKey || evt.metaKey) {
    return;
  }
  const charStr = evt.key;
  let newSpeed = initSpeed;

  if (charStr === "z" || charStr === "Z") {
    newSpeed = Math.max(0.25, initSpeed - 0.25);
  } else if (charStr === "x" || charStr === "X") {
    newSpeed = Math.min(16, initSpeed + 0.25);
  } else {
    return;
  }

  setVideoSpeed(newSpeed);
  speedDisplay.innerHTML = `<i class="fas fa-tachometer-alt icon"></i> ${newSpeed}`;
  showControls();
});
