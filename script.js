const API_KEY = '579499cf76f89a46a3b17aebde0a33f9';
const BASE_URL = 'https://api.themoviedb.org/3';
const IMG_PATH = 'https://image.tmdb.org/t/p/w1280';

let currentPage = 1;
let favorites = JSON.parse(localStorage.getItem('favMovies')) || [];

const main = document.getElementById('main');
const form = document.getElementById('form');
const search = document.getElementById('search');
const pageButtonsContainer = document.getElementById('page-buttons');
const musicBtn = document.getElementById('music-btn');
const bgMusic = document.getElementById('bg-music');

// ЗАГРУЗКА ФИЛЬМОВ
async function getMovies(url) {
    const res = await fetch(url);
    const data = await res.json();
    showMovies(data.results);
}

function showMovies(movies) {
    main.innerHTML = '';
    movies.forEach((movie) => {
        const { title, poster_path, id } = movie;
        const isFav = favorites.some(fav => fav.id === id);
        const movieEl = document.createElement('div');
        movieEl.classList.add('movie');
        movieEl.innerHTML = `
            <button class="fav-btn ${isFav ? 'active' : ''}" onclick="toggleFav(${id}, '${title.replace(/'/g, "\\'")}', '${poster_path}')">❤</button>
            <img src="${poster_path ? IMG_PATH + poster_path : 'https://via.placeholder.com/500'}" onclick="watchMovie(${id})">
            <div class="movie-info">
                <h3>${title}</h3>
                <button class="watch-btn" onclick="watchMovie(${id})">Смотреть фильм</button>
            </div>
        `;
        main.appendChild(movieEl);
    });
}

// ГЛАВНАЯ ФУНКЦИЯ - ПРОСМОТР
function watchMovie(id) {
    // Подключаем базу плееров (vidsrc)
    const playerUrl = `https://vidsrc.me/embed/movie?tmdb=${id}`;
    document.getElementById('video-player-container').innerHTML = `
        <iframe src="${playerUrl}" frameborder="0" allowfullscreen></iframe>
    `;
    document.getElementById('modal').style.display = 'block';
}

// ИЗБРАННОЕ
window.toggleFav = (id, title, poster) => {
    const index = favorites.findIndex(f => f.id === id);
    if(index > -1) favorites.splice(index, 1);
    else favorites.push({id, title, poster_path: poster});
    localStorage.setItem('favMovies', JSON.stringify(favorites));
    updateDisplay();
};

// МАГИЧЕСКИЕ СЕРДЕЧКИ
document.addEventListener('click', (e) => {
    if (e.target.tagName === 'BUTTON' || e.target.tagName === 'A' || e.target.tagName === 'INPUT' || e.target.tagName === 'IMG') return;
    for(let i = 0; i < 8; i++) {
        const heart = document.createElement('div');
        heart.className = 'heart';
        const colors = ['#ff007f', '#a020f0', '#00f2ff', '#fff'];
        heart.style.color = colors[Math.floor(Math.random() * colors.length)];
        heart.innerHTML = '❤️';
        heart.style.left = e.clientX + (Math.random() - 0.5) * 150 + 'px';
        heart.style.top = e.clientY + 'px';
        document.body.appendChild(heart);
        setTimeout(() => heart.remove(), 2000);
    }
});

// ПЛЕЕР
musicBtn.onclick = () => {
    if(bgMusic.paused) { bgMusic.play(); musicBtn.innerText = "⏸ Музыка: Вкл"; }
    else { bgMusic.pause(); musicBtn.innerText = "🎵 Музыка: Выкл"; }
};

// НАВИГАЦИЯ
function updateDisplay() {
    getMovies(`${BASE_URL}/discover/movie?api_key=${API_KEY}&language=ru-RU&include_adult=false&certification_country=US&certification.lte=PG-13&page=${currentPage}`);
    setupPagination();
}

function setupPagination() {
    pageButtonsContainer.innerHTML = '';
    for (let i = 1; i <= 5; i++) {
        const btn = document.createElement('button');
        btn.innerText = i; btn.className = `page-btn ${i === currentPage ? 'active' : ''}`;
        btn.onclick = () => { currentPage = i; updateDisplay(); window.scrollTo({top:0, behavior:'smooth'}); };
        pageButtonsContainer.appendChild(btn);
    }
}

form.addEventListener('submit', (e) => {
    e.preventDefault();
    getMovies(`${BASE_URL}/search/movie?api_key=${API_KEY}&query=${search.value}&language=ru-RU&include_adult=false`);
});

document.querySelector('.close-modal').onclick = () => {
    document.getElementById('modal').style.display = 'none';
    document.getElementById('video-player-container').innerHTML = '';
};

document.getElementById('fav-link').onclick = (e) => { e.preventDefault(); showMovies(favorites); };

updateDisplay();