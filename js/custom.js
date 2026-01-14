var initSpeed = localStorage.getItem("speedFaceBook") || 1;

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

// Function to update YouTube's session storage
function updateFacebookSpeed(speed) {
  try {
    // Update session storage
    const sessionData = sessionStorage.getItem('fb-player-playback-rate');
    if (sessionData) {
      const data = JSON.parse(sessionData);
      data.data = speed;
      sessionStorage.setItem('fb-player-playback-rate', JSON.stringify(data));
    }
  } catch (e) {
    console.error('Error updating YouTube speed:', e);
  }
}

// Function to set video speed
function setVideoSpeed(speed) {
  const listVideo = document.getElementsByTagName(`video`);
  let video = listVideo[1];
  if(listVideo.length ==2){
    video = listVideo[0]
  }
  if (video) {
    video.playbackRate = speed;
    updateFacebookSpeed(speed);
  }
}

// Function to wait for video element and set initial speed
function waitForVideo() {
  const listVideo = document.getElementsByTagName(`video`);
  let video = listVideo[1];
  if(listVideo.length ==2){
    video = listVideo[0]
  }
    if (video) {
    setVideoSpeed(initSpeed);
  } else {
    // If video not found, try again in 500ms
    setTimeout(waitForVideo, 500);
  }
}

// Start waiting for video element
waitForVideo();

// Detect URL changes
let lastUrl = window.location.href;
const urlObserver = new MutationObserver(() => {
  if(window.location.href == "https://www.facebook.com"){
    return;
  }
  if (window.location.href !== lastUrl) {
    lastUrl = window.location.href;
    // URL has changed, wait for new video and set speed
    setTimeout(waitForVideo, 1000);
  }
});

// Start observing URL changes
urlObserver.observe(document.body, { subtree: true, childList: true });

// Add click event listeners to buttons
decreaseBtn.addEventListener('click', () => {
  const listVideo = document.getElementsByTagName(`video`);
  let video = listVideo[1];
  if(listVideo.length ==2){
    video = listVideo[0]
  }  const newSpeed = Math.max(0.25, video.playbackRate - 0.25);
  video.playbackRate = newSpeed;
  initSpeed = newSpeed;
  localStorage.setItem("speedFaceBook", initSpeed);
  speedDisplay.innerHTML = `${newSpeed}`;
  updateFacebookSpeed(newSpeed);
  showControls();
});

increaseBtn.addEventListener('click', () => {
  const listVideo = document.getElementsByTagName(`video`);
  let video = listVideo[1];
  if(listVideo.length ==2){
    video = listVideo[0]
  }  const newSpeed = Math.min(16, video.playbackRate + 0.25);
  video.playbackRate = newSpeed;
  initSpeed = newSpeed;
  localStorage.setItem("speedFaceBook", initSpeed);
  speedDisplay.innerHTML = `${newSpeed}`;
  updateFacebookSpeed(newSpeed);
  showControls();
});

speedDisplay.addEventListener('click', () => {
  const listVideo = document.getElementsByTagName(`video`);
  let video = listVideo[1];
  if(listVideo.length ==2){
    video = listVideo[0]
  }  video.playbackRate = 1;
  initSpeed = 1;
  localStorage.setItem("speedFaceBook", initSpeed);
  speedDisplay.innerHTML = `1`;
  updateFacebookSpeed(1);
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
  
  // Clear any existing timeout
  if (window.hideControlsTimeout) {
    clearTimeout(window.hideControlsTimeout);
  }
  
  // Set timeout to hide controls after 5 seconds
  window.hideControlsTimeout = setTimeout(() => {
    controlsContainer.classList.add('hidden');
  }, 5000);
}

// Show controls initially and set timeout to hide them
showControls();

// Replace deprecated onkeypress with addEventListener
document.addEventListener('keydown', function(evt) {
  // Only respond to single key presses, not combinations
  if (evt.ctrlKey || evt.altKey || evt.shiftKey || evt.metaKey) {
    return;
  }
  const listVideo = document.getElementsByTagName(`video`);
  let video = listVideo[1];
  if(listVideo.length ==2){
    video = listVideo[0]
  }
  var speed = video.playbackRate;
  var charStr = evt.key;
  
  if (charStr === "z" || charStr === "Z") {
    speed = Math.max(0.25, speed - 0.25);
    video.playbackRate = speed;
    initSpeed = speed;
  }
  if (charStr === "x" || charStr === "X") {
    speed = Math.min(16, speed + 0.25);
    video.playbackRate = speed;
    initSpeed = speed;
  }
  localStorage.setItem("speedFaceBook", initSpeed);
  speedDisplay.innerHTML = `<i class="fas fa-tachometer-alt icon"></i> ${speed}`;
  updateFacebookSpeed(speed);
  showControls();
});
const listVideoF = document.getElementsByTagName(`video`);
let videoF = listVideoF[1];
if(listVideoF.length ==2){
  videoF = listVideoF[0]
}
videoF.playbackRate = initSpeed;