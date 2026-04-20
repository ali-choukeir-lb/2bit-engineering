async function displayTechNews() {
    try {
        const articles = await fetchTechNews();
        const newsContainer = document.getElementById('news-articles');

        newsContainer.innerHTML = '';

        articles.forEach(article => {
            const card = document.createElement('div');
            card.className = 'news-card';

            const media = document.createElement('div');
            media.className = 'news-card-media';

            if (article.urlToImage) {
                const image = document.createElement('img');
                image.className = 'news-image';
                image.src = article.urlToImage;
                image.alt = article.title || 'News image';
                image.loading = 'lazy';
                image.referrerPolicy = 'no-referrer';
                image.onerror = () => {
                    media.textContent = 'No image available';
                    media.classList.add('no-image');
                };
                media.appendChild(image);
            } else {
                media.textContent = 'No image available';
                media.classList.add('no-image');
            }

            const body = document.createElement('div');
            body.className = 'news-card-body';

            const title = document.createElement('h3');
            title.textContent = article.title || 'Untitled article';

            const description = document.createElement('p');
            description.textContent = article.description || '';

            const link = document.createElement('a');
            link.href = article.url || '#';
            link.target = '_blank';
            link.rel = 'noopener noreferrer';
            link.textContent = 'Read more';

            body.appendChild(title);
            body.appendChild(description);
            body.appendChild(link);

            card.appendChild(media);
            card.appendChild(body);
            newsContainer.appendChild(card);
        });

        setupNewsScrollbar();
    } catch (error) {
        console.error('Error fetching news:', error);
        const newsContainer = document.getElementById('news-articles');
        if (newsContainer) {
            newsContainer.textContent = 'Unable to load tech news right now.';
        }
        setupNewsScrollbar();
    }
}

function setupNewsScrollbar() {
    const scroller = document.getElementById('news-articles');
    const thumb = document.getElementById('news-scroll-thumb');
    const track = thumb ? thumb.parentElement : null;

    if (!scroller || !thumb || !track) {
        return;
    }

    const updateThumb = () => {
        const maxScroll = scroller.scrollWidth - scroller.clientWidth;
        if (maxScroll <= 0) {
            thumb.style.width = '100%';
            thumb.style.transform = 'translateX(0)';
            return;
        }

        const trackWidth = thumb.parentElement.clientWidth;
        const thumbWidth = Math.max(54, trackWidth * (scroller.clientWidth / scroller.scrollWidth));
        const maxTravel = trackWidth - thumbWidth;
        const thumbOffset = (scroller.scrollLeft / maxScroll) * maxTravel;

        thumb.style.width = `${thumbWidth}px`;
        thumb.style.transform = `translateX(${thumbOffset}px)`;
    };

    if (!scroller.dataset.scrollbarBound) {
        scroller.addEventListener('scroll', updateThumb, { passive: true });
        window.addEventListener('resize', updateThumb);

        let isDragging = false;
        let dragStartX = 0;
        let startScrollLeft = 0;

        thumb.addEventListener('pointerdown', (event) => {
            event.preventDefault();
            isDragging = true;
            dragStartX = event.clientX;
            startScrollLeft = scroller.scrollLeft;
            thumb.setPointerCapture(event.pointerId);
        });

        thumb.addEventListener('pointerup', (event) => {
            isDragging = false;
            thumb.releasePointerCapture(event.pointerId);
        });

        thumb.addEventListener('pointercancel', () => {
            isDragging = false;
        });

        window.addEventListener('pointermove', (event) => {
            if (!isDragging) {
                return;
            }

            const maxScroll = scroller.scrollWidth - scroller.clientWidth;
            if (maxScroll <= 0) {
                return;
            }

            const trackWidth = track.clientWidth;
            const thumbWidth = Math.max(54, trackWidth * (scroller.clientWidth / scroller.scrollWidth));
            const maxTravel = trackWidth - thumbWidth;
            if (maxTravel <= 0) {
                return;
            }

            const deltaX = event.clientX - dragStartX;
            const scrollDelta = deltaX * (maxScroll / maxTravel);
            scroller.scrollLeft = startScrollLeft + scrollDelta;
        });

        track.addEventListener('pointerdown', (event) => {
            if (event.target === thumb) {
                return;
            }

            const maxScroll = scroller.scrollWidth - scroller.clientWidth;
            if (maxScroll <= 0) {
                return;
            }

            const rect = track.getBoundingClientRect();
            const trackWidth = rect.width;
            const thumbWidth = Math.max(54, trackWidth * (scroller.clientWidth / scroller.scrollWidth));
            const maxTravel = trackWidth - thumbWidth;
            if (maxTravel <= 0) {
                return;
            }

            const clickX = event.clientX - rect.left - thumbWidth / 2;
            const clamped = Math.max(0, Math.min(maxTravel, clickX));
            const scrollLeft = (clamped / maxTravel) * maxScroll;
            scroller.scrollTo({ left: scrollLeft, behavior: 'smooth' });
        });

        scroller.dataset.scrollbarBound = 'true';
    }

    updateThumb();
}

displayTechNews();
