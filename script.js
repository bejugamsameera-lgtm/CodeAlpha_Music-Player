/**
 * Aura Music Player - Core Logic
 */

const audio = new Audio();
audio.preload = 'auto';
const playerContainer = document.querySelector('.player-container');
const albumArt = document.querySelector('.album-art');
const songTitle = document.querySelector('.song-title');
const artistName = document.querySelector('.artist-name');
const playPauseBtn = document.querySelector('.btn-play-pause');
const playIcon = document.getElementById('play-icon');
const pauseIcon = document.getElementById('pause-icon');
const prevBtn = document.querySelector('.btn-prev');
const nextBtn = document.querySelector('.btn-next');
const progressBar = document.querySelector('.progress-bar-container');
const progressFill = document.querySelector('.progress-fill');
const currentTimeEl = document.getElementById('current-time');
const durationEl = document.getElementById('duration');
const volumeSlider = document.querySelector('.volume-slider');
const playlistBtn = document.querySelector('.playlist-trigger');
const playlistPanel = document.querySelector('.playlist-panel');
const playlistClose = document.querySelector('.btn-close-playlist');
const playlistItemsContainer = document.querySelector('.playlist-items');

// Playlist Data
const playlist = [
    {
        title: "Neon Dreams",
        artist: "Synthwave Pro",
        cover: "https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?w=400&h=400&fit=crop",
        url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3"
    },
    {
        title: "Midnight Chill",
        artist: "Lofi Girl",
        cover: "https://images.unsplash.com/photo-1493225255756-d9584f8606e9?w=400&h=400&fit=crop",
        url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3"
    },
    {
        title: "Ocean Breeze",
        artist: "Nature Beats",
        cover: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=400&h=400&fit=crop",
        url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3"
    },
    {
        title: "Mountain High",
        artist: "Echoes",
        cover: "https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=400&h=400&fit=crop",
        url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3"
    }
];

let currentIndex = 0;
let isPlaying = false;

// Initialize
function initPlayer() {
    loadSong(currentIndex);
    renderPlaylist();
    updateVolume();
}

function loadSong(index) {
    const song = playlist[index];
    songTitle.textContent = song.title;
    artistName.textContent = song.artist;
    albumArt.src = song.cover;
    
    // Reset progress
    progressFill.style.width = '0%';
    currentTimeEl.textContent = '0:00';
    durationEl.textContent = '0:00';
    
    // Set source
    audio.src = song.url;
    audio.load();
    
    // Highlight current in playlist
    document.querySelectorAll('.playlist-item').forEach((item, i) => {
        item.classList.toggle('current', i === index);
    });
}

function togglePlay() {
    if (isPlaying) {
        pauseSong();
    } else {
        playSong();
    }
}

async function playSong() {
    try {
        isPlaying = true;
        playerContainer.classList.add('playing');
        playIcon.style.display = 'none';
        pauseIcon.style.display = 'block';
        
        // Only show "Loading" if we are actually waiting
        if (audio.readyState < 2) {
            songTitle.classList.add('loading-pulse');
        }

        await audio.play();
        songTitle.classList.remove('loading-pulse');
    } catch (error) {
        songTitle.classList.remove('loading-pulse');
        if (error.name === 'AbortError') {
            console.log('Playback was interrupted.');
        } else {
            console.error('Playback failed:', error);
            isPlaying = false;
            playerContainer.classList.remove('playing');
            playIcon.style.display = 'block';
            pauseIcon.style.display = 'none';
            alert('Cannot play this song. Please try another one.');
        }
    }
}

audio.onerror = () => {
    console.error('Audio load error');
    songTitle.textContent = 'Audio Error';
    isPlaying = false;
};

audio.oncanplay = () => {
    songTitle.classList.remove('loading-pulse');
    songTitle.textContent = playlist[currentIndex].title;
    durationEl.textContent = formatTime(audio.duration);
};

function pauseSong() {
    isPlaying = false;
    playerContainer.classList.remove('playing');
    playIcon.style.display = 'block';
    pauseIcon.style.display = 'none';
    audio.pause();
}

function nextSong() {
    currentIndex = (currentIndex + 1) % playlist.length;
    loadSong(currentIndex);
    if (isPlaying) playSong();
}

function prevSong() {
    currentIndex = (currentIndex - 1 + playlist.length) % playlist.length;
    loadSong(currentIndex);
    if (isPlaying) playSong();
}

function updateProgress(e) {
    const { duration, currentTime } = audio;
    if (isNaN(duration) || duration === 0) return;
    
    const progressPercent = (currentTime / duration) * 100;
    progressFill.style.width = `${progressPercent}%`;
    
    currentTimeEl.textContent = formatTime(currentTime);
    durationEl.textContent = formatTime(duration);
}

function setProgress(e) {
    const width = this.clientWidth;
    const clickX = e.offsetX;
    const duration = audio.duration;
    if (isNaN(duration)) return;
    audio.currentTime = (clickX / width) * duration;
}

function formatTime(time) {
    const min = Math.floor(time / 60);
    const sec = Math.floor(time % 60);
    return `${min}:${sec < 10 ? '0' : ''}${sec}`;
}

function updateVolume() {
    audio.volume = volumeSlider.value / 100;
}

function renderPlaylist() {
    playlistItemsContainer.innerHTML = playlist.map((song, index) => `
        <div class="playlist-item ${index === currentIndex ? 'current' : ''}" onclick="selectFromPlaylist(${index})">
            <img src="${song.cover}" class="item-thumb" alt="${song.title}">
            <div class="item-info">
                <span class="item-title">${song.title}</span>
                <span class="item-artist">${song.artist}</span>
            </div>
        </div>
    `).join('');
}

window.selectFromPlaylist = (index) => {
    currentIndex = index;
    loadSong(currentIndex);
    playSong();
    playlistPanel.classList.remove('active');
};

// Event Listeners
playPauseBtn.addEventListener('click', togglePlay);
nextBtn.addEventListener('click', nextSong);
prevBtn.addEventListener('click', prevSong);
audio.addEventListener('timeupdate', updateProgress);
audio.addEventListener('ended', nextSong); // Autoplay feature
progressBar.addEventListener('click', setProgress);
volumeSlider.addEventListener('input', updateVolume);

playlistBtn.addEventListener('click', () => playlistPanel.classList.add('active'));
playlistClose.addEventListener('click', () => playlistPanel.classList.remove('active'));

// Loading meta data to show duration initially
audio.addEventListener('loadedmetadata', () => {
    durationEl.textContent = formatTime(audio.duration);
});

initPlayer();
