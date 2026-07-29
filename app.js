// ===== 密码保护 =====
const PASSWORD = '20240305'; // 密码：在一起的日期

function checkPassword() {
    const input = document.getElementById('passwordInput').value;
    const error = document.getElementById('passwordError');
    
    if (input === PASSWORD) {
        localStorage.setItem('loveAccess', 'true');
        document.getElementById('passwordGate').classList.add('hidden');
        document.body.style.overflow = '';
    } else {
        error.textContent = '密码错误，请重试';
        document.getElementById('passwordInput').value = '';
    }
}

// 回车键提交
document.getElementById('passwordInput').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') checkPassword();
});

// 检查是否已验证
if (localStorage.getItem('loveAccess') === 'true') {
    document.getElementById('passwordGate').classList.add('hidden');
} else {
    document.body.style.overflow = 'hidden';
}

// ===== 全局变量 =====
const bgMusic = document.getElementById('bgMusic');
const musicBtn = document.getElementById('musicBtn');
let isPlaying = false;

// 歌曲列表
const playlist = [
    'music/Gareth.T - 玻璃.mp3',
    'music/房祖名,龚芝怡 - 最好的我.mp3',
    'music/接个吻，开一枪,沈以诚,薛明媛 - 失眠飞行.mp3',
];
let songIdx = 0;

// ===== 音乐 =====
function shuffleMusic(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
}
shuffleMusic(playlist);

function playSong(i) {
    songIdx = i;
    bgMusic.src = playlist[songIdx];
    bgMusic.load();
    bgMusic.play().then(() => {
        isPlaying = true;
        musicBtn.textContent = '🎵';
    }).catch(() => {});
}

bgMusic.addEventListener('ended', () => {
    songIdx = (songIdx + 1) % playlist.length;
    if (songIdx === 0) shuffleMusic(playlist);
    playSong(songIdx);
});

musicBtn.addEventListener('click', () => {
    if (isPlaying) {
        bgMusic.pause();
        musicBtn.textContent = '🔇';
    } else {
        playSong(songIdx);
    }
    isPlaying = !isPlaying;
});

// 立即尝试播放
playSong(0);

// 用户交互时播放
function tryPlay() {
    if (!isPlaying) playSong(0);
    document.removeEventListener('click', tryPlay);
    document.removeEventListener('touchstart', tryPlay);
}
document.addEventListener('click', tryPlay);
document.addEventListener('touchstart', tryPlay);

// ===== 计时器 =====
const startTime = new Date("2024-03-05T00:00:00").getTime() / 1000 - 86400;
new FlipTimer(startTime).start();
document.querySelector('#fliptimer').classList.toggle('fliptimer__theme-light');

// ===== 面板控制 =====
function openPanel(type) {
    const panel = document.getElementById(type === 'plans' ? 'panelPlans' : 'panelDiary');
    panel.classList.add('active');
    document.getElementById('pageHome').classList.add('hidden');
    if (type === 'plans') {
        document.getElementById('planDate').value = today();
        loadPlans();
    } else {
        loadDiary();
    }
}

function closePanel(type) {
    const panel = document.getElementById(type === 'plans' ? 'panelPlans' : 'panelDiary');
    panel.classList.remove('active');
    document.getElementById('pageHome').classList.remove('hidden');
}

function today() { return new Date().toISOString().split('T')[0]; }
function now() { return new Date().toLocaleString('zh-CN'); }
function esc(t) { const d = document.createElement('div'); d.textContent = t; return d.innerHTML; }

// ===== 未来计划 =====
function getPlans() { return JSON.parse(localStorage.getItem('futurePlans') || '[]'); }
function savePlans(d) { localStorage.setItem('futurePlans', JSON.stringify(d)); }

function addPlan() {
    const title = document.getElementById('planTitle').value.trim();
    const desc = document.getElementById('planDesc').value.trim();
    const date = document.getElementById('planDate').value || today();
    if (!title) return alert('请输入计划标题～');
    const plans = getPlans();
    plans.unshift({ id: Date.now(), title, desc, date, done: false, time: now() });
    savePlans(plans);
    loadPlans();
    document.getElementById('planTitle').value = '';
    document.getElementById('planDesc').value = '';
}

function togglePlan(id) {
    const plans = getPlans();
    const p = plans.find(x => x.id === id);
    if (p) { p.done = !p.done; savePlans(plans); loadPlans(); }
}

function delPlan(id) {
    if (!confirm('确定删除？')) return;
    savePlans(getPlans().filter(x => x.id !== id));
    loadPlans();
}

function loadPlans() {
    const el = document.getElementById('plansList');
    const plans = getPlans().sort((a, b) => new Date(b.date) - new Date(a.date));
    if (!plans.length) { el.innerHTML = '<div class="empty"><div class="empty-icon">📋</div><p>还没有计划，快和TA一起规划吧！</p></div>'; return; }
    el.innerHTML = plans.map((p, i) => `
        <div class="tl-item ${p.done ? 'done' : ''}" style="animation-delay:${i * .08}s">
            <div class="tl-date">📅 ${p.date}</div>
            <div class="tl-card">
                <div class="tl-title">${esc(p.title)}</div>
                ${p.desc ? `<div class="tl-content">${esc(p.desc)}</div>` : ''}
                <div class="tl-actions">
                    <button class="btn-sm btn-del" onclick="delPlan(${p.id})">删除</button>
                    <button class="btn-sm btn-done" onclick="togglePlan(${p.id})">${p.done ? '取消完成' : '✓ 完成'}</button>
                </div>
            </div>
        </div>
    `).join('');
}

// ===== 恋爱日常 =====
function getDiary() { return JSON.parse(localStorage.getItem('loveDiary') || '[]'); }
function saveDiary(d) { localStorage.setItem('loveDiary', JSON.stringify(d)); }

function addDiary() {
    const title = document.getElementById('diaryTitle').value.trim();
    const content = document.getElementById('diaryContent').value.trim();
    const mood = document.getElementById('diaryMood').value;
    if (!title && !content) return alert('记录点什么吧～');
    const d = getDiary();
    const n = new Date();
    d.unshift({ id: Date.now(), title: title || '日常记录', content, mood, date: n.toISOString().split('T')[0], time: n.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }), created: now() });
    saveDiary(d);
    loadDiary();
    document.getElementById('diaryTitle').value = '';
    document.getElementById('diaryContent').value = '';
}

function delDiary(id) {
    if (!confirm('确定删除？')) return;
    saveDiary(getDiary().filter(x => x.id !== id));
    loadDiary();
}

function loadDiary() {
    const el = document.getElementById('diaryList');
    const diary = getDiary().sort((a, b) => new Date(b.date + ' ' + b.time) - new Date(a.date + ' ' + a.time));
    if (!diary.length) { el.innerHTML = '<div class="empty"><div class="empty-icon">📔</div><p>还没有记录，快记录甜蜜日常吧！</p></div>'; return; }
    el.innerHTML = diary.map((d, i) => `
        <div class="tl-item" style="animation-delay:${i * .08}s">
            <div class="tl-date">${d.date} ${d.time}</div>
            <div class="tl-card">
                <div class="tl-header">
                    <span class="tl-mood">${d.mood}</span>
                    <span class="tl-title">${esc(d.title)}</span>
                </div>
                ${d.content ? `<div class="tl-content">${esc(d.content)}</div>` : ''}
                <div class="tl-actions">
                    <button class="btn-sm btn-del" onclick="delDiary(${d.id})">删除</button>
                </div>
            </div>
        </div>
    `).join('');
}

// ESC关闭
document.addEventListener('keydown', e => {
    if (e.key === 'Escape') { closePanel('plans'); closePanel('diary'); }
});

// ===== 照片墙 =====
document.addEventListener('DOMContentLoaded', () => {
    const gallery = document.getElementById('photoWall');
    const columns = gallery.querySelectorAll('.wall-col');
    const loading = document.getElementById('loading-screen');

    let scrollSpeed = 0.7;
    let scrollPosition = 0;
    let isLoaded = false;

    function shuffle(arr) {
        const a = [...arr];
        for (let i = a.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [a[i], a[j]] = [a[j], a[i]];
        }
        return a;
    }

    const allPhotos = shuffle(photoUrls);
    let photoIndex = 0;

    function getRandomImage() {
        const img = allPhotos[photoIndex % allPhotos.length];
        photoIndex++;
        return img;
    }

    const cv = document.getElementById('heartCanvas');
    const ctx = cv.getContext('2d');
    cv.width = cv.height = 210;
    const cx = 105, cy = 105;
    const particles = [];
    const particleCount = 500;
    let progressPercent = 0;

    function heartFunction(t) {
        return {
            x: cx + 60 * Math.sin(t) ** 3,
            y: cy - 50 * Math.cos(t) + 20 * Math.cos(2 * t) + 10 * Math.cos(3 * t) + 5 * Math.cos(4 * t)
        };
    }

    for (let i = 0; i < particleCount; i++) {
        let t = (Math.PI * 2 * i) / particleCount;
        let pos = heartFunction(t);
        particles.push({
            x: pos.x + (Math.random() - 0.5) * 11,
            y: pos.y + (Math.random() - 0.5) * 11,
            alpha: 0
        });
    }

    function drawParticles() {
        ctx.clearRect(0, 0, 210, 210);
        particles.forEach((p, index) => {
            if (index / particleCount < progressPercent / 100) {
                p.alpha = Math.min(p.alpha + 0.02, 1);
            }
            ctx.fillStyle = `rgba(255, 20, 147, ${p.alpha})`;
            ctx.beginPath();
            ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
            ctx.fill();
        });
    }

    let totalImages = columns.length * 6;
    let loadedImages = 0;

    function updateLoadingProgress() {
        loadedImages++;
        progressPercent = Math.round((loadedImages / totalImages) * 100);
        drawParticles();

        if (loadedImages === totalImages) {
            setTimeout(() => {
                loading.classList.add("hidden");
                isLoaded = true;
                requestAnimationFrame(autoScroll);
            }, 500);
        }
    }

    function initializeGallery() {
        columns.forEach((column) => {
            for (let i = 0; i < 6; i++) {
                const newDiv = document.createElement("div");
                const newImg = document.createElement("img");
                newImg.src = getRandomImage();
                newImg.alt = "";
                newImg.onload = updateLoadingProgress;
                newImg.onerror = updateLoadingProgress;
                newDiv.appendChild(newImg);
                column.appendChild(newDiv);
            }
        });
    }

    function checkColumns() {
        columns.forEach((column) => {
            const rect = column.getBoundingClientRect();
            const windowHeight = window.innerHeight;
            if (rect.bottom < windowHeight + windowHeight / 2) {
                addNewImageToColumn(column);
            }
        });
    }

    function addNewImageToColumn(column) {
        const newDiv = document.createElement("div");
        const newImg = document.createElement("img");
        newImg.src = getRandomImage();
        newImg.alt = "";
        newDiv.appendChild(newImg);
        column.appendChild(newDiv);
    }

    function autoScroll() {
        if (!isLoaded) return;
        checkColumns();
        scrollPosition += scrollSpeed;
        gallery.scrollTop = scrollPosition;
        requestAnimationFrame(autoScroll);
    }

    drawParticles();
    initializeGallery();

    setTimeout(() => {
        if (!isLoaded) {
            loading.classList.add("hidden");
            isLoaded = true;
            requestAnimationFrame(autoScroll);
        }
    }, 3000);
});
