
const API_KEY = 'YOUR-API-KEY-HERE'; // Add the API key later for security purposes.
const NEWS_API_URL =
    `https://newsapi.org/v2/top-headlines?category=technology&language=en&apiKey=${API_KEY}`;

async function fetchTechNews() {
    let response;

    try {
        response = await fetch(NEWS_API_URL, {
            method: 'GET',
            headers: { Accept: 'application/json' }
        });
    } catch (error) {
        throw new Error('Network/CORS error while contacting NewsAPI.');
    }

    const data = await response.json();

    if (!response.ok || data.status === 'error') {
        throw new Error(data?.message || `Request failed with status ${response.status}`);
    }

    if (!Array.isArray(data.articles)) {
        throw new Error('Unexpected NewsAPI response format.');
    }

    return data.articles;
}
