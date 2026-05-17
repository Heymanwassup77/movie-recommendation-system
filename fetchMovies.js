const axios = require("axios");
const fs = require("fs");
const path = require("path");
require("dotenv").config();

const API_KEY = process.env.TMDB_API_KEY;
const BASE_URL = "https://api.themoviedb.org/3";
const IMAGE_BASE_URL = "https://image.tmdb.org/t/p/w500";

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function getDirector(movieId) {
  try {
    const response = await axios.get(`${BASE_URL}/movie/${movieId}/credits`, {
      params: {
        api_key: API_KEY
      }
    });

    const director = response.data.crew.find(
      (person) => person.job === "Director"
    );

    return director ? director.name : "Unknown";
  } catch (error) {
    return "Unknown";
  }
}

async function fetchMovies() {
  try {
    if (!API_KEY) {
      console.log("TMDB_API_KEY is missing. Add it inside .env file.");
      return;
    }

    let allMovies = [];

    for (let page = 1; page <= 50; page++) {
      const response = await axios.get(`${BASE_URL}/movie/popular`, {
        params: {
          api_key: API_KEY,
          language: "en-US",
          page: page
        }
      });

      for (const movie of response.data.results) {
        const director = await getDirector(movie.id);

        allMovies.push({
          id: movie.id,
          title: movie.title,
          genre: movie.genre_ids,
          overview: movie.overview,
          rating: movie.vote_average,
          release_date: movie.release_date,
          director: director,
          poster: movie.poster_path
            ? `${IMAGE_BASE_URL}${movie.poster_path}`
            : "https://via.placeholder.com/300x450?text=No+Image",
          tags: movie.genre_ids.map((id) => String(id))
        });

        console.log(`${movie.title} | Director: ${director}`);

        await delay(100);
      }

      console.log(`Page ${page} fetched | Total movies: ${allMovies.length}`);
    }

    const uniqueMovies = allMovies.filter(
      (movie, index, self) =>
        index === self.findIndex((m) => m.id === movie.id)
    );

    const filePath = path.join(__dirname, "data", "movies.json");

    fs.writeFileSync(filePath, JSON.stringify(uniqueMovies, null, 2));

    console.log(`${uniqueMovies.length} movies saved successfully`);
  } catch (error) {
    console.log("Error fetching movies:", error.message);
  }
}

fetchMovies();