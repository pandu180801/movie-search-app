// Movie Search App
const API_KEY = '19bcad7c'; // Free API key - replace with your own from omdbapi.com
const API_URL = 'https://www.omdbapi.com/';

const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const moviesContainer = document.getElementById('moviesContainer');
const errorMessage = document.getElementById('errorMessage');
const loader = document.getElementById('loader');
const noResults = document.getElementById('noResults');

// Event Listeners
searchBtn.addEventListener('click', performSearch);
searchInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        performSearch();
    }
});

// Perform Search
async function performSearch() {
    const query = searchInput.value.trim();

    if (!query) {
        showError('Please enter a movie name');
        return;
    }

    clearPreviousResults();
    showLoader(true);
    hideError();

    try {
        const response = await fetch(`${API_URL}?apikey=${API_KEY}&s=${encodeURIComponent(query)}&type=movie`);
        const data = await response.json();

        showLoader(false);

        if (!data.Response || data.Response === 'False') {
            showNoResults();
            return;
        }

        const movies = data.Search || [];
        displayMovies(movies);
    } catch (error) {
        showLoader(false);
        console.error('Error fetching movies:', error);
        showError('Failed to fetch movies. Please try again later.');
    }
}

// Display Movies
function displayMovies(movies) {
    noResults.classList.add('hidden');
    moviesContainer.innerHTML = '';

    movies.forEach((movie) => {
        const movieCard = createMovieCard(movie);
        moviesContainer.appendChild(movieCard);
    });
}

// Create Movie Card
function createMovieCard(movie) {
    const card = document.createElement('div');
    card.className = 'movie-card';

    const posterUrl = movie.Poster !== 'N/A' 
        ? movie.Poster 
        : null;

    const year = movie.Year || 'N/A';
    const type = movie.Type ? movie.Type.toUpperCase() : 'MOVIE';
    const title = movie.Title || 'Unknown Title';
    const imdbId = movie.imdbID;

    card.innerHTML = `
        ${posterUrl 
            ? `<img src="${posterUrl}" alt="${title}" class="movie-poster" onerror="this.style.display='none'">` 
            : `<div class="movie-poster placeholder">🎬</div>`
        }
        <div class="movie-info">
            <h2 class="movie-title">${title}</h2>
            <p class="movie-year">${year}</p>
            <span class="movie-type">${type}</span>
        </div>
    `;

    card.addEventListener('click', () => {
        fetchMovieDetails(imdbId);
    });

    return card;
}

// Fetch Movie Details
async function fetchMovieDetails(imdbId) {
    try {
        const response = await fetch(`${API_URL}?apikey=${API_KEY}&i=${imdbId}&plot=full`);
        const movie = await response.json();

        if (movie.Response === 'False') {
            showError('Could not fetch movie details');
            return;
        }

        displayMovieDetails(movie);
    } catch (error) {
        console.error('Error fetching movie details:', error);
        showError('Failed to fetch movie details');
    }
}

// Display Movie Details
function displayMovieDetails(movie) {
    const detailsHTML = `
        <div class="modal-overlay" id="modal" onclick="closeModal(event)">
            <div class="modal-content" onclick="event.stopPropagation()">
                <button class="close-btn" onclick="closeModal()">×</button>
                <div class="modal-body">
                    <div class="modal-left">
                        ${movie.Poster !== 'N/A' 
                            ? `<img src="${movie.Poster}" alt="${movie.Title}" class="modal-poster">` 
                            : `<div class="modal-poster placeholder">🎬</div>`
                        }
                    </div>
                    <div class="modal-right">
                        <h2 class="modal-title">${movie.Title}</h2>
                        <p class="modal-year"><strong>Year:</strong> ${movie.Year}</p>
                        <p class="modal-rating"><strong>IMDb Rating:</strong> ⭐ ${movie.imdbRating}/10</p>
                        <p class="modal-votes"><strong>Votes:</strong> ${movie.imdbVotes}</p>
                        <p class="modal-genre"><strong>Genre:</strong> ${movie.Genre}</p>
                        <p class="modal-director"><strong>Director:</strong> ${movie.Director}</p>
                        <p class="modal-actors"><strong>Cast:</strong> ${movie.Actors}</p>
                        <p class="modal-runtime"><strong>Runtime:</strong> ${movie.Runtime}</p>
                        <p class="modal-plot"><strong>Plot:</strong> ${movie.Plot}</p>
                    </div>
                </div>
            </div>
        </div>
    `;

    const existingModal = document.getElementById('modal');
    if (existingModal) {
        existingModal.remove();
    }

    document.body.insertAdjacentHTML('beforeend', detailsHTML);
    addModalStyles();
}

// Close Modal
function closeModal(event) {
    if (event && event.target.id !== 'modal') return;
    const modal = document.getElementById('modal');
    if (modal) {
        modal.style.animation = 'fadeOut 0.3s ease-out';
        setTimeout(() => modal.remove(), 300);
    }
}

// Add Modal Styles
function addModalStyles() {
    if (document.querySelector('style[data-modal]')) return;

    const style = document.createElement('style');
    style.setAttribute('data-modal', 'true');
    style.textContent = `
        .modal-overlay {
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: rgba(0, 0, 0, 0.7);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 1000;
            animation: fadeIn 0.3s ease-out;
        }

        .modal-content {
            background: white;
            border-radius: 20px;
            max-width: 900px;
            width: 90%;
            max-height: 90vh;
            overflow-y: auto;
            box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
            position: relative;
            animation: slideUp 0.3s ease-out;
        }

        .close-btn {
            position: absolute;
            top: 20px;
            right: 20px;
            background: white;
            border: none;
            font-size: 30px;
            cursor: pointer;
            z-index: 1001;
            width: 40px;
            height: 40px;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
            transition: all 0.3s ease;
        }

        .close-btn:hover {
            background: #ff6b6b;
            color: white;
        }

        .modal-body {
            display: grid;
            grid-template-columns: 1fr 1.5fr;
            gap: 30px;
            padding: 40px;
        }

        .modal-left {
            display: flex;
            justify-content: center;
            align-items: flex-start;
        }

        .modal-poster {
            width: 100%;
            max-width: 250px;
            border-radius: 15px;
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
        }

        .modal-poster.placeholder {
            display: flex;
            align-items: center;
            justify-content: center;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            font-size: 4em;
            height: 300px;
        }

        .modal-title {
            font-size: 2em;
            color: #1e3c72;
            margin-bottom: 15px;
        }

        .modal-year,
        .modal-rating,
        .modal-votes,
        .modal-genre,
        .modal-director,
        .modal-actors,
        .modal-runtime,
        .modal-plot {
            margin-bottom: 15px;
            color: #333;
            line-height: 1.6;
        }

        .modal-rating {
            font-size: 1.1em;
            color: #ffc107;
        }

        @media (max-width: 768px) {
            .modal-body {
                grid-template-columns: 1fr;
                gap: 20px;
                padding: 20px;
            }

            .modal-title {
                font-size: 1.5em;
            }
        }

        @keyframes fadeOut {
            from {
                opacity: 1;
            }
            to {
                opacity: 0;
            }
        }
    `;
    document.head.appendChild(style);
}

// Helper Functions
function showError(message) {
    errorMessage.textContent = message;
    errorMessage.classList.add('show');
    setTimeout(() => {
        errorMessage.classList.remove('show');
    }, 5000);
}

function hideError() {
    errorMessage.classList.remove('show');
}

function showLoader(show) {
    if (show) {
        loader.classList.remove('hidden');
    } else {
        loader.classList.add('hidden');
    }
}

function showNoResults() {
    moviesContainer.innerHTML = '';
    noResults.classList.remove('hidden');
}

function clearPreviousResults() {
    moviesContainer.innerHTML = '';
    noResults.classList.add('hidden');
}

// Initial Setup
window.addEventListener('load', () => {
    console.log('Movie Search App loaded successfully!');
    searchInput.focus();
});
