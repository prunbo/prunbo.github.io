/* =========================================================
   MEU ARQUIVO DE JOGOS — INTERATIVIDADE
   Arquivo: js/script.js
   ---------------------------------------------------------
   Nenhum jogo é renderizado por arrays: o script apenas lê os
   <div class="game-card"> estáticos do index.html para filtrar,
   buscar, ordenar, contar e gerenciar favoritos.
   ========================================================= */
(function () {
    'use strict';

    const gamesGrid = document.getElementById('gamesGrid');
    const genreList = document.getElementById('genreList');
    const searchInput = document.getElementById('searchInput');
    const sortSelect = document.getElementById('sortSelect');
    const activeFilterTitle = document.getElementById('activeFilterTitle');
    const visibleCountEl = document.getElementById('visibleCount');
    const headerTotalCountEl = document.getElementById('headerTotalCount');
    const statTotalGamesEl = document.getElementById('statTotalGames');
    const statTotalGenresEl = document.getElementById('statTotalGenres');
    const resetFilterBtn = document.getElementById('resetFilterBtn');
    const emptyState = document.getElementById('emptyState');
    const emptyStateMsg = document.getElementById('emptyStateMsg');
    const emptyResetBtn = document.getElementById('emptyResetBtn');
    const filterFavoritesBtn = document.getElementById('filterFavoritesBtn');
    const favCountBadge = document.getElementById('favCountBadge');
    const toggleViewBtn = document.getElementById('toggleViewBtn');
    const toggleViewLabel = document.getElementById('toggleViewLabel');
    const mobileSidebarToggle = document.getElementById('mobileSidebarToggle');
    const sidebarMenu = document.getElementById('sidebarMenu');

    // Captura os cards estáticos diretamente do HTML e guarda a ordem original
    const staticCards = Array.from(gamesGrid.querySelectorAll('.game-card'));
    staticCards.forEach((card, index) => {
        card.dataset.originalIndex = String(index);
    });

    // Estado atual de filtragem
    let currentGenre = 'all';
    let favoritesOnly = false;
    let currentSearch = '';

    // Armazenamento local simples de favoritos
    const STORAGE_KEY = 'meu_arquivo_jogos_favoritos_v1';
    let favorites = new Set();
    try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
        if (Array.isArray(saved)) favorites = new Set(saved);
    } catch (_) {
        favorites = new Set();
    }

    function saveFavorites() {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(favorites)));
        } catch (_) {
            // Ignora erro caso armazenamento local esteja bloqueado
        }
    }

    function normalizeText(str) {
        return (str || '')
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .trim();
    }

    function getCardTitle(card) {
        const el = card.querySelector('.game-title');
        return el ? el.textContent.trim() : 'Jogo sem título';
    }

    function getCardGenre(card) {
        return normalizeText(card.dataset.genre || 'outros');
    }

    // Imagem SVG de reserva caso o usuário informe um caminho de capa inválido
    const fallbackCover = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='640' height='360' viewBox='0 0 640 360'%3E%3Cdefs%3E%3ClinearGradient id='bg' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0%25' stop-color='%231b4a26'/%3E%3Cstop offset='55%25' stop-color='%230d2414'/%3E%3Cstop offset='100%25' stop-color='%23165249'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='640' height='360' fill='url(%23bg)'/%3E%3Ccircle cx='320' cy='158' r='44' fill='none' stroke='%238ce645' stroke-width='3' opacity='0.75'/%3E%3Cpolygon points='310,138 342,158 310,178' fill='%238ce645' opacity='0.85'/%3E%3Ctext x='320' y='242' text-anchor='middle' fill='%23d8e6d8' font-family='Segoe UI, Tahoma, sans-serif' font-size='20' font-weight='600'%3ECapa do Jogo%3C/text%3E%3C/svg%3E";

    // Inicializa fallback de imagem e botão sutil de favorito em cada card estático
    function updateFavBadge() {
        const validTitles = new Set(staticCards.map(getCardTitle));
        let count = 0;
        favorites.forEach((title) => {
            if (validTitles.has(title)) count++;
        });
        favCountBadge.textContent = String(count);
    }

    staticCards.forEach((card) => {
        const img = card.querySelector('.game-cover img');
        if (img) {
            img.addEventListener('error', () => {
                if (img.src !== fallbackCover) img.src = fallbackCover;
            });
        }

        const title = getCardTitle(card);
        const metaRow = card.querySelector('.game-meta');
        if (metaRow) {
            const favBtn = document.createElement('button');
            favBtn.type = 'button';
            favBtn.className = 'fav-toggle-btn';
            const isFav = favorites.has(title);
            favBtn.classList.toggle('is-fav', isFav);
            favBtn.textContent = isFav ? '★' : '☆';
            favBtn.title = isFav ? 'Remover dos favoritos' : 'Adicionar aos favoritos';
            favBtn.setAttribute('aria-label', favBtn.title + ': ' + title);

            favBtn.addEventListener('click', () => {
                const nowFav = !favorites.has(title);
                if (nowFav) {
                    favorites.add(title);
                } else {
                    favorites.delete(title);
                }
                favBtn.classList.toggle('is-fav', nowFav);
                favBtn.textContent = nowFav ? '★' : '☆';
                favBtn.title = nowFav ? 'Remover dos favoritos' : 'Adicionar aos favoritos';
                favBtn.setAttribute('aria-label', favBtn.title + ': ' + title);
                saveFavorites();
                updateFavBadge();
                if (favoritesOnly) applyFilters();
            });

            metaRow.appendChild(favBtn);
        }

        // Intercepta apenas links de demonstração (#download-...) para mostrar dica de edição
        const actionLink = card.querySelector('.game-actions .aqua-btn');
        if (actionLink) {
            const rawHref = actionLink.getAttribute('href') || '';
            if (rawHref.startsWith('#download-')) {
                actionLink.addEventListener('click', (event) => {
                    event.preventDefault();
                    openDemoModal(card, rawHref);
                });
            }
        }
    });

    // Calcula contadores de gêneros e cria botões extras caso o usuário adicione novos gêneros no HTML
    function syncGenreCountsAndButtons() {
        const counts = {};
        staticCards.forEach((card) => {
            const g = getCardGenre(card);
            counts[g] = (counts[g] || 0) + 1;
        });

        const existingButtons = Array.from(genreList.querySelectorAll('[data-genre-filter]'));
        const existingGenres = new Set(existingButtons.map((btn) => normalizeText(btn.dataset.genreFilter)));

        Object.keys(counts).forEach((genreKey) => {
            if (!existingGenres.has(genreKey) && genreKey !== 'all') {
                const label = genreKey.charAt(0).toUpperCase() + genreKey.slice(1);
                const li = document.createElement('li');
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.className = 'vista-nav-btn';
                btn.dataset.genreFilter = genreKey;
                btn.innerHTML =
                    '<svg viewBox="0 0 24 24" fill="none" stroke="#8ce645" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="2.5"/></svg>' +
                    '<span class="btn-label"></span>' +
                    '<span class="nav-count">0</span>';
                btn.querySelector('.btn-label').textContent = label;
                btn.querySelector('.nav-count').dataset.countFor = genreKey;
                li.appendChild(btn);
                genreList.appendChild(li);
            }
        });

        genreList.querySelectorAll('[data-count-for]').forEach((badge) => {
            const key = normalizeText(badge.dataset.countFor);
            badge.textContent = String(key === 'all' ? staticCards.length : (counts[key] || 0));
        });

        headerTotalCountEl.textContent = String(staticCards.length);
        statTotalGamesEl.textContent = String(staticCards.length);
        statTotalGenresEl.textContent = String(Object.keys(counts).length);
    }

    function applyFilters() {
        const query = normalizeText(currentSearch);
        let visible = 0;

        staticCards.forEach((card) => {
            const genre = getCardGenre(card);
            const title = getCardTitle(card);
            const fullText = normalizeText(card.textContent + ' ' + (card.dataset.year || '') + ' ' + genre);

            const matchesGenre = currentGenre === 'all' || genre === currentGenre;
            const matchesFav = !favoritesOnly || favorites.has(title);
            const matchesSearch = !query || fullText.includes(query);

            const show = matchesGenre && matchesFav && matchesSearch;
            card.classList.toggle('is-hidden', !show);
            if (show) visible++;
        });

        visibleCountEl.textContent = String(visible);

        // Atualiza título do filtro ativo
        if (favoritesOnly) {
            activeFilterTitle.textContent = 'Meus Favoritos';
        } else if (currentGenre === 'all') {
            activeFilterTitle.textContent = query ? 'Busca: "' + currentSearch.trim() + '"' : 'Todos os Jogos';
        } else {
            const matchedBtn = Array.from(genreList.querySelectorAll('[data-genre-filter]'))
                .find((b) => normalizeText(b.dataset.genreFilter) === currentGenre);
            const labelEl = matchedBtn ? matchedBtn.querySelector('.btn-label') : null;
            const label = labelEl ? labelEl.textContent.trim() : currentGenre;
            activeFilterTitle.textContent = query ? label + ' • "' + currentSearch.trim() + '"' : label;
        }

        const hasFilter = currentGenre !== 'all' || favoritesOnly || query.length > 0;
        resetFilterBtn.classList.toggle('is-visible', hasFilter);

        if (visible === 0) {
            emptyStateMsg.textContent = favoritesOnly
                ? 'Você ainda não marcou nenhum jogo como favorito. Clique na estrela (☆) em qualquer card.'
                : 'Não há títulos correspondentes ao filtro ou termo de pesquisa atual.';
            emptyState.classList.add('is-visible');
        } else {
            emptyState.classList.remove('is-visible');
        }
    }

    function resetAllFilters() {
        currentGenre = 'all';
        favoritesOnly = false;
        currentSearch = '';
        searchInput.value = '';
        filterFavoritesBtn.classList.remove('is-active');
        genreList.querySelectorAll('[data-genre-filter]').forEach((btn) => {
            btn.classList.toggle('is-active', btn.dataset.genreFilter === 'all');
        });
        applyFilters();
    }

    // Clique nos filtros de gênero
    genreList.addEventListener('click', (event) => {
        const btn = event.target.closest('[data-genre-filter]');
        if (!btn) return;
        currentGenre = normalizeText(btn.dataset.genreFilter);
        favoritesOnly = false;
        filterFavoritesBtn.classList.remove('is-active');
        genreList.querySelectorAll('[data-genre-filter]').forEach((b) => b.classList.remove('is-active'));
        btn.classList.add('is-active');
        applyFilters();
    });

    // Botão "Meus Favoritos"
    filterFavoritesBtn.addEventListener('click', () => {
        favoritesOnly = !favoritesOnly;
        filterFavoritesBtn.classList.toggle('is-active', favoritesOnly);
        if (favoritesOnly) {
            currentGenre = 'all';
            genreList.querySelectorAll('[data-genre-filter]').forEach((b) => b.classList.remove('is-active'));
        } else {
            const allBtn = genreList.querySelector('[data-genre-filter="all"]');
            if (allBtn) allBtn.classList.add('is-active');
        }
        applyFilters();
    });

    // Links "Página Inicial" e "Catálogo Completo"
    document.querySelectorAll('[data-action="show-all"]').forEach((link) => {
        link.addEventListener('click', () => {
            resetAllFilters();
        });
    });

    // Busca em tempo real
    searchInput.addEventListener('input', () => {
        currentSearch = searchInput.value;
        applyFilters();
    });

    // Ordenação dos cards estáticos no DOM
    sortSelect.addEventListener('change', () => {
        const mode = sortSelect.value;
        const sorted = [...staticCards].sort((a, b) => {
            if (mode === 'title-asc') {
                return getCardTitle(a).localeCompare(getCardTitle(b), 'pt-BR');
            }
            if (mode === 'year-desc') {
                return (parseInt(b.dataset.year, 10) || 0) - (parseInt(a.dataset.year, 10) || 0);
            }
            if (mode === 'year-asc') {
                return (parseInt(a.dataset.year, 10) || 0) - (parseInt(b.dataset.year, 10) || 0);
            }
            return (parseInt(a.dataset.originalIndex, 10) || 0) - (parseInt(b.dataset.originalIndex, 10) || 0);
        });
        sorted.forEach((card) => gamesGrid.appendChild(card));
    });

    resetFilterBtn.addEventListener('click', resetAllFilters);
    emptyResetBtn.addEventListener('click', resetAllFilters);

    // Alternar visualização Grade / Lista
    toggleViewBtn.addEventListener('click', () => {
        const isList = gamesGrid.classList.toggle('is-list-view');
        toggleViewBtn.classList.toggle('is-active', isList);
        toggleViewLabel.textContent = isList ? 'Modo Grade' : 'Modo Lista';
    });

    // Menu lateral recolhível no celular/tablet
    mobileSidebarToggle.addEventListener('click', () => {
        const isOpen = sidebarMenu.classList.toggle('is-open');
        mobileSidebarToggle.setAttribute('aria-expanded', String(isOpen));
    });

    // Controle das janelas modais Aero Glass
    function openModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) modal.classList.add('is-open');
    }

    function closeAllModals() {
        document.querySelectorAll('.aero-modal-backdrop.is-open').forEach((m) => {
            m.classList.remove('is-open');
        });
    }

    function openDemoModal(card, rawHref) {
        const img = card.querySelector('.game-cover img');
        const tag = card.querySelector('.game-tag');
        const desc = card.querySelector('.game-desc');

        const modalImg = document.getElementById('demoModalImg');
        modalImg.src = img ? img.src : fallbackCover;
        modalImg.alt = img ? img.alt : '';
        document.getElementById('demoModalTag').textContent = tag ? tag.textContent.trim() : 'Jogo';
        document.getElementById('demoModalGameTitle').textContent = getCardTitle(card);
        document.getElementById('demoModalDesc').textContent = desc ? desc.textContent.trim() : '';
        document.getElementById('demoModalHref').textContent = 'href="' + rawHref + '"';
        openModal('modalDemo');
    }

    document.querySelectorAll('[data-open-modal]').forEach((btn) => {
        btn.addEventListener('click', () => openModal(btn.dataset.openModal));
    });

    document.querySelectorAll('[data-close-modal]').forEach((btn) => {
        btn.addEventListener('click', closeAllModals);
    });

    document.querySelectorAll('.aero-modal-backdrop').forEach((backdrop) => {
        backdrop.addEventListener('click', (event) => {
            if (event.target === backdrop) closeAllModals();
        });
    });

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') closeAllModals();
    });

    const openGuideFromDemo = document.getElementById('openGuideFromDemo');
    if (openGuideFromDemo) {
        openGuideFromDemo.addEventListener('click', () => {
            closeAllModals();
            openModal('modalGuide');
        });
    }

    // Botão para copiar o modelo HTML do card no modal de ajuda
    const copyTemplateBtn = document.getElementById('copyTemplateBtn');
    const cardTemplateCode = document.getElementById('cardTemplateCode');
    if (copyTemplateBtn && cardTemplateCode) {
        const defaultCopyLabel = copyTemplateBtn.textContent;
        let copyResetTimer = null;
        copyTemplateBtn.addEventListener('click', async () => {
            const text = cardTemplateCode.textContent;
            try {
                await navigator.clipboard.writeText(text);
            } catch (_) {
                const area = document.createElement('textarea');
                area.value = text;
                document.body.appendChild(area);
                area.select();
                document.execCommand('copy');
                document.body.removeChild(area);
            }
            copyTemplateBtn.textContent = '✓ Código Copiado!';
            clearTimeout(copyResetTimer);
            copyResetTimer = setTimeout(() => {
                copyTemplateBtn.textContent = defaultCopyLabel;
            }, 2000);
        });
    }

    // Inicialização
    syncGenreCountsAndButtons();
    updateFavBadge();
    applyFilters();
})();
