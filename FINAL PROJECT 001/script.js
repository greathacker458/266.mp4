const searchInput = document.getElementById("searchInput");
const movieCards = document.querySelectorAll("#catalogueGrid [data-movie-card]");
const trendingGrid = document.getElementById("trendingGrid");
const myListGrid = document.getElementById("myListGrid");
const emptyList = document.getElementById("emptyList");
const listCount = document.getElementById("listCount");
const resultMessage = document.getElementById("resultMessage");
const themeToggle = document.getElementById("themeToggle");

if (localStorage.getItem("266mp4Theme") === "dark") {
    document.documentElement.setAttribute("data-theme", "dark");
    themeToggle.textContent = "Light Theme";
}

themeToggle.addEventListener("click", function () {
    const darkMode = document.documentElement.getAttribute("data-theme") === "dark";

    if (darkMode) {
        document.documentElement.removeAttribute("data-theme");
        themeToggle.textContent = "Dark Theme";
        localStorage.setItem("266mp4Theme", "light");
    } else {
        document.documentElement.setAttribute("data-theme", "dark");
        themeToggle.textContent = "Light Theme";
        localStorage.setItem("266mp4Theme", "dark");
    }
});

for (let i = 0; i < 4 && i < movieCards.length; i++) {
    trendingGrid.appendChild(movieCards[i].cloneNode(true));
}

let myList = JSON.parse(localStorage.getItem("266mp4MyList")) || [];

function updateListCount() {
    listCount.textContent = myList.length;
    emptyList.style.display = myList.length === 0 ? "block" : "none";
}

function saveMyList() {
    localStorage.setItem("266mp4MyList", JSON.stringify(myList));
    updateListCount();
}

function createListCard(originalCard) {
    const movieCopy = originalCard.cloneNode(true);
    const saveButton = movieCopy.querySelector('[data-action="save"]');
    saveButton.textContent = "Remove from My List";
    saveButton.setAttribute("data-action", "remove");
    return movieCopy;
}

function addMovieToPage(movieId) {
    const originalCard = document.querySelector('#catalogueGrid [data-id="' + movieId + '"]');
    if (!originalCard) return;

    if (myList.includes(movieId)) {
        alert("This movie is already in My List.");
        return;
    }

    myList.push(movieId);
    myListGrid.appendChild(createListCard(originalCard));
    saveMyList();
}

function showDetails(card) {
    document.getElementById("modalTitle").textContent = card.getAttribute("data-title");

    document.getElementById("modalBody").innerHTML =
        '<p><strong>Genre:</strong> ' + card.getAttribute("data-genre") + '</p>' +
        '<p><strong>Year:</strong> ' + card.getAttribute("data-year") + '</p>' +
        '<p><strong>Duration:</strong> ' + card.getAttribute("data-duration") + '</p>' +
        '<p class="modal-description">' + card.getAttribute("data-description") + '</p>' +
        '<a class="btn btn-wave" href="' + card.getAttribute("data-trailer") + '" target="_blank" rel="noopener">Find trailer</a>';

    bootstrap.Modal.getOrCreateInstance(document.getElementById("movieModal")).show();
}

myList.forEach(function (movieId) {
    const originalCard = document.querySelector('#catalogueGrid [data-id="' + movieId + '"]');

    if (originalCard) {
        myListGrid.appendChild(createListCard(originalCard));
    }
});

updateListCount();

searchInput.addEventListener("input", function () {
    const searchText = searchInput.value.toLowerCase();
    let visibleMovies = 0;

    movieCards.forEach(function (card) {
        const movieText = card.textContent.toLowerCase();

        if (movieText.includes(searchText)) {
            card.style.display = "";
            visibleMovies++;
        } else {
            card.style.display = "none";
        }
    });

    resultMessage.textContent = visibleMovies + " movie(s) found.";
});

document.addEventListener("click", function (event) {
    if (event.target.closest("a")) return;

    const button = event.target.closest("button[data-action]");
    const card = event.target.closest("[data-movie-card]");

    if (!card) return;

    if (!button) {
        showDetails(card);
        return;
    }

    const action = button.getAttribute("data-action");

    if (action === "save") {
        addMovieToPage(card.getAttribute("data-id"));
    }

    if (action === "remove") {
        const movieId = card.getAttribute("data-id");
        myList = myList.filter(function (id) {
            return id !== movieId;
        });

        button.closest(".movie-column").remove();
        saveMyList();
    }

    if (action === "details") {
        showDetails(card);
    }
});
