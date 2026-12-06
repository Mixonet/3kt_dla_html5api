document.addEventListener('DOMContentLoaded', () => {
    // ==========================================
    // 1. АУДИО И ВИДЕО УПРАВЛЕНИЕ
    // ==========================================
    const video = document.getElementById('mainVideo');
    const videoPlayBtn = document.getElementById('videoPlayBtn');
    const videoMuteBtn = document.getElementById('videoMuteBtn');
    const videoVolume = document.getElementById('videoVolume');

    videoPlayBtn.addEventListener('click', () => {
        if (video.paused) {
            video.play();
            videoPlayBtn.textContent = 'Пауза';
        } else {
            video.pause();
            videoPlayBtn.textContent = 'Старт';
        }
    });

    videoMuteBtn.addEventListener('click', () => {
        video.muted = !video.muted;
        videoMuteBtn.textContent = video.muted ? 'Включить звук' : 'Выключить звук';
    });

    videoVolume.addEventListener('input', (e) => {
        video.volume = e.target.value;
    });

    const audio = document.getElementById('mainAudio');
    const audioPlayBtn = document.getElementById('audioPlayBtn');
    const audioStopBtn = document.getElementById('audioStopBtn');
    const audioVolume = document.getElementById('audioVolume');
    const audioTime = document.getElementById('audioTime');

    audioPlayBtn.addEventListener('click', () => {
        if (audio.paused) {
            audio.play();
            audioPlayBtn.textContent = 'Пауза';
        } else {
            audio.pause();
            audioPlayBtn.textContent = 'Воспроизвести';
        }
    });

    audioStopBtn.addEventListener('click', () => {
        audio.pause();
        audio.currentTime = 0;
        audioPlayBtn.textContent = 'Воспроизвести';
    });

    audioVolume.addEventListener('input', (e) => {
        audio.volume = e.target.value;
    });

    audio.addEventListener('timeupdate', () => {
        const curM = String(Math.floor(audio.currentTime / 60)).padStart(2, '0');
        const curS = String(Math.floor(audio.currentTime % 60)).padStart(2, '0');
        const durM = String(Math.floor((audio.duration || 177) / 60)).padStart(2, '0');
        const durS = String(Math.floor((audio.duration || 177) % 60)).padStart(2, '0');
        audioTime.textContent = `${curM}:${curS} / ${durM}:${durS}`;
    });

    // ==========================================
    // 2. CANVAS АНИМАЦИЯ (DVD BOUNCE)
    // ==========================================
    const dvdCanvas = document.getElementById('dvdCanvas');
    const dvdCtx = dvdCanvas.getContext('2d');
    const animSpeedInput = document.getElementById('animSpeed');
    const animToggleBtn = document.getElementById('animToggleBtn');

    let boxWidth = 80;
    let boxHeight = 40;
    let posX = 20;
    let posY = 20;
    let dirX = 1;
    let dirY = 1;
    let speed = parseInt(animSpeedInput.value, 10);
    let isAnimated = true;
    let boxColor = '#8c4a27';

    function getRandomColor() {
        const colors = ['#8c4a27', '#4a3728', '#b5651d', '#5c4033', '#704214'];
        return colors[Math.floor(Math.random() * colors.length)];
    }

    function renderAnimation() {
        if (!isAnimated) return;

        dvdCtx.fillStyle = '#fdf8f0';
        dvdCtx.fillRect(0, 0, dvdCanvas.width, dvdCanvas.height);

        posX += dirX * speed;
        posY += dirY * speed;

        if (posX + boxWidth >= dvdCanvas.width || posX <= 0) {
            dirX = -dirX;
            boxColor = getRandomColor();
        }
        if (posY + boxHeight >= dvdCanvas.height || posY <= 0) {
            dirY = -dirY;
            boxColor = getRandomColor();
        }

        dvdCtx.fillStyle = boxColor;
        dvdCtx.fillRect(posX, posY, boxWidth, boxHeight);
        dvdCtx.fillStyle = '#fff';
        dvdCtx.font = 'bold 12px Arial';
        dvdCtx.fillText('DVD-API', posX + 15, posY + 24);

        requestAnimationFrame(renderAnimation);
    }

    animSpeedInput.addEventListener('input', (e) => {
        speed = parseInt(e.target.value, 10);
    });

    animToggleBtn.addEventListener('click', () => {
        isAnimated = !isAnimated;
        if (isAnimated) {
            animToggleBtn.textContent = 'Пауза';
            requestAnimationFrame(renderAnimation);
        } else {
            animToggleBtn.textContent = 'Старт';
        }
    });

    requestAnimationFrame(renderAnimation);

    // ==========================================
    // 3. ДОСКА РИСОВАНИЯ, ФИЛЬТРЫ И СОХРАНЕНИЕ
    // ==========================================
    const editorCanvas = document.getElementById('editorCanvas');
    const editorCtx = editorCanvas.getContext('2d');
    const imageLoader = document.getElementById('imageLoader');
    const brushColor = document.getElementById('brushColor');
    const brushSize = document.getElementById('brushSize');
    const filterSepia = document.getElementById('filterSepia');
    const filterBrightness = document.getElementById('filterBrightness');
    const filterInvert = document.getElementById('filterInvert');
    const clearCanvasBtn = document.getElementById('clearCanvasBtn');
    const saveCanvasBtn = document.getElementById('saveCanvasBtn');

    let isDrawing = false;
    let baseImage = null;

    function applyCanvasFilters() {
        editorCtx.filter = `sepia(${filterSepia.value}%) brightness(${filterBrightness.value}%) invert(${filterInvert.value}%)`;
        if (baseImage) {
            editorCtx.drawImage(baseImage, 0, 0, editorCanvas.width, editorCanvas.height);
        }
    }

    imageLoader.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (event) => {
            const img = new Image();
            img.onload = () => {
                baseImage = img;
                editorCtx.clearRect(0, 0, editorCanvas.width, editorCanvas.height);
                applyCanvasFilters();
            };
            img.src = event.target.result;
        };
        reader.readAsDataURL(file);
    });

    [filterSepia, filterBrightness, filterInvert].forEach(input => {
        input.addEventListener('input', () => {
            if (baseImage) {
                applyCanvasFilters();
            }
        });
    });

    editorCanvas.addEventListener('mousedown', (e) => {
        isDrawing = true;
        editorCtx.beginPath();
        editorCtx.moveTo(e.offsetX, e.offsetY);
    });

    editorCanvas.addEventListener('mousemove', (e) => {
        if (!isDrawing) return;
        editorCtx.filter = 'none'; // Кисть рисует без наложения фильтра контекста
        editorCtx.lineTo(e.offsetX, e.offsetY);
        editorCtx.strokeStyle = brushColor.value;
        editorCtx.lineWidth = brushSize.value;
        editorCtx.lineCap = 'round';
        editorCtx.stroke();
    });

    window.addEventListener('mouseup', () => {
        if (isDrawing) {
            isDrawing = false;
            editorCtx.closePath();
        }
    });

    clearCanvasBtn.addEventListener('click', () => {
        baseImage = null;
        editorCtx.filter = 'none';
        editorCtx.clearRect(0, 0, editorCanvas.width, editorCanvas.height);
    });

    saveCanvasBtn.addEventListener('click', () => {
        const link = document.createElement('a');
        link.download = 'canvas-result.png';
        link.href = editorCanvas.toDataURL('image/png');
        link.click();
    });
});