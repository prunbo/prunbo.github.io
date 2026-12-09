/* ============================================================================
   PRUNBO.GITHUB.IO — PÁGINA INICIAL FRUTIGER AERO (JAVASCRIPT PURO)
   ============================================================================
   Sem React, sem TypeScript, sem build — pronto para o GitHub Pages!

   ÍNDICE DO ARQUIVO:
     1. CONFIGURAÇÕES GERAIS (altere wallpapers, cores, nota inicial, etc.)
     2. FÁBRICA DE ÍCONES VETORIAIS (estilo Windows 7 / Frutiger Aero)
     3. UTILITÁRIOS DO YOUTUBE (extrator de link, API IFrame e oEmbed)
     4. SIDEBAR DIREITA DE FAVORITOS (lê os <a> direto do index.html)
     5. RELÓGIO DUPLO (BRASÍLIA + UTC) E CALENDÁRIO FLYOUT
     6. GERENCIADOR DE JANELAS AERO (arrastar, redimensionar, min/max/fechar)
     7. BARRA DE PESQUISA RÁPIDA
     8. BLOCO DE NOTAS DO WINDOWS 7
     9. WINDOWS MEDIA PLAYER 12 (YOUTUBE VÍDEO & ÁUDIO + VISUALIZADOR)
    10. PERSONALIZAÇÃO (PAPÉIS DE PAREDE E CORES DO VIDRO AERO)
    11. MENU INICIAR, MENU DE CONTEXTO E BARRA DE TAREFAS
    12. INICIALIZAÇÃO
   ============================================================================ */

(() => {
  'use strict';

  /* ==========================================================================
     1. CONFIGURAÇÕES GERAIS — EDITE AQUI QUANDO QUISER PERSONALIZAR
     ========================================================================== */
  const CONFIG = {
    usuario: 'prunbo',
    taskbarHeight: 40,
    sidebarWidth: 238,

    // Papéis de parede exibidos na janela "Personalização".
    // Para adicionar uma imagem própria, coloque-a na pasta `images/` e liste abaixo.
    papeisDeParede: [
      {
        id: 'mac-knight',
        nome: 'Mac Knight Verde',
        descricao: 'Cavaleiro do Mac',
        tipo: 'imagem',
        valor: './wallpapers/ancient-mac-vs-knight-7.png',
      },
      {
        id: 'aero-nature',
        nome: 'Aero Natureza',
        descricao: 'Céu aberto, campo verde e paisagem estonteante',
        tipo: 'imagem',
        valor: './wallpapers/rpgfantasyknightandredhairgirl.png',
      },
      {
        id: 'aurora-esmeralda',
        nome: 'Aurora Esmeralda',
        descricao: 'Gradiente clássico verde-água e azul profundo',
        tipo: 'gradiente',
        valor:
          'radial-gradient(ellipse 70% 50% at 30% 45%, rgba(74, 232, 190, 0.55) 0%, transparent 60%), radial-gradient(ellipse 65% 45% at 75% 60%, rgba(42, 178, 255, 0.52) 0%, transparent 62%), linear-gradient(145deg, #062538 0%, #0b4e63 42%, #0e7c7b 72%, #07324f 100%)',
      },
      {
        id: 'oceano-cristal',
        nome: 'Oceano Cristal',
        descricao: 'Azul safira sereno estilo Windows 7 clássico',
        tipo: 'gradiente',
        valor:
          'radial-gradient(circle at 48% 52%, rgba(162, 236, 255, 0.68) 0%, rgba(30, 152, 238, 0.25) 36%, transparent 68%), linear-gradient(160deg, #052862 0%, #0d56a8 45%, #1d96e3 82%, #094082 100%)',
      },
    ],

    // Paleta de cores do vidro translúcido Aero Glass
    temasCorAero: [
      { id: 'azul-padrao', nome: 'Azul Céu (Padrão)', glassRgb: '116, 184, 252', glassDarkRgb: '14, 46, 84', taskbarRgb: '14, 46, 82', amostraHex: '#4ea6f8' },
      { id: 'gelo-cristal', nome: 'Gelo Cristalino', glassRgb: '186, 222, 248', glassDarkRgb: '28, 60, 92', taskbarRgb: '26, 56, 86', amostraHex: '#9bd2f7' },
      { id: 'turquesa', nome: 'Turquesa Aero', glassRgb: '72, 208, 224', glassDarkRgb: '10, 56, 70', taskbarRgb: '10, 52, 66', amostraHex: '#2cc4d8' },
      { id: 'esmeralda', nome: 'Folha Esmeralda', glassRgb: '98, 210, 132', glassDarkRgb: '14, 58, 38', taskbarRgb: '14, 54, 34', amostraHex: '#48c673' },
      { id: 'ardosia', nome: 'Ardósia Grafite', glassRgb: '132, 154, 178', glassDarkRgb: '20, 28, 38', taskbarRgb: '18, 26, 36', amostraHex: '#6d8299' },
      { id: 'ametista', nome: 'Violeta Ametista', glassRgb: '164, 134, 238', glassDarkRgb: '36, 24, 72', taskbarRgb: '34, 22, 68', amostraHex: '#9272e3' },
      { id: 'rubi', nome: 'Rubi Suave', glassRgb: '232, 122, 134', glassDarkRgb: '68, 20, 32', taskbarRgb: '62, 18, 28', amostraHex: '#d96574' },
      { id: 'crepusculo', nome: 'Âmbar Dourado', glassRgb: '238, 178, 92', glassDarkRgb: '66, 42, 14', taskbarRgb: '60, 38, 12', amostraHex: '#e0a043' },
    ],

    // Mecanismos da barra de pesquisa superior ({q} é substituído pela busca)
    buscadores: {
      google: {
        url: 'https://www.google.com/search?q={q}',
        placeholder: 'Pesquisar no Google ou digitar um endereço...',
      },
      duckduckgo: {
        url: 'https://duckduckgo.com/?q={q}',
        placeholder: 'Pesquisar com privacidade no DuckDuckGo...',
      },
      youtube: {
        url: 'https://www.youtube.com/results?search_query={q}',
        placeholder: 'Buscar vídeos no YouTube (ou cole um link para tocar no Player)...',
      },
      github: {
        url: 'https://github.com/search?q={q}',
        placeholder: 'Buscar repositórios e arquivos no GitHub...',
      },
    },

    // Texto padrão exibido no Bloco de Notas apenas na primeira visita
    notaInicial: [
      'Bem-vindo ao prunbo.github.io!',
      '====================================',
      '',
      'Anotações rápidas e lembretes:',
      '• Tudo o que você digitar aqui é salvo automaticamente no navegador.',
      '• Pressione F5 (ou vá em Editar > Hora/data) para inserir o horário de Brasília.',
      '• Use Arquivo > Baixar como .txt para exportar suas notas.',
      '',
      'Como personalizar este site (HTML, CSS e JS puros):',
      '• Favoritos (direita): edite as tags <a> direto no arquivo index.html.',
      '• Media Player: cole (Ctrl+V) ou arraste qualquer link do YouTube e alterne entre Vídeo e Áudio.',
      '• Clique com o botão direito no fundo para trocar o wallpaper ou a cor do vidro Aero.',
      '',
    ].join('\n'),

    // Botões rápidos de exemplo no Media Player (substitua pelas suas playlists favoritas!)
    sugestoesYouTube: [
      {
        titulo: 'Frutiger Aero Playlist (Mix)',
        subtitulo: 'Trilha nostálgica estilo anos 2000',
        url: 'https://www.youtube.com/watch?v=ACLxx4wvtV8',
      },
      {
        titulo: 'Frutiger Aero · Relax & Study',
        subtitulo: 'Seleção 2008–2014 para estudo e foco',
        url: 'https://www.youtube.com/watch?v=xYufIVoCJgU',
      },
    ],

    // Chaves usadas para salvar preferências no localStorage do navegador
    storage: {
      visual: 'prunbo_aero_visual_v1',
      layout: 'prunbo_aero_layout_v1',
      search: 'prunbo_search_engine',
      notepad: 'prunbo_notepad_v1',
      wmpHistory: 'prunbo_wmp_history_v1',
      wmpVolume: 'prunbo_wmp_volume_v1',
    },
  };

  /* Helpers simples para ler/gravar localStorage sem quebrar em modo privado */
  function lerStorage(chave, fallback) {
    try {
      const bruto = localStorage.getItem(chave);
      return bruto === null ? fallback : bruto;
    } catch {
      return fallback;
    }
  }

  function salvarStorage(chave, valor) {
    try {
      localStorage.setItem(chave, typeof valor === 'string' ? valor : JSON.stringify(valor));
    } catch {
      // Ignora se o navegador restringir localStorage
    }
  }

  /* ==========================================================================
     2. FÁBRICA DE ÍCONES VETORIAIS (ESTILO WINDOWS 7 / FRUTIGER AERO)
     ========================================================================== */
  let iconUidCounter = 0;

  function obterSvgIcone(nome, tamanho) {
    const id = `ico-${++iconUidCounter}`;
    const s = Number(tamanho) || 22;

    switch ((nome || 'globo').toLowerCase()) {
      case 'start':
        return `<svg width="${s}" height="${s}" viewBox="0 0 48 48" aria-hidden="true">
          <defs>
            <radialGradient id="${id}-bg" cx="50%" cy="62%" r="58%">
              <stop offset="0%" stop-color="#3ec8ff"/>
              <stop offset="48%" stop-color="#1268b8"/>
              <stop offset="85%" stop-color="#0a3b75"/>
              <stop offset="100%" stop-color="#062247"/>
            </radialGradient>
            <linearGradient id="${id}-gl" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#ffffff" stop-opacity="0.88"/>
              <stop offset="55%" stop-color="#c7eeff" stop-opacity="0.22"/>
              <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
            </linearGradient>
            <radialGradient id="${id}-fw" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stop-color="#ffffff" stop-opacity="0.55"/>
              <stop offset="100%" stop-color="#38c5ff" stop-opacity="0"/>
            </radialGradient>
          </defs>
          <circle cx="24" cy="24" r="22" fill="#082447" opacity="0.65"/>
          <circle cx="24" cy="24" r="20.5" fill="url(#${id}-bg)" stroke="#a6e2ff" stroke-width="1.2"/>
          <circle cx="24" cy="24" r="14" fill="url(#${id}-fw)"/>
          <g transform="translate(24 24) rotate(-8) translate(-24 -24)">
            <path d="M13.5 15.8c3.2-1.4 6.2-1.1 9.1.4l-.8 6.8c-2.9-1.3-5.9-1.5-9.1-.3z" fill="#f15b38"/>
            <path d="M24.2 16.9c3 1.4 6 1.5 9.3.1l-.8 6.8c-3.2 1.2-6.2 1.1-9.3-.3z" fill="#77d638"/>
            <path d="M12.4 24.4c3.2-1.3 6.2-1.1 9.1.3l-.8 6.8c-2.9-1.3-5.9-1.5-9.1-.3z" fill="#2fb4ff"/>
            <path d="M23.1 25.4c3 1.3 6 1.4 9.3.1l-.8 6.8c-3.2 1.2-6.2 1.1-9.3-.3z" fill="#ffd233"/>
          </g>
          <ellipse cx="24" cy="13.5" rx="14.5" ry="7.8" fill="url(#${id}-gl)"/>
        </svg>`;

      case 'notepad':
      case 'bloco':
        return `<svg width="${s}" height="${s}" viewBox="0 0 32 32" aria-hidden="true">
          <defs>
            <linearGradient id="${id}-cv" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#a7e2ff"/>
              <stop offset="48%" stop-color="#4aa8f0"/>
              <stop offset="100%" stop-color="#1b6ab3"/>
            </linearGradient>
            <linearGradient id="${id}-pp" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#ffffff"/>
              <stop offset="100%" stop-color="#e2edf7"/>
            </linearGradient>
          </defs>
          <rect x="6" y="4" width="20" height="25" rx="2.5" fill="url(#${id}-cv)" stroke="#1a4e82" stroke-width="1.2"/>
          <rect x="8.2" y="7.5" width="15.6" height="19" rx="1.2" fill="url(#${id}-pp)" stroke="#7aa6cc" stroke-width="0.7"/>
          <line x1="10.5" y1="11.5" x2="21.5" y2="11.5" stroke="#5b8ab5" stroke-width="1.3" stroke-linecap="round"/>
          <line x1="10.5" y1="15.2" x2="21.5" y2="15.2" stroke="#5b8ab5" stroke-width="1.3" stroke-linecap="round"/>
          <line x1="10.5" y1="18.9" x2="19.2" y2="18.9" stroke="#5b8ab5" stroke-width="1.3" stroke-linecap="round"/>
          <line x1="10.5" y1="22.6" x2="17" y2="22.6" stroke="#85aacc" stroke-width="1.3" stroke-linecap="round"/>
          <rect x="9" y="2.2" width="2" height="4.2" rx="1" fill="#e8f3fc" stroke="#234c75" stroke-width="0.8"/>
          <rect x="13" y="2.2" width="2" height="4.2" rx="1" fill="#e8f3fc" stroke="#234c75" stroke-width="0.8"/>
          <rect x="17" y="2.2" width="2" height="4.2" rx="1" fill="#e8f3fc" stroke="#234c75" stroke-width="0.8"/>
          <rect x="21" y="2.2" width="2" height="4.2" rx="1" fill="#e8f3fc" stroke="#234c75" stroke-width="0.8"/>
        </svg>`;

      case 'wmp':
      case 'player':
        return `<svg width="${s}" height="${s}" viewBox="0 0 32 32" aria-hidden="true">
          <defs>
            <radialGradient id="${id}-ob" cx="35%" cy="30%" r="72%">
              <stop offset="0%" stop-color="#9ceaff"/>
              <stop offset="38%" stop-color="#2094eb"/>
              <stop offset="78%" stop-color="#0d4e9c"/>
              <stop offset="100%" stop-color="#072857"/>
            </radialGradient>
            <linearGradient id="${id}-rg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#ffcf70"/>
              <stop offset="50%" stop-color="#f38220"/>
              <stop offset="100%" stop-color="#b84a0c"/>
            </linearGradient>
          </defs>
          <circle cx="16" cy="16" r="13.8" fill="url(#${id}-ob)" stroke="#e3f6ff" stroke-width="1.2"/>
          <path d="M8.2 21.8 A10.2 10.2 0 1 1 25.5 12" fill="none" stroke="url(#${id}-rg)" stroke-width="2.1" stroke-linecap="round" opacity="0.92"/>
          <path d="M13 10.6 L22.2 16 L13 21.4 Z" fill="#ffffff" stroke="#0c3c72" stroke-width="0.7" stroke-linejoin="round"/>
          <ellipse cx="16" cy="8.5" rx="8.5" ry="4.2" fill="#ffffff" opacity="0.42"/>
        </svg>`;

      case 'pasta':
      case 'arquivos':
        return `<svg width="${s}" height="${s}" viewBox="0 0 32 32" aria-hidden="true">
          <defs>
            <linearGradient id="${id}-bk" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#ffe885"/>
              <stop offset="100%" stop-color="#d99a1e"/>
            </linearGradient>
            <linearGradient id="${id}-fr" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#fff3b0"/>
              <stop offset="48%" stop-color="#ffd352"/>
              <stop offset="100%" stop-color="#e09b16"/>
            </linearGradient>
          </defs>
          <path d="M3.5 7.5a2 2 0 0 1 2-2h7.2l2.4 2.6H26.5a2 2 0 0 1 2 2V24a2 2 0 0 1-2 2h-21a2 2 0 0 1-2-2z" fill="url(#${id}-bk)" stroke="#9c6b0c" stroke-width="1.1"/>
          <rect x="6" y="10" width="20" height="4" rx="0.8" fill="#ffffff" opacity="0.82"/>
          <path d="M3 13a1.8 1.8 0 0 1 1.8-1.5h22.4A1.8 1.8 0 0 1 29 13l-1.5 11.4A2 2 0 0 1 25.5 26h-19a2 2 0 0 1-2-1.6z" fill="url(#${id}-fr)" stroke="#9c6b0c" stroke-width="1.1"/>
        </svg>`;

      case 'imagem':
      case 'wallpaper':
      case 'foto':
        return `<svg width="${s}" height="${s}" viewBox="0 0 32 32" aria-hidden="true">
          <defs>
            <linearGradient id="${id}-sk" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#2692eb"/>
              <stop offset="100%" stop-color="#b0ecff"/>
            </linearGradient>
          </defs>
          <rect x="3" y="5" width="26" height="22" rx="2.5" fill="#f7fbff" stroke="#426b91" stroke-width="1.2"/>
          <rect x="5.5" y="7.5" width="21" height="16.5" rx="1" fill="url(#${id}-sk)"/>
          <circle cx="21" cy="12" r="2.6" fill="#fff099"/>
          <path d="M5.5 21.5 Q12 14.5 18.5 19.5 T26.5 17.5 L26.5 24 L5.5 24 Z" fill="#46b94e"/>
          <path d="M5.5 22.8 Q14 18 26.5 21 L26.5 24 L5.5 24 Z" fill="#278c3a"/>
          <path d="M5.5 7.5 L26.5 7.5 L26.5 12.5 Q15 11 5.5 14 Z" fill="#ffffff" opacity="0.28"/>
        </svg>`;

      case 'livro':
      case 'pdf':
        return `<svg width="${s}" height="${s}" viewBox="0 0 32 32" aria-hidden="true">
          <defs>
            <linearGradient id="${id}-bp" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#ff7e70"/>
              <stop offset="50%" stop-color="#d93b2b"/>
              <stop offset="100%" stop-color="#941d12"/>
            </linearGradient>
          </defs>
          <path d="M7 4.5h16.5a2.5 2.5 0 0 1 2.5 2.5v19a1.5 1.5 0 0 1-1.5 1.5H8.5A3.5 3.5 0 0 1 5 24V7.5a3 3 0 0 1 2-3z" fill="url(#${id}-bp)" stroke="#6b130b" stroke-width="1.1"/>
          <path d="M8.5 22.5H25v3H8.5a1.5 1.5 0 0 1 0-3z" fill="#f7f9fc"/>
          <rect x="9.5" y="8.5" width="12.5" height="9" rx="1.4" fill="#fff5f5" opacity="0.92"/>
          <text x="15.7" y="15" text-anchor="middle" font-size="5.8" font-weight="700" fill="#b82316" font-family="Segoe UI, sans-serif">PDF</text>
          <line x1="7.8" y1="5.5" x2="7.8" y2="22" stroke="#ffb8b0" stroke-width="0.9" opacity="0.65"/>
        </svg>`;

      case 'estrela':
      case 'favorito':
        return `<svg width="${s}" height="${s}" viewBox="0 0 32 32" aria-hidden="true">
          <defs>
            <linearGradient id="${id}-st" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#fff7a8"/>
              <stop offset="48%" stop-color="#ffd13b"/>
              <stop offset="100%" stop-color="#d98c00"/>
            </linearGradient>
          </defs>
          <path d="M16 3.5l3.8 7.7 8.5 1.2-6.1 6 1.4 8.5L16 22.9l-7.6 4 1.4-8.5-6.1-6 8.5-1.2z" fill="url(#${id}-st)" stroke="#8f5a00" stroke-width="1.2" stroke-linejoin="round"/>
        </svg>`;

      case 'github':
        return `<svg width="${s}" height="${s}" viewBox="0 0 32 32" aria-hidden="true">
          <defs>
            <radialGradient id="${id}-gh" cx="35%" cy="30%" r="70%">
              <stop offset="0%" stop-color="#637891"/>
              <stop offset="50%" stop-color="#233142"/>
              <stop offset="100%" stop-color="#0f1722"/>
            </radialGradient>
          </defs>
          <circle cx="16" cy="16" r="12.8" fill="url(#${id}-gh)" stroke="#c8ddf2" stroke-width="1"/>
          <path fill="#ffffff" d="M16 7.5a8.7 8.7 0 0 0-2.75 16.95c.43.08.6-.19.6-.42v-1.5c-2.42.53-2.93-1.03-2.93-1.03-.4-1-1-1.27-1-1.27-.8-.54.06-.53.06-.53.88.06 1.35.9 1.35.9.78 1.35 2.05.96 2.56.73.08-.57.3-.96.55-1.18-1.93-.22-3.96-.96-3.96-4.3 0-.95.34-1.72.9-2.33-.09-.22-.39-1.1.08-2.3 0 0 .73-.23 2.4.89a8.3 8.3 0 0 1 4.36 0c1.66-1.12 2.4-.89 2.4-.89.47 1.2.17 2.08.08 2.3.56.61.9 1.38.9 2.33 0 3.35-2.04 4.08-3.98 4.3.31.27.59.8.59 1.62v2.4c0 .23.16.5.6.42A8.7 8.7 0 0 0 16 7.5z"/>
          <ellipse cx="15" cy="9.2" rx="7" ry="3.2" fill="#ffffff" opacity="0.22"/>
        </svg>`;

      case 'youtube':
        return `<svg width="${s}" height="${s}" viewBox="0 0 32 32" aria-hidden="true">
          <defs>
            <linearGradient id="${id}-yt" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#ff6b6b"/>
              <stop offset="48%" stop-color="#e62117"/>
              <stop offset="100%" stop-color="#9e0e07"/>
            </linearGradient>
          </defs>
          <rect x="3" y="7" width="26" height="18" rx="5" fill="url(#${id}-yt)" stroke="#690804" stroke-width="1"/>
          <rect x="4.8" y="8.4" width="22.4" height="7" rx="3.5" fill="#ffffff" opacity="0.24"/>
          <path d="M13.2 11.8 L21.2 16 L13.2 20.2 Z" fill="#ffffff"/>
        </svg>`;

      case 'musica':
      case 'audio':
        return `<svg width="${s}" height="${s}" viewBox="0 0 32 32" aria-hidden="true">
          <defs>
            <linearGradient id="${id}-mu" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#72f0ff"/>
              <stop offset="50%" stop-color="#1ca0f2"/>
              <stop offset="100%" stop-color="#0f54b3"/>
            </linearGradient>
          </defs>
          <circle cx="16" cy="16" r="12.8" fill="url(#${id}-mu)" stroke="#d4f6ff" stroke-width="1"/>
          <path d="M13.5 20.8a2.6 2.6 0 1 1-1.3-2.2V10.5l10-2.2v9.8a2.6 2.6 0 1 1-1.6-2.4v-5l-6.8 1.5v8.6h-.3z" fill="#ffffff"/>
          <ellipse cx="15" cy="9.2" rx="7" ry="3.2" fill="#ffffff" opacity="0.32"/>
        </svg>`;

      case 'personalizar':
      case 'tema':
        return `<svg width="${s}" height="${s}" viewBox="0 0 32 32" aria-hidden="true">
          <defs>
            <linearGradient id="${id}-ps" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#5ed4ff"/>
              <stop offset="50%" stop-color="#1a85e0"/>
              <stop offset="100%" stop-color="#35d49a"/>
            </linearGradient>
          </defs>
          <rect x="3" y="5" width="26" height="17.5" rx="2.2" fill="#21354a" stroke="#c8e4ff" stroke-width="1.1"/>
          <rect x="5" y="7" width="22" height="13.5" rx="1" fill="url(#${id}-ps)"/>
          <path d="M5 7h22v5.5Q16 11 5 14z" fill="#ffffff" opacity="0.32"/>
          <rect x="13.5" y="22.5" width="5" height="3" fill="#9ab3c9"/>
          <rect x="9.5" y="25" width="13" height="2.2" rx="1" fill="#c7d8e8" stroke="#36526d" stroke-width="0.8"/>
        </svg>`;

      case 'ajuda':
      case 'guia':
        return `<svg width="${s}" height="${s}" viewBox="0 0 32 32" aria-hidden="true">
          <defs>
            <radialGradient id="${id}-hl" cx="35%" cy="30%" r="70%">
              <stop offset="0%" stop-color="#8ce6ff"/>
              <stop offset="45%" stop-color="#1c86df"/>
              <stop offset="100%" stop-color="#0a4282"/>
            </radialGradient>
          </defs>
          <circle cx="16" cy="16" r="12.5" fill="url(#${id}-hl)" stroke="#daf4ff" stroke-width="1.1"/>
          <text x="16" y="21.2" text-anchor="middle" font-size="16" font-weight="700" fill="#ffffff" font-family="Segoe UI, sans-serif">?</text>
          <ellipse cx="15" cy="9" rx="6.8" ry="3.2" fill="#ffffff" opacity="0.36"/>
        </svg>`;

      case 'codigo':
        return `<svg width="${s}" height="${s}" viewBox="0 0 32 32" aria-hidden="true">
          <defs>
            <linearGradient id="${id}-cd" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#5ed6ff"/>
              <stop offset="100%" stop-color="#1b5ea8"/>
            </linearGradient>
          </defs>
          <rect x="4" y="5" width="24" height="22" rx="4" fill="url(#${id}-cd)" stroke="#d0eeff" stroke-width="1"/>
          <path d="M12.5 11.5L8.2 16l4.3 4.5M19.5 11.5L23.8 16l-4.3 4.5M17.4 10.5l-2.8 11" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
        </svg>`;

      case 'nuvem':
        return `<svg width="${s}" height="${s}" viewBox="0 0 32 32" aria-hidden="true">
          <defs>
            <linearGradient id="${id}-cl" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#ffffff"/>
              <stop offset="55%" stop-color="#bce7ff"/>
              <stop offset="100%" stop-color="#57b2f0"/>
            </linearGradient>
          </defs>
          <path d="M9.5 24h13.2a5.8 5.8 0 0 0 1-11.5A7.2 7.2 0 0 0 9.6 10.8 5.4 5.4 0 0 0 9.5 24z" fill="url(#${id}-cl)" stroke="#23649e" stroke-width="1.2"/>
        </svg>`;

      case 'documento':
        return `<svg width="${s}" height="${s}" viewBox="0 0 32 32" aria-hidden="true">
          <path d="M7 4h12l6 6v18H7z" fill="#f5faff" stroke="#467099" stroke-width="1.2" stroke-linejoin="round"/>
          <path d="M19 4v6h6z" fill="#cfe6fa" stroke="#467099" stroke-width="1" stroke-linejoin="round"/>
          <line x1="10.5" y1="14.5" x2="21.5" y2="14.5" stroke="#5b87b0" stroke-width="1.4" stroke-linecap="round"/>
          <line x1="10.5" y1="18.5" x2="21.5" y2="18.5" stroke="#5b87b0" stroke-width="1.4" stroke-linecap="round"/>
          <line x1="10.5" y1="22.5" x2="17.5" y2="22.5" stroke="#5b87b0" stroke-width="1.4" stroke-linecap="round"/>
        </svg>`;

      case 'ferramenta':
        return `<svg width="${s}" height="${s}" viewBox="0 0 32 32" aria-hidden="true">
          <defs>
            <linearGradient id="${id}-tl" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#94f2c8"/>
              <stop offset="50%" stop-color="#26b88e"/>
              <stop offset="100%" stop-color="#0f6b5c"/>
            </linearGradient>
          </defs>
          <circle cx="16" cy="16" r="12.5" fill="url(#${id}-tl)" stroke="#d4fff0" stroke-width="1"/>
          <path d="M19.8 10.2a4.2 4.2 0 0 0-4.9 5.5l-4.7 4.7a1.5 1.5 0 0 0 2.1 2.1l4.7-4.7a4.2 4.2 0 0 0 5.5-4.9l-2.3 2.3-2.1-.6-.6-2.1z" fill="#ffffff"/>
        </svg>`;

      case 'globo':
      default:
        return `<svg width="${s}" height="${s}" viewBox="0 0 32 32" aria-hidden="true">
          <defs>
            <radialGradient id="${id}-gl" cx="35%" cy="30%" r="72%">
              <stop offset="0%" stop-color="#8cebff"/>
              <stop offset="45%" stop-color="#1d92e8"/>
              <stop offset="100%" stop-color="#083b7a"/>
            </radialGradient>
          </defs>
          <circle cx="16" cy="16" r="12.8" fill="url(#${id}-gl)" stroke="#d4f3ff" stroke-width="1"/>
          <path d="M9 12c2-3 5-3 6-1s-1 4 1 5 4-1 5 2-2 6-5 6-3-3-5-4-3-4-2-8z" fill="#52d468" opacity="0.88"/>
          <path d="M21 8.5c2.2 1.2 3.8 3.6 3.5 6-1.5 0-2.5-1.5-4-1.8-1-.2-1.2-2.8.5-4.2z" fill="#6ee67f" opacity="0.82"/>
          <ellipse cx="14.5" cy="9.2" rx="7" ry="3.6" fill="#ffffff" opacity="0.45"/>
        </svg>`;
    }
  }

  /** Preenche um elemento com um ícone embutido OU com uma URL direta de imagem */
  function preencherIcone(container, nomeOuUrl, tamanho = 22) {
    const valor = (nomeOuUrl || 'globo').trim();
    container.innerHTML = '';

    if (/^(https?:\/\/|\.\/|\/|data:image\/)/i.test(valor)) {
      const img = document.createElement('img');
      img.src = valor;
      img.alt = '';
      img.width = tamanho;
      img.height = tamanho;
      img.style.width = `${tamanho}px`;
      img.style.height = `${tamanho}px`;
      img.style.objectFit = 'contain';
      img.style.borderRadius = '3px';
      img.addEventListener('error', () => {
        container.innerHTML = obterSvgIcone('globo', tamanho);
      });
      container.appendChild(img);
      return;
    }

    container.innerHTML = obterSvgIcone(valor, tamanho);
  }

  function preencherTodosIconSlots() {
    document.querySelectorAll('.icon-slot[data-icone]').forEach((el) => {
      const nome = el.getAttribute('data-icone') || 'globo';
      const tam = parseInt(el.getAttribute('data-size') || '22', 10);
      preencherIcone(el, nome, tam);
    });
  }

  function svgAltoFalante(mudo, volume, tamanho, corX) {
    if (mudo || volume === 0) {
      return `<svg width="${tamanho}" height="${tamanho}" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M2.2 6h2.6L8 3.2v9.6L4.8 10H2.2z" fill="currentColor"/>
        <path d="M10.5 6 L14 10 M14 6 L10.5 10" stroke="${corX}" stroke-width="1.8"/>
      </svg>`;
    }
    const ondaAlta = volume > 45 ? '<path d="M12.2 3.8a6 6 0 0 1 0 8.4"/>' : '';
    return `<svg width="${tamanho}" height="${tamanho}" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M2.2 6h2.6L8 3.2v9.6L4.8 10H2.2z" fill="currentColor"/>
      <path d="M10.2 5.6a3.4 3.4 0 0 1 0 4.8"/>
      ${ondaAlta}
    </svg>`;
  }

  /* ==========================================================================
     3. UTILITÁRIOS DO YOUTUBE (EXTRATOR DE URL, API IFRAME E OEMBED)
     ========================================================================== */
  function parseTempoSegundos(valor) {
    if (!valor) return 0;
    const limpo = valor.trim();
    if (/^\d+$/.test(limpo)) return parseInt(limpo, 10);
    const m = limpo.match(/(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?/i);
    if (!m) return 0;
    return (
      parseInt(m[1] || '0', 10) * 3600 +
      parseInt(m[2] || '0', 10) * 60 +
      parseInt(m[3] || '0', 10)
    );
  }

  function ehIdVideoValido(id) {
    return Boolean(id && /^[A-Za-z0-9_-]{11}$/.test(id));
  }

  /** Extrai videoId, playlistId e tempo inicial de qualquer link do YouTube */
  function extrairInfoYouTube(entrada) {
    const texto = (entrada || '').trim();
    if (!texto) return null;

    if (ehIdVideoValido(texto)) {
      return {
        videoId: texto,
        playlistId: null,
        startSeconds: 0,
        urlOriginal: `https://www.youtube.com/watch?v=${texto}`,
      };
    }

    const comProtocolo = /^https?:\/\//i.test(texto) ? texto : `https://${texto}`;
    let parsed;
    try {
      parsed = new URL(comProtocolo);
    } catch {
      return null;
    }

    const host = parsed.hostname.replace(/^(www\.|m\.|music\.)/i, '').toLowerCase();
    if (host !== 'youtube.com' && host !== 'youtu.be' && host !== 'youtube-nocookie.com') {
      return null;
    }

    const listParam = parsed.searchParams.get('list');
    const startSeconds = parseTempoSegundos(
      parsed.searchParams.get('t') || parsed.searchParams.get('start')
    );

    let videoId = null;
    if (host === 'youtu.be') {
      const seg = parsed.pathname.split('/').filter(Boolean)[0];
      if (ehIdVideoValido(seg)) videoId = seg;
    } else {
      const vParam = parsed.searchParams.get('v');
      if (ehIdVideoValido(vParam)) {
        videoId = vParam;
      } else {
        const partes = parsed.pathname.split('/').filter(Boolean);
        if (
          partes.length >= 2 &&
          ['shorts', 'live', 'embed', 'v'].includes(partes[0].toLowerCase()) &&
          ehIdVideoValido(partes[1])
        ) {
          videoId = partes[1];
        }
      }
    }

    const playlistId =
      listParam && /^[A-Za-z0-9_-]{10,}$/.test(listParam) ? listParam : null;
    if (!videoId && !playlistId) return null;

    const urlCanonica = videoId
      ? `https://www.youtube.com/watch?v=${videoId}${playlistId ? `&list=${playlistId}` : ''}`
      : `https://www.youtube.com/playlist?list=${playlistId}`;

    return { videoId, playlistId, startSeconds, urlOriginal: urlCanonica };
  }

  function obterMiniaturaYouTube(videoId) {
    return `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
  }

  function formatarTempo(segundos) {
    if (!Number.isFinite(segundos) || segundos <= 0) return '00:00';
    const total = Math.floor(segundos);
    const h = Math.floor(total / 3600);
    const m = Math.floor((total % 3600) / 60);
    const s = total % 60;
    const mm = String(m).padStart(2, '0');
    const ss = String(s).padStart(2, '0');
    return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
  }

  let ytApiPromise = null;
  function carregarYouTubeAPI() {
    if (window.YT && window.YT.Player) return Promise.resolve(window.YT);
    if (ytApiPromise) return ytApiPromise;

    ytApiPromise = new Promise((resolve, reject) => {
      const anterior = window.onYouTubeIframeAPIReady;
      const timeout = window.setTimeout(() => {
        if (window.YT && window.YT.Player) resolve(window.YT);
        else {
          ytApiPromise = null;
          reject(new Error('Tempo esgotado ao carregar a API do YouTube.'));
        }
      }, 10000);

      window.onYouTubeIframeAPIReady = () => {
        window.clearTimeout(timeout);
        if (typeof anterior === 'function') anterior();
        if (window.YT && window.YT.Player) resolve(window.YT);
        else {
          ytApiPromise = null;
          reject(new Error('API do YouTube indisponível.'));
        }
      };

      if (!document.querySelector('script[src*="youtube.com/iframe_api"]')) {
        const script = document.createElement('script');
        script.src = 'https://www.youtube.com/iframe_api';
        script.async = true;
        script.onerror = () => {
          window.clearTimeout(timeout);
          ytApiPromise = null;
          reject(new Error('Falha ao carregar script do YouTube.'));
        };
        document.head.appendChild(script);
      }
    });

    return ytApiPromise;
  }

  async function buscarMetadadosYouTube(videoId) {
    try {
      const url = `https://www.youtube.com/oembed?url=${encodeURIComponent(
        `https://www.youtube.com/watch?v=${videoId}`
      )}&format=json`;
      const resp = await fetch(url);
      if (!resp.ok) return null;
      const dados = await resp.json();
      if (!dados || !dados.title) return null;
      return { titulo: dados.title, autor: dados.author_name || 'YouTube' };
    } catch {
      return null;
    }
  }

  /* ==========================================================================
     4. SIDEBAR DIREITA DE FAVORITOS (ESTILIZA OS <a> DIRETO DO index.html)
     ========================================================================== */
  const favoritosIndex = [];
  let sidebarCollapsed = window.innerWidth < 920;

  const desktopEl = document.getElementById('aero-desktop');
  const sidebarReopenTab = document.getElementById('sidebar-reopen-tab');
  const traySidebarBtn = document.getElementById('tray-sidebar-btn');
  const traySidebarFill = document.getElementById('tray-sidebar-fill');
  const ctxSidebarLabel = document.getElementById('ctx-sidebar-label');

  function aplicarEstadoSidebar() {
    desktopEl.classList.toggle('aero-desktop--sidebar-collapsed', sidebarCollapsed);
    sidebarReopenTab.classList.toggle('is-hidden', !sidebarCollapsed);
    traySidebarFill.style.display = sidebarCollapsed ? 'none' : '';
    const rotulo = sidebarCollapsed
      ? 'Mostrar sidebar de favoritos'
      : 'Ocultar sidebar de favoritos';
    traySidebarBtn.title = rotulo;
    ctxSidebarLabel.textContent = rotulo;
  }

  function alternarSidebar() {
    sidebarCollapsed = !sidebarCollapsed;
    aplicarEstadoSidebar();
  }

  function initFavoritosSidebar() {
    const nav = document.getElementById('favorites-nav');
    const countEl = document.getElementById('sidebar-count');
    const filterInput = document.getElementById('sidebar-filter-input');
    const filterClear = document.getElementById('sidebar-filter-clear');
    const emptyMsg = document.getElementById('sidebar-empty-msg');

    const gruposInfo = [];

    // Percorre cada <section class="fav-group" data-categoria="..."> definida no HTML
    nav.querySelectorAll('.fav-group').forEach((section) => {
      const categoria = (section.getAttribute('data-categoria') || 'Geral').trim();
      const rawLinks = Array.from(section.querySelectorAll('a[href]'));
      if (rawLinks.length === 0) return;

      const headerBtn = document.createElement('button');
      headerBtn.type = 'button';
      headerBtn.className = 'fav-group-header';
      headerBtn.setAttribute('aria-expanded', 'true');

      const titleSpan = document.createElement('span');
      titleSpan.className = 'fav-group-title';
      titleSpan.textContent = categoria;

      const arrowSpan = document.createElement('span');
      arrowSpan.className = 'fav-group-arrow';
      arrowSpan.setAttribute('aria-hidden', 'true');
      arrowSpan.textContent = '▾';

      headerBtn.append(titleSpan, arrowSpan);

      const ul = document.createElement('ul');
      ul.className = 'fav-list';

      const itensDoGrupo = [];

      rawLinks.forEach((anchor) => {
        const url = (anchor.getAttribute('href') || '#').trim();
        const titulo = (anchor.textContent || url).trim();
        const icone = (anchor.getAttribute('data-icone') || 'globo').trim();
        const desc = (
          anchor.getAttribute('data-desc') ||
          anchor.getAttribute('data-descricao') ||
          ''
        ).trim();
        const abrirMesmaAba = anchor.getAttribute('target') === '_self';

        anchor.className = 'aero-sidebar-link';
        anchor.target = abrirMesmaAba ? '_self' : '_blank';
        if (!abrirMesmaAba) anchor.rel = 'noopener noreferrer';
        anchor.title = `${titulo} — ${url}`;
        anchor.textContent = '';

        const iconBox = document.createElement('span');
        iconBox.className = 'fav-icon';
        iconBox.setAttribute('aria-hidden', 'true');
        preencherIcone(iconBox, icone, 22);

        const textBox = document.createElement('span');
        textBox.className = 'fav-text';

        const nameSpan = document.createElement('span');
        nameSpan.className = 'fav-name';
        nameSpan.textContent = titulo;
        textBox.appendChild(nameSpan);

        if (desc) {
          const descSpan = document.createElement('span');
          descSpan.className = 'fav-desc';
          descSpan.textContent = desc;
          textBox.appendChild(descSpan);
        }

        const extSpan = document.createElement('span');
        extSpan.className = 'fav-ext';
        extSpan.setAttribute('aria-hidden', 'true');
        extSpan.textContent = '↗';

        anchor.append(iconBox, textBox, extSpan);

        const li = document.createElement('li');
        li.appendChild(anchor);
        ul.appendChild(li);

        const dados = {
          titulo,
          url,
          icone,
          desc,
          categoria,
          target: anchor.target,
          li,
          textoBusca: `${titulo} ${url} ${desc} ${categoria}`.toLowerCase(),
        };
        itensDoGrupo.push(dados);
        favoritosIndex.push(dados);
      });

      section.innerHTML = '';
      section.append(headerBtn, ul);

      const estadoGrupo = { section, ul, arrowSpan, headerBtn, collapsed: false, itens: itensDoGrupo };
      headerBtn.addEventListener('click', () => {
        estadoGrupo.collapsed = !estadoGrupo.collapsed;
        const fechada = estadoGrupo.collapsed && !filterInput.value.trim();
        ul.classList.toggle('is-hidden', fechada);
        arrowSpan.textContent = fechada ? '▸' : '▾';
        headerBtn.setAttribute('aria-expanded', String(!fechada));
      });

      gruposInfo.push(estadoGrupo);
    });

    countEl.textContent = String(favoritosIndex.length);

    function aplicarFiltro() {
      const termo = filterInput.value.trim().toLowerCase();
      filterClear.classList.toggle('is-hidden', !termo);
      let visiveisTotal = 0;

      gruposInfo.forEach((g) => {
        let visiveisGrupo = 0;
        g.itens.forEach((item) => {
          const bate = !termo || item.textoBusca.includes(termo);
          item.li.classList.toggle('is-hidden', !bate);
          if (bate) visiveisGrupo++;
        });
        g.section.classList.toggle('is-hidden', visiveisGrupo === 0);
        const fechada = g.collapsed && !termo;
        g.ul.classList.toggle('is-hidden', fechada);
        g.arrowSpan.textContent = fechada ? '▸' : '▾';
        visiveisTotal += visiveisGrupo;
      });

      if (visiveisTotal === 0 && termo) {
        emptyMsg.textContent = `Nenhum link encontrado para "${filterInput.value.trim()}".`;
        emptyMsg.classList.remove('is-hidden');
      } else {
        emptyMsg.classList.add('is-hidden');
      }
    }

    filterInput.addEventListener('input', aplicarFiltro);
    filterClear.addEventListener('click', () => {
      filterInput.value = '';
      aplicarFiltro();
      filterInput.focus();
    });

    document.getElementById('sidebar-collapse-btn').addEventListener('click', alternarSidebar);
    sidebarReopenTab.addEventListener('click', alternarSidebar);
    traySidebarBtn.addEventListener('click', alternarSidebar);
    aplicarEstadoSidebar();
  }

  /* ==========================================================================
     5. RELÓGIO DUPLO (BRASÍLIA + UTC) E CALENDÁRIO FLYOUT
     ========================================================================== */
  const MESES_PT = [
    'janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho',
    'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro',
  ];

  function desenharMarcacoesRelogios() {
    const ns = 'http://www.w3.org/2000/svg';
    document.querySelectorAll('.analog-ticks').forEach((grupo) => {
      grupo.innerHTML = '';
      for (let i = 0; i < 12; i++) {
        const principal = i % 3 === 0;
        const rad = (i * 30 * Math.PI) / 180;
        const rOuter = 30.5;
        const rInner = principal ? 24.5 : 27;
        const line = document.createElementNS(ns, 'line');
        line.setAttribute('x1', String(40 + Math.sin(rad) * rInner));
        line.setAttribute('y1', String(40 - Math.cos(rad) * rInner));
        line.setAttribute('x2', String(40 + Math.sin(rad) * rOuter));
        line.setAttribute('y2', String(40 - Math.cos(rad) * rOuter));
        line.setAttribute('stroke', principal ? '#163556' : '#5e7f9e');
        line.setAttribute('stroke-width', principal ? '2.2' : '1.2');
        line.setAttribute('stroke-linecap', 'round');
        grupo.appendChild(line);
      }
    });
  }

  function atualizarPonteiros(svgEl, hora, minuto, segundo) {
    if (!svgEl) return;
    const angSeg = segundo * 6;
    const angMin = minuto * 6 + segundo * 0.1;
    const angHora = (hora % 12) * 30 + minuto * 0.5;
    svgEl.querySelector('.hand-hour').setAttribute('transform', `rotate(${angHora} 40 40)`);
    svgEl.querySelector('.hand-minute').setAttribute('transform', `rotate(${angMin} 40 40)`);
    svgEl.querySelector('.hand-second').setAttribute('transform', `rotate(${angSeg} 40 40)`);
  }

  function obterHorarioPorFuso(agora, timeZone) {
    const partes = new Intl.DateTimeFormat('pt-BR', {
      timeZone,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hourCycle: 'h23',
    }).formatToParts(agora);

    const pegar = (tipo) => partes.find((p) => p.type === tipo)?.value ?? '00';
    const hora = pegar('hour');
    const minuto = pegar('minute');
    const segundo = pegar('second');

    const dataExtenso = new Intl.DateTimeFormat('pt-BR', {
      timeZone,
      weekday: 'long',
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    }).format(agora);

    const dataCurta = new Intl.DateTimeFormat('pt-BR', {
      timeZone,
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    }).format(agora);

    const iso = new Intl.DateTimeFormat('en-CA', {
      timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).formatToParts(agora);
    const ano = iso.find((p) => p.type === 'year')?.value ?? '2026';
    const mes = iso.find((p) => p.type === 'month')?.value ?? '01';
    const dia = iso.find((p) => p.type === 'day')?.value ?? '01';

    return {
      hora,
      minuto,
      segundo,
      horaNum: parseInt(hora, 10),
      minNum: parseInt(minuto, 10),
      segNum: parseInt(segundo, 10),
      anoNum: parseInt(ano, 10),
      mesNum: parseInt(mes, 10) - 1,
      diaNum: parseInt(dia, 10),
      dataExtenso: dataExtenso.charAt(0).toUpperCase() + dataExtenso.slice(1),
      dataCurta,
      dataIso: `${ano}-${mes}-${dia}`,
    };
  }

  function initRelogioECalendario() {
    desenharMarcacoesRelogios();

    const brtHm = document.getElementById('clock-brt-hm');
    const brtS = document.getElementById('clock-brt-s');
    const brtDate = document.getElementById('clock-brt-date');
    const utcHm = document.getElementById('clock-utc-hm');
    const utcS = document.getElementById('clock-utc-s');
    const utcDate = document.getElementById('clock-utc-date');
    const greetingEl = document.getElementById('clock-greeting');
    const svgGadget = document.getElementById('analog-clock-gadget');
    const svgFlyout = document.getElementById('analog-clock-flyout');
    const trayTime = document.getElementById('tray-time');
    const trayDate = document.getElementById('tray-date');
    const calFullDate = document.getElementById('cal-full-date');
    const calMonthLabel = document.getElementById('cal-month-label');
    const calDaysGrid = document.getElementById('cal-days-grid');
    const calTimeBrt = document.getElementById('cal-time-brt');
    const calTimeUtc = document.getElementById('cal-time-utc');

    let copiadoTipo = null;
    let copiadoTimer = null;
    let mesOffset = 0;
    let ultimaChaveCalendario = '';
    let ultimoBrt = obterHorarioPorFuso(new Date(), 'America/Sao_Paulo');
    let ultimoUtc = obterHorarioPorFuso(new Date(), 'UTC');

    function renderCalendario(brt) {
      const chave = `${brt.anoNum}-${brt.mesNum}-${brt.diaNum}-${mesOffset}`;
      if (chave === ultimaChaveCalendario) return;
      ultimaChaveCalendario = chave;

      const ref = new Date(brt.anoNum, brt.mesNum + mesOffset, 1);
      const anoVis = ref.getFullYear();
      const mesVis = ref.getMonth();
      const primeiroDia = ref.getDay();
      const diasNoMes = new Date(anoVis, mesVis + 1, 0).getDate();
      const diasMesAnt = new Date(anoVis, mesVis, 0).getDate();

      calMonthLabel.textContent = `${MESES_PT[mesVis]} de ${anoVis}`;
      calDaysGrid.innerHTML = '';

      const frag = document.createDocumentFragment();
      for (let i = primeiroDia - 1; i >= 0; i--) {
        const sp = document.createElement('span');
        sp.className = 'cal-day cal-day--muted';
        sp.textContent = String(diasMesAnt - i);
        frag.appendChild(sp);
      }
      for (let d = 1; d <= diasNoMes; d++) {
        const sp = document.createElement('span');
        const hoje = d === brt.diaNum && mesVis === brt.mesNum && anoVis === brt.anoNum;
        sp.className = hoje ? 'cal-day cal-day--today' : 'cal-day';
        sp.textContent = String(d);
        frag.appendChild(sp);
      }
      while (frag.childNodes.length % 7 !== 0) {
        const sp = document.createElement('span');
        sp.className = 'cal-day cal-day--muted';
        sp.textContent = String(frag.childNodes.length - (primeiroDia + diasNoMes) + 1);
        frag.appendChild(sp);
      }
      calDaysGrid.appendChild(frag);
    }

    function atualizar() {
      const agora = new Date();
      ultimoBrt = obterHorarioPorFuso(agora, 'America/Sao_Paulo');
      ultimoUtc = obterHorarioPorFuso(agora, 'UTC');

      brtHm.textContent = `${ultimoBrt.hora}:${ultimoBrt.minuto}`;
      brtS.textContent = `:${ultimoBrt.segundo}`;
      brtDate.textContent = ultimoBrt.dataExtenso;

      utcHm.textContent = `${ultimoUtc.hora}:${ultimoUtc.minuto}`;
      utcS.textContent = `:${ultimoUtc.segundo}`;
      utcDate.textContent =
        copiadoTipo === 'utc'
          ? '✓ Timestamp copiado!'
          : `${ultimoUtc.dataIso} · Universal`;

      const saudacao =
        ultimoBrt.horaNum >= 5 && ultimoBrt.horaNum < 12
          ? 'Bom dia'
          : ultimoBrt.horaNum >= 12 && ultimoBrt.horaNum < 18
          ? 'Boa tarde'
          : 'Boa noite';
      greetingEl.textContent =
        copiadoTipo === 'brt' ? '✓ Copiado!' : `${saudacao}, ${CONFIG.usuario}`;

      atualizarPonteiros(svgGadget, ultimoBrt.horaNum, ultimoBrt.minNum, ultimoBrt.segNum);
      atualizarPonteiros(svgFlyout, ultimoBrt.horaNum, ultimoBrt.minNum, ultimoBrt.segNum);

      trayTime.textContent = `${ultimoBrt.hora}:${ultimoBrt.minuto}`;
      trayDate.textContent = ultimoBrt.dataCurta;

      calFullDate.textContent = ultimoBrt.dataExtenso;
      calTimeBrt.textContent = `${ultimoBrt.hora}:${ultimoBrt.minuto}:${ultimoBrt.segundo}`;
      calTimeUtc.textContent = `${ultimoUtc.hora}:${ultimoUtc.minuto}:${ultimoUtc.segundo}`;
      renderCalendario(ultimoBrt);
    }

    async function copiar(tipo) {
      const texto =
        tipo === 'brt'
          ? `${ultimoBrt.dataIso} ${ultimoBrt.hora}:${ultimoBrt.minuto}:${ultimoBrt.segundo} BRT (UTC-3)`
          : `${ultimoUtc.dataIso} ${ultimoUtc.hora}:${ultimoUtc.minuto}:${ultimoUtc.segundo} UTC`;
      try {
        await navigator.clipboard.writeText(texto);
        copiadoTipo = tipo;
        atualizar();
        window.clearTimeout(copiadoTimer);
        copiadoTimer = window.setTimeout(() => {
          copiadoTipo = null;
          atualizar();
        }, 1600);
      } catch {
        // Ignora se a área de transferência estiver bloqueada
      }
    }

    [
      ['clock-copy-brt', 'brt'],
      ['clock-copy-utc', 'utc'],
    ].forEach(([elId, tipo]) => {
      const el = document.getElementById(elId);
      el.addEventListener('click', () => copiar(tipo));
      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          copiar(tipo);
        }
      });
    });

    document.getElementById('cal-prev-month').addEventListener('click', () => {
      mesOffset--;
      renderCalendario(ultimoBrt);
    });
    document.getElementById('cal-next-month').addEventListener('click', () => {
      mesOffset++;
      renderCalendario(ultimoBrt);
    });
    calMonthLabel.addEventListener('click', () => {
      mesOffset = 0;
      renderCalendario(ultimoBrt);
    });

    atualizar();
    window.setInterval(atualizar, 250);
  }

  /* ==========================================================================
     6. GERENCIADOR DE JANELAS AERO (ARRASTAR, REDIMENSIONAR, MIN/MAX/FECHAR)
     ========================================================================== */
  const WINDOW_IDS = ['notepad', 'wmp', 'personalize', 'guide'];
  const WINDOW_LABELS = {
    notepad: 'Bloco de Notas',
    wmp: 'Windows Media Player',
    personalize: 'Personalização',
    guide: 'Como Personalizar',
  };

  let fecharPopupsCallback = () => {};
  let onWindowCloseCallback = () => {};

  function calcularLayoutPadrao(vw, vh) {
    const sidebarW = vw >= 920 ? CONFIG.sidebarWidth : 0;
    const availW = Math.max(320, vw - sidebarW);
    const availH = Math.max(420, vh - CONFIG.taskbarHeight);

    if (vw < 780) {
      const pad = 10;
      const w = Math.max(290, vw - pad * 2);
      return {
        notepad: { x: pad, y: 310, width: w, height: Math.min(340, availH - 320) },
        wmp: { x: pad, y: 248, width: w, height: Math.min(350, availH - 258) },
        personalize: { x: pad, y: 80, width: w, height: Math.min(420, availH - 100) },
        guide: { x: pad, y: 70, width: w, height: Math.min(430, availH - 90) },
      };
    }

    if (vw >= 1200) {
      const leftStart = 122;
      const rightEnd = availW - 22;
      const gap = 22;
      const span = Math.max(820, rightEnd - leftStart);

      const notepadW = Math.min(450, Math.max(360, Math.round(span * 0.42)));
      const wmpW = Math.min(610, Math.max(465, span - notepadW - gap));
      const extra = Math.max(0, span - (notepadW + wmpW + gap));

      const notepadH = Math.min(385, Math.max(295, Math.round(availH * 0.46)));
      const wmpH = Math.min(418, Math.max(335, Math.round(availH * 0.49)));

      const notepadX = leftStart + Math.round(extra * 0.22);
      const notepadY = Math.max(236, Math.min(availH - notepadH - 24, Math.round(availH * 0.30)));

      const wmpX = notepadX + notepadW + gap + Math.round(extra * 0.32);
      const wmpY = Math.max(80, Math.min(availH - wmpH - 36, Math.round(availH * 0.11)));

      return {
        notepad: { x: notepadX, y: notepadY, width: notepadW, height: notepadH },
        wmp: { x: wmpX, y: wmpY, width: wmpW, height: wmpH },
        personalize: {
          x: Math.max(40, Math.round((availW - 490) / 2)),
          y: Math.max(68, Math.round((availH - 430) / 2)),
          width: 490,
          height: 430,
        },
        guide: {
          x: Math.max(40, Math.round((availW - 510) / 2)),
          y: Math.max(64, Math.round((availH - 445) / 2)),
          width: 510,
          height: 445,
        },
      };
    }

    const wmpW = Math.min(540, availW - 140);
    const notepadW = Math.min(420, availW - 140);
    return {
      notepad: { x: 112, y: Math.min(280, availH - 310), width: Math.max(340, notepadW), height: 295 },
      wmp: { x: Math.max(120, availW - Math.max(445, wmpW) - 20), y: 78, width: Math.max(445, wmpW), height: 345 },
      personalize: { x: Math.max(24, Math.round((availW - 460) / 2)), y: 72, width: Math.min(460, availW - 36), height: 410 },
      guide: { x: Math.max(24, Math.round((availW - 480) / 2)), y: 68, width: Math.min(480, availW - 36), height: 420 },
    };
  }

  function createWindowManager() {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const padrao = calcularLayoutPadrao(vw, vh);

    let salvo = {};
    try {
      const parsed = JSON.parse(lerStorage(CONFIG.storage.layout, '{}'));
      if (
        parsed.geometries &&
        parsed.vw &&
        parsed.vh &&
        Math.abs(parsed.vw - vw) < 180 &&
        Math.abs(parsed.vh - vh) < 150
      ) {
        salvo = parsed.geometries;
      }
    } catch {
      salvo = {};
    }

    let topZ = 105;
    let activeId = 'wmp';

    const state = {
      notepad: { isOpen: true, isMinimized: vw < 780, isMaximized: false, zIndex: 101, geometry: salvo.notepad || padrao.notepad },
      wmp: { isOpen: true, isMinimized: false, isMaximized: false, zIndex: 102, geometry: salvo.wmp || padrao.wmp },
      personalize: { isOpen: false, isMinimized: false, isMaximized: false, zIndex: 100, geometry: salvo.personalize || padrao.personalize },
      guide: { isOpen: false, isMinimized: false, isMaximized: false, zIndex: 99, geometry: salvo.guide || padrao.guide },
    };

    function persistirLayout() {
      salvarStorage(CONFIG.storage.layout, {
        vw: window.innerWidth,
        vh: window.innerHeight,
        geometries: {
          notepad: state.notepad.geometry,
          wmp: state.wmp.geometry,
          personalize: state.personalize.geometry,
          guide: state.guide.geometry,
        },
      });
    }

    function sincronizarDOM(id) {
      const win = state[id];
      const el = document.getElementById(`window-${id}`);
      if (!el) return;

      el.classList.toggle('is-closed', !win.isOpen);
      el.classList.toggle('aero-window--minimized', win.isMinimized);
      el.classList.toggle('aero-window--maximized', win.isMaximized);
      el.classList.toggle('aero-window--active', activeId === id && win.isOpen && !win.isMinimized);
      el.setAttribute('aria-hidden', String(!win.isOpen || win.isMinimized));
      el.style.zIndex = String(win.zIndex);

      if (!win.isMaximized) {
        el.style.left = `${win.geometry.x}px`;
        el.style.top = `${win.geometry.y}px`;
        el.style.width = `${win.geometry.width}px`;
        el.style.height = `${win.geometry.height}px`;
      }

      const maxBtn = el.querySelector('[data-win-action="maximize"]');
      if (maxBtn) {
        const txt = win.isMaximized ? 'Restaurar tamanho' : 'Maximizar';
        maxBtn.title = txt;
        maxBtn.setAttribute('aria-label', txt);
      }

      // Atualiza botão correspondente na Barra de Tarefas
      const wrap = document.querySelector(`.taskbar-item-wrap[data-tb-wrap="${id}"]`);
      const btn = document.querySelector(`.aero-taskbar-btn[data-tb-window="${id}"]`);
      if (wrap && btn) {
        wrap.classList.toggle('is-running', win.isOpen);
        btn.classList.toggle('aero-taskbar-btn--running', win.isOpen);
        btn.classList.toggle(
          'aero-taskbar-btn--active',
          win.isOpen && activeId === id && !win.isMinimized
        );
        if (win.isOpen) btn.removeAttribute('title');
        else btn.title = WINDOW_LABELS[id];
      }

      const simplePrev = document.querySelector(`[data-tb-preview="${id}"] .preview-simple`);
      if (simplePrev) {
        simplePrev.textContent = win.isMinimized ? 'Clique para restaurar janela' : 'Janela aberta';
      }
    }

    function sincronizarTodas() {
      WINDOW_IDS.forEach(sincronizarDOM);
    }

    function focus(id) {
      topZ += 1;
      state[id].zIndex = topZ;
      activeId = id;
      fecharPopupsCallback();
      sincronizarTodas();
    }

    function open(id) {
      topZ += 1;
      state[id].isOpen = true;
      state[id].isMinimized = false;
      state[id].zIndex = topZ;
      activeId = id;
      fecharPopupsCallback();
      sincronizarTodas();
    }

    function minimize(id) {
      state[id].isMinimized = true;
      if (activeId === id) activeId = null;
      sincronizarTodas();
    }

    function toggleMaximize(id) {
      topZ += 1;
      state[id].isMaximized = !state[id].isMaximized;
      state[id].isMinimized = false;
      state[id].zIndex = topZ;
      activeId = id;
      sincronizarTodas();
    }

    function close(id) {
      state[id].isOpen = false;
      state[id].isMinimized = false;
      state[id].isMaximized = false;
      if (activeId === id) activeId = null;
      sincronizarTodas();
      onWindowCloseCallback(id);
    }

    function taskbarClick(id) {
      const win = state[id];
      if (!win.isOpen || win.isMinimized) open(id);
      else if (activeId === id) minimize(id);
      else focus(id);
    }

    function showDesktop() {
      const algumaVisivel = WINDOW_IDS.some(
        (id) => state[id].isOpen && !state[id].isMinimized
      );
      WINDOW_IDS.forEach((id) => {
        if (state[id].isOpen) state[id].isMinimized = algumaVisivel;
      });
      activeId = null;
      sincronizarTodas();
    }

    function resetLayout() {
      const geom = calcularLayoutPadrao(window.innerWidth, window.innerHeight);
      topZ += 2;
      state.notepad = { isOpen: true, isMinimized: false, isMaximized: false, zIndex: topZ - 1, geometry: geom.notepad };
      state.wmp = { isOpen: true, isMinimized: false, isMaximized: false, zIndex: topZ, geometry: geom.wmp };
      state.personalize.isMaximized = false;
      state.personalize.geometry = geom.personalize;
      state.guide.isMaximized = false;
      state.guide.geometry = geom.guide;
      activeId = 'wmp';
      sincronizarTodas();
      persistirLayout();
    }

    // Controle global de arraste e redimensionamento
    let drag = null;

    function onPointerMove(e) {
      if (!drag) return;
      const curVw = window.innerWidth;
      const curVh = window.innerHeight - CONFIG.taskbarHeight;
      const dx = e.clientX - drag.startX;
      const dy = e.clientY - drag.startY;
      const win = state[drag.id];

      if (drag.mode === 'move') {
        if (drag.wasMaximized) {
          if (Math.hypot(dx, dy) < 6) return;
          const restoredW = Math.min(drag.startGeom.width, curVw - 20);
          const restoredH = Math.min(drag.startGeom.height, curVh - 20);
          const nx = Math.max(0, Math.min(e.clientX - restoredW / 2, curVw - restoredW));
          const ny = Math.max(0, Math.min(e.clientY - 14, curVh - 36));
          drag.wasMaximized = false;
          drag.startX = e.clientX;
          drag.startY = e.clientY;
          drag.startGeom = { x: Math.round(nx), y: Math.round(ny), width: Math.round(restoredW), height: Math.round(restoredH) };
          win.isMaximized = false;
          win.geometry = { ...drag.startGeom };
          sincronizarDOM(drag.id);
          return;
        }

        const minX = -drag.startGeom.width + 110;
        const maxX = curVw - 90;
        win.geometry = {
          ...drag.startGeom,
          x: Math.round(Math.max(minX, Math.min(drag.startGeom.x + dx, maxX))),
          y: Math.round(Math.max(0, Math.min(drag.startGeom.y + dy, Math.max(0, curVh - 34)))),
        };
        sincronizarDOM(drag.id);
      } else if (drag.mode === 'resize') {
        const g = drag.startGeom;
        let { x, y, width, height } = g;
        if (drag.dir.includes('e')) {
          width = Math.max(drag.minW, Math.min(g.width + dx, curVw - g.x));
        }
        if (drag.dir.includes('s')) {
          height = Math.max(drag.minH, Math.min(g.height + dy, curVh - g.y));
        }
        if (drag.dir.includes('w')) {
          const clamped = Math.max(-g.x, Math.min(dx, g.width - drag.minW));
          x = g.x + clamped;
          width = g.width - clamped;
        }
        if (drag.dir.includes('n')) {
          const clamped = Math.max(-g.y, Math.min(dy, g.height - drag.minH));
          y = g.y + clamped;
          height = g.height - clamped;
        }
        win.geometry = {
          x: Math.round(x),
          y: Math.round(y),
          width: Math.round(width),
          height: Math.round(height),
        };
        sincronizarDOM(drag.id);
      }
    }

    function endDrag() {
      if (!drag) return;
      drag.el.classList.remove('aero-window--dragging');
      desktopEl.classList.remove('aero-desktop--dragging');
      drag = null;
      persistirLayout();
    }

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', endDrag);
    window.addEventListener('pointercancel', endDrag);
    window.addEventListener('blur', endDrag);

    // Vincula eventos em cada janela
    WINDOW_IDS.forEach((id) => {
      const el = document.getElementById(`window-${id}`);
      const minW = parseInt(el.getAttribute('data-min-width') || '300', 10);
      const minH = parseInt(el.getAttribute('data-min-height') || '200', 10);

      el.addEventListener(
        'pointerdown',
        () => {
          if (activeId !== id) focus(id);
        },
        true
      );

      const titlebar = el.querySelector('.aero-titlebar');
      titlebar.addEventListener('pointerdown', (e) => {
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        if (e.target.closest('.aero-caption-controls')) return;
        focus(id);
        drag = {
          mode: 'move',
          id,
          el,
          startX: e.clientX,
          startY: e.clientY,
          startGeom: { ...state[id].geometry },
          wasMaximized: state[id].isMaximized,
        };
        el.classList.add('aero-window--dragging');
        desktopEl.classList.add('aero-desktop--dragging');
      });

      titlebar.addEventListener('dblclick', (e) => {
        if (e.target.closest('.aero-caption-controls')) return;
        toggleMaximize(id);
      });

      el.querySelectorAll('[data-resize]').forEach((handle) => {
        handle.addEventListener('pointerdown', (e) => {
          if (state[id].isMaximized) return;
          if (e.pointerType === 'mouse' && e.button !== 0) return;
          e.stopPropagation();
          e.preventDefault();
          focus(id);
          drag = {
            mode: 'resize',
            dir: handle.getAttribute('data-resize'),
            id,
            el,
            minW,
            minH,
            startX: e.clientX,
            startY: e.clientY,
            startGeom: { ...state[id].geometry },
          };
          el.classList.add('aero-window--dragging');
          desktopEl.classList.add('aero-desktop--dragging');
        });
      });

      el.querySelectorAll('[data-win-action]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const acao = btn.getAttribute('data-win-action');
          if (acao === 'minimize') minimize(id);
          else if (acao === 'maximize') toggleMaximize(id);
          else if (acao === 'close') close(id);
        });
      });
    });

    // Mantém as janelas dentro da tela caso o usuário reduza o navegador
    window.addEventListener('resize', () => {
      const curVw = window.innerWidth;
      const curVh = window.innerHeight - CONFIG.taskbarHeight;
      WINDOW_IDS.forEach((id) => {
        const g = state[id].geometry;
        g.width = Math.min(g.width, Math.max(290, curVw - 16));
        g.height = Math.min(g.height, Math.max(200, curVh - 16));
        g.x = Math.max(0, Math.min(g.x, Math.max(0, curVw - g.width)));
        g.y = Math.max(0, Math.min(g.y, Math.max(0, curVh - 40)));
      });
      sincronizarTodas();
    });

    sincronizarTodas();

    return {
      state,
      focus,
      open,
      minimize,
      toggleMaximize,
      close,
      taskbarClick,
      showDesktop,
      resetLayout,
      isVisible: (id) => state[id].isOpen && !state[id].isMinimized,
    };
  }

  /* ==========================================================================
     7. BARRA DE PESQUISA RÁPIDA (TOPO DO DESKTOP)
     ========================================================================== */
  function initBarraPesquisa(onPlayYouTube) {
    const form = document.getElementById('desktop-search-form');
    const select = document.getElementById('search-engine');
    const input = document.getElementById('search-input');
    const clearBtn = document.getElementById('search-clear-btn');
    const playYtBtn = document.getElementById('search-play-yt-btn');

    const salvo = lerStorage(CONFIG.storage.search, 'google');
    if (CONFIG.buscadores[salvo]) select.value = salvo;

    function atualizarPlaceholder() {
      const b = CONFIG.buscadores[select.value] || CONFIG.buscadores.google;
      input.placeholder = b.placeholder;
    }

    function atualizarBotoes() {
      const val = input.value.trim();
      clearBtn.classList.toggle('is-hidden', !val);
      const ehYt = /(youtube\.com|youtu\.be)/i.test(val) && Boolean(extrairInfoYouTube(val));
      playYtBtn.classList.toggle('is-hidden', !ehYt);
    }

    select.addEventListener('change', () => {
      salvarStorage(CONFIG.storage.search, select.value);
      atualizarPlaceholder();
    });

    input.addEventListener('input', atualizarBotoes);

    clearBtn.addEventListener('click', () => {
      input.value = '';
      atualizarBotoes();
      input.focus();
    });

    playYtBtn.addEventListener('click', () => {
      const link = input.value.trim();
      if (link) {
        onPlayYouTube(link);
        input.value = '';
        atualizarBotoes();
      }
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const termo = input.value.trim();
      if (!termo) return;

      if (/^https?:\/\//i.test(termo)) {
        window.open(termo, '_blank', 'noopener,noreferrer');
      } else if (/^[\w-]+\.[a-z]{2,}(\/\S*)?$/i.test(termo) && !termo.includes(' ')) {
        window.open(`https://${termo}`, '_blank', 'noopener,noreferrer');
      } else {
        const b = CONFIG.buscadores[select.value] || CONFIG.buscadores.google;
        window.open(b.url.replace('{q}', encodeURIComponent(termo)), '_blank', 'noopener,noreferrer');
      }
      input.value = '';
      atualizarBotoes();
    });

    atualizarPlaceholder();
    atualizarBotoes();
  }

  /* ==========================================================================
     8. BLOCO DE NOTAS DO WINDOWS 7
     ========================================================================== */
  function initBlocoDeNotas(wm) {
    const padrao = {
      texto: CONFIG.notaInicial,
      nomeArquivo: 'anotacoes.txt',
      quebraLinha: true,
      mostrarStatus: true,
      fonte: "'Consolas', 'DejaVu Sans Mono', monospace",
      tamanhoFonte: 13,
    };

    let np = { ...padrao };
    try {
      const parsed = JSON.parse(lerStorage(CONFIG.storage.notepad, 'null'));
      if (parsed && typeof parsed === 'object') {
        if (typeof parsed.texto === 'string') np.texto = parsed.texto;
        if (typeof parsed.nomeArquivo === 'string' && parsed.nomeArquivo.trim()) {
          np.nomeArquivo = parsed.nomeArquivo.trim();
        }
        if (typeof parsed.quebraLinha === 'boolean') np.quebraLinha = parsed.quebraLinha;
        if (typeof parsed.mostrarStatus === 'boolean') np.mostrarStatus = parsed.mostrarStatus;
        if (typeof parsed.fonte === 'string') np.fonte = parsed.fonte;
        if (typeof parsed.tamanhoFonte === 'number') np.tamanhoFonte = parsed.tamanhoFonte;
      }
    } catch {
      np = { ...padrao };
    }

    const titleEl = document.getElementById('notepad-title');
    const textarea = document.getElementById('notepad-textarea');
    const fileInput = document.getElementById('notepad-file-input');
    const menubar = document.getElementById('notepad-menubar');
    const statusbar = document.getElementById('notepad-statusbar');
    const statusMsg = document.getElementById('notepad-status-msg');
    const cursorPosEl = document.getElementById('notepad-cursor-pos');
    const charCountEl = document.getElementById('notepad-char-count');
    const modalRename = document.getElementById('notepad-modal-rename');
    const renameForm = document.getElementById('notepad-rename-form');
    const renameInput = document.getElementById('notepad-rename-input');
    const modalAbout = document.getElementById('notepad-modal-about');
    const prevTitle = document.getElementById('preview-np-title');
    const prevSnippet = document.getElementById('preview-np-snippet');

    let menuAberto = null;
    let avisoTimer = null;

    function mostrarAviso(msg) {
      statusMsg.textContent = msg;
      window.clearTimeout(avisoTimer);
      avisoTimer = window.setTimeout(() => {
        statusMsg.textContent = 'Salvo automaticamente';
      }, 2000);
    }

    function fecharMenus() {
      menuAberto = null;
      menubar.querySelectorAll('.win7-menu-wrap').forEach((w) => {
        w.classList.remove('is-open');
        w.querySelector('.win7-dropdown').classList.add('is-hidden');
      });
    }

    function abrirMenu(nome) {
      fecharMenus();
      if (!nome) return;
      const wrap = menubar.querySelector(`.win7-menu-wrap[data-menu="${nome}"]`);
      if (!wrap) return;
      menuAberto = nome;
      wrap.classList.add('is-open');
      wrap.querySelector('.win7-dropdown').classList.remove('is-hidden');
    }

    function atualizarCursor() {
      const pos = textarea.selectionStart || 0;
      const linhas = textarea.value.slice(0, pos).split('\n');
      cursorPosEl.textContent = `Ln ${linhas.length}, Col ${linhas[linhas.length - 1].length + 1}`;
    }

    function aplicarEstado(salvar = true) {
      const tituloCompleto = `${np.nomeArquivo} - Bloco de Notas`;
      titleEl.textContent = tituloCompleto;
      titleEl.title = tituloCompleto;

      if (textarea.value !== np.texto) textarea.value = np.texto;
      textarea.style.fontFamily = np.fonte;
      textarea.style.fontSize = `${np.tamanhoFonte}px`;
      textarea.style.whiteSpace = np.quebraLinha ? 'pre-wrap' : 'pre';
      textarea.style.overflowX = np.quebraLinha ? 'hidden' : 'auto';

      statusbar.classList.toggle('is-hidden', !np.mostrarStatus);
      charCountEl.textContent = `${np.texto.length} carac.`;

      menubar.querySelector('[data-check="wrap"]').textContent = np.quebraLinha ? '✓' : '';
      menubar.querySelector('[data-check="status"]').textContent = np.mostrarStatus ? '✓' : '';
      menubar.querySelectorAll('[data-check-font]').forEach((el) => {
        el.textContent = el.getAttribute('data-check-font') === np.fonte ? '✓' : '';
      });
      menubar.querySelectorAll('[data-check-size]').forEach((el) => {
        el.textContent = Number(el.getAttribute('data-check-size')) === np.tamanhoFonte ? '✓' : '';
      });

      prevTitle.textContent = np.nomeArquivo;
      prevSnippet.textContent = np.texto.slice(0, 120) || '(vazio)';

      if (salvar) salvarStorage(CONFIG.storage.notepad, np);
    }

    function inserirNoCursor(trecho) {
      const start = textarea.selectionStart ?? textarea.value.length;
      const end = textarea.selectionEnd ?? textarea.value.length;
      np.texto = textarea.value.slice(0, start) + trecho + textarea.value.slice(end);
      aplicarEstado(true);
      textarea.focus();
      const novaPos = start + trecho.length;
      textarea.setSelectionRange(novaPos, novaPos);
      atualizarCursor();
    }

    function inserirHoraData(fuso) {
      const agora = new Date();
      const hora = new Intl.DateTimeFormat('pt-BR', {
        timeZone: fuso,
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hourCycle: 'h23',
      }).format(agora);
      const data = new Intl.DateTimeFormat('pt-BR', {
        timeZone: fuso,
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      }).format(agora);
      inserirNoCursor(`${hora} ${data} (${fuso === 'UTC' ? 'UTC' : 'BRT'})`);
    }

    function baixarTxt() {
      const blob = new Blob([np.texto], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = np.nomeArquivo.endsWith('.txt') ? np.nomeArquivo : `${np.nomeArquivo}.txt`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      mostrarAviso('Arquivo .txt baixado!');
    }

    menubar.querySelectorAll('.win7-menu-wrap').forEach((wrap) => {
      const nome = wrap.getAttribute('data-menu');
      const trigger = wrap.querySelector('.win7-menu-trigger');
      trigger.addEventListener('click', (e) => {
        e.stopPropagation();
        abrirMenu(menuAberto === nome ? null : nome);
      });
      trigger.addEventListener('mouseenter', () => {
        if (menuAberto && menuAberto !== nome) abrirMenu(nome);
      });
    });

    window.addEventListener('mousedown', (e) => {
      if (menuAberto && !menubar.contains(e.target)) fecharMenus();
    });

    menubar.querySelectorAll('[data-np-action]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const acao = btn.getAttribute('data-np-action');
        fecharMenus();
        switch (acao) {
          case 'new':
            np.texto = '';
            np.nomeArquivo = 'Sem título.txt';
            aplicarEstado(true);
            atualizarCursor();
            mostrarAviso('Nova nota criada');
            textarea.focus();
            break;
          case 'open':
            fileInput.click();
            break;
          case 'save':
            salvarStorage(CONFIG.storage.notepad, np);
            mostrarAviso('Salvo no navegador!');
            break;
          case 'download':
            baixarTxt();
            break;
          case 'rename':
            renameInput.value = np.nomeArquivo;
            modalRename.classList.remove('is-hidden');
            renameInput.focus();
            renameInput.select();
            break;
          case 'exit':
            wm.close('notepad');
            break;
          case 'copy-all':
            try {
              await navigator.clipboard.writeText(np.texto);
              mostrarAviso('Texto copiado!');
            } catch {
              mostrarAviso('Use Ctrl+C para copiar');
            }
            break;
          case 'select-all':
            textarea.focus();
            textarea.select();
            break;
          case 'time-brt':
            inserirHoraData('America/Sao_Paulo');
            break;
          case 'time-utc':
            inserirHoraData('UTC');
            break;
          case 'clear':
            np.texto = '';
            aplicarEstado(true);
            atualizarCursor();
            textarea.focus();
            break;
          case 'toggle-wrap':
            np.quebraLinha = !np.quebraLinha;
            aplicarEstado(true);
            break;
          case 'toggle-status':
            np.mostrarStatus = !np.mostrarStatus;
            aplicarEstado(true);
            break;
          case 'about':
            modalAbout.classList.remove('is-hidden');
            break;
        }
      });
    });

    menubar.querySelectorAll('[data-np-font]').forEach((btn) => {
      btn.addEventListener('click', () => {
        np.fonte = btn.getAttribute('data-np-font');
        aplicarEstado(true);
        fecharMenus();
      });
    });

    menubar.querySelectorAll('[data-np-size]').forEach((btn) => {
      btn.addEventListener('click', () => {
        np.tamanhoFonte = parseInt(btn.getAttribute('data-np-size'), 10);
        aplicarEstado(true);
        fecharMenus();
      });
    });

    fileInput.addEventListener('change', () => {
      const file = fileInput.files && fileInput.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        np.texto = typeof reader.result === 'string' ? reader.result : '';
        np.nomeArquivo = file.name || 'documento.txt';
        aplicarEstado(true);
        atualizarCursor();
        mostrarAviso(`Aberto: ${np.nomeArquivo}`);
      };
      reader.readAsText(file, 'UTF-8');
      fileInput.value = '';
    });

    textarea.addEventListener('input', () => {
      np.texto = textarea.value;
      aplicarEstado(true);
      atualizarCursor();
    });
    textarea.addEventListener('click', atualizarCursor);
    textarea.addEventListener('keyup', atualizarCursor);
    textarea.addEventListener('select', atualizarCursor);
    textarea.addEventListener('keydown', (e) => {
      if (e.key === 'F5') {
        e.preventDefault();
        inserirHoraData('America/Sao_Paulo');
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        salvarStorage(CONFIG.storage.notepad, np);
        mostrarAviso('Salvo agora!');
      } else if (e.key === 'Tab') {
        e.preventDefault();
        inserirNoCursor('  ');
      }
    });

    renameForm.addEventListener('submit', (e) => {
      e.preventDefault();
      np.nomeArquivo = renameInput.value.trim() || 'anotacoes.txt';
      modalRename.classList.add('is-hidden');
      aplicarEstado(true);
      mostrarAviso(`Renomeado para ${np.nomeArquivo}`);
    });

    document.querySelectorAll('[data-close-np-modal]').forEach((btn) => {
      btn.addEventListener('click', () => {
        modalRename.classList.add('is-hidden');
        modalAbout.classList.add('is-hidden');
      });
    });

    aplicarEstado(false);
    atualizarCursor();
  }

  /* ==========================================================================
     9. WINDOWS MEDIA PLAYER 12 (YOUTUBE VÍDEO & ÁUDIO + VISUALIZADOR)
     ========================================================================== */
  function initMediaPlayer(wm) {
    let historico = [];
    try {
      const parsed = JSON.parse(lerStorage(CONFIG.storage.wmpHistory, '[]'));
      if (Array.isArray(parsed)) historico = parsed.slice(0, 25);
    } catch {
      historico = [];
    }

    const volSalvo = parseInt(lerStorage(CONFIG.storage.wmpVolume, '75'), 10);
    const wmp = {
      modo: 'video', // 'video' | 'audio'
      visualizador: 'barras', // 'barras' | 'ondas' | 'capa'
      mostrarLista: false,
      faixaAtual: null,
      historico,
      tocando: false,
      carregando: false,
      tempoAtual: 0,
      duracao: 0,
      volume: Number.isFinite(volSalvo) ? Math.max(0, Math.min(100, volSalvo)) : 75,
      mudo: false,
      repetir: false,
      aleatorio: false,
      erro: null,
      fallbackUrl: null,
      player: null,
    };

    const root = document.getElementById('wmp-root');
    const titleEl = document.getElementById('wmp-title');
    const urlForm = document.getElementById('wmp-url-form');
    const urlInput = document.getElementById('wmp-url-input');
    const modeVideoBtn = document.getElementById('wmp-mode-video');
    const modeAudioBtn = document.getElementById('wmp-mode-audio');
    const listToggleBtn = document.getElementById('wmp-list-toggle');
    const videoSlot = document.getElementById('wmp-video-slot');
    const ytHost = document.getElementById('wmp-yt-host');
    const fallbackIframe = document.getElementById('wmp-fallback-iframe');
    const audioView = document.getElementById('wmp-audio-view');
    const audioMiniWrap = document.getElementById('wmp-audio-mini-thumb');
    const audioMiniImg = document.getElementById('wmp-audio-mini-img');
    const audioMiniFallback = document.getElementById('wmp-audio-mini-fallback');
    const audioDot = document.getElementById('wmp-audio-dot');
    const audioStatusLabel = document.getElementById('wmp-audio-status-label');
    const audioTitle = document.getElementById('wmp-audio-title');
    const audioAuthor = document.getElementById('wmp-audio-author');
    const coverCenter = document.getElementById('wmp-cover-center');
    const coverFrame = document.getElementById('wmp-cover-frame');
    const coverImg = document.getElementById('wmp-cover-img');
    const coverFallback = document.getElementById('wmp-cover-fallback');
    const idleView = document.getElementById('wmp-idle-view');
    const suggestionsBox = document.getElementById('wmp-suggestions');
    const errorView = document.getElementById('wmp-error-view');
    const errorText = document.getElementById('wmp-error-text');
    const errorOpenYt = document.getElementById('wmp-error-open-yt');
    const dropOverlay = document.getElementById('wmp-drop-overlay');
    const playlistPanel = document.getElementById('wmp-playlist-panel');
    const playlistCount = document.getElementById('wmp-playlist-count');
    const playlistClear = document.getElementById('wmp-playlist-clear');
    const playlistItems = document.getElementById('wmp-playlist-items');
    const seekTrack = document.getElementById('wmp-seek-track');
    const seekRail = document.getElementById('wmp-seek-rail');
    const seekFill = document.getElementById('wmp-seek-fill');
    const seekThumb = document.getElementById('wmp-seek-thumb');
    const timeCurrentEl = document.getElementById('wmp-time-current');
    const timeDurationEl = document.getElementById('wmp-time-duration');
    const btnShuffle = document.getElementById('wmp-btn-shuffle');
    const btnRepeat = document.getElementById('wmp-btn-repeat');
    const btnStop = document.getElementById('wmp-btn-stop');
    const btnPrev = document.getElementById('wmp-btn-prev');
    const btnPlay = document.getElementById('wmp-btn-play');
    const glyphPlay = document.getElementById('wmp-glyph-play');
    const glyphPause = document.getElementById('wmp-glyph-pause');
    const btnNext = document.getElementById('wmp-btn-next');
    const btnMute = document.getElementById('wmp-btn-mute');
    const muteIcon = document.getElementById('wmp-mute-icon');
    const volumeSlider = document.getElementById('wmp-volume-slider');
    const openExternal = document.getElementById('wmp-open-external');
    const canvas = document.getElementById('wmp-visualizer-canvas');
    const ctx = canvas.getContext('2d');

    // Elementos sincronizados na Barra de Tarefas
    const tbPlayingBar = document.getElementById('tb-wmp-playing-bar');
    const prevWmpTitle = document.getElementById('preview-wmp-title');
    const prevWmpThumb = document.getElementById('preview-wmp-thumb');
    const prevWmpIcon = document.getElementById('preview-wmp-icon');
    const prevWmpName = document.getElementById('preview-wmp-name');
    const prevWmpState = document.getElementById('preview-wmp-state');
    const prevWmpControls = document.getElementById('preview-wmp-controls');
    const prevWmpPlayBtn = document.getElementById('preview-wmp-play-btn');
    const trayVolumeBtn = document.getElementById('tray-volume-btn');
    const trayVolumeIcon = document.getElementById('tray-volume-icon');

    function renderSugestoes() {
      suggestionsBox.innerHTML = '';
      CONFIG.sugestoesYouTube.forEach((sug) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'wmp-suggestion-btn';
        btn.textContent = `▶ ${sug.titulo}`;
        btn.title = sug.subtitulo;
        btn.addEventListener('click', () => tocarPorTextoUrl(sug.url, sug.titulo));
        suggestionsBox.appendChild(btn);
      });
    }

    function renderLista() {
      playlistCount.textContent = `Recentes (${wmp.historico.length})`;
      playlistClear.classList.toggle('is-hidden', wmp.historico.length === 0);
      playlistItems.innerHTML = '';

      if (wmp.historico.length === 0) {
        const p = document.createElement('p');
        p.className = 'wmp-playlist-empty';
        p.textContent = 'Os links do YouTube que você tocar ficarão salvos aqui.';
        playlistItems.appendChild(p);
        return;
      }

      wmp.historico.forEach((item) => {
        const ativa = wmp.faixaAtual && wmp.faixaAtual.id === item.id;
        const row = document.createElement('div');
        row.className = ativa ? 'wmp-playlist-item is-active' : 'wmp-playlist-item';
        row.title = item.titulo;
        row.addEventListener('click', () => reproduzirFaixa(item, false));

        const ind = document.createElement('span');
        ind.className = 'wmp-pl-indicator';
        ind.textContent = ativa ? (wmp.tocando ? '▶' : '❚❚') : '♪';

        const txt = document.createElement('div');
        txt.className = 'wmp-pl-text';
        const nm = document.createElement('div');
        nm.className = 'wmp-pl-name';
        nm.textContent = item.titulo;
        const au = document.createElement('div');
        au.className = 'wmp-pl-author';
        au.textContent = item.autor;
        txt.append(nm, au);

        const rem = document.createElement('button');
        rem.type = 'button';
        rem.className = 'wmp-pl-remove';
        rem.textContent = '×';
        rem.title = 'Remover da lista';
        rem.addEventListener('click', (e) => {
          e.stopPropagation();
          wmp.historico = wmp.historico.filter((f) => f.id !== item.id);
          salvarStorage(CONFIG.storage.wmpHistory, wmp.historico);
          atualizarUI();
        });

        row.append(ind, txt, rem);
        playlistItems.appendChild(row);
      });
    }

    function atualizarProgressoUI() {
      const pct = wmp.duracao > 0 ? Math.min(100, (wmp.tempoAtual / wmp.duracao) * 100) : 0;
      seekFill.style.width = `${pct}%`;
      seekThumb.style.left = `${pct}%`;
      seekThumb.classList.toggle('is-hidden', wmp.duracao <= 0);
      timeCurrentEl.textContent = formatarTempo(wmp.tempoAtual);
      timeDurationEl.textContent = ` / ${wmp.duracao > 0 ? formatarTempo(wmp.duracao) : '--:--'}`;
      seekTrack.title =
        wmp.duracao > 0
          ? `${formatarTempo(wmp.tempoAtual)} / ${formatarTempo(wmp.duracao)}`
          : 'Barra de progresso';
    }

    function atualizarUI() {
      const f = wmp.faixaAtual;
      const tituloJanela = f ? `${f.titulo} - Windows Media Player` : 'Windows Media Player';
      titleEl.textContent = tituloJanela;
      titleEl.title = tituloJanela;

      modeVideoBtn.classList.toggle('wmp-mode-btn--active', wmp.modo === 'video');
      modeAudioBtn.classList.toggle('wmp-mode-btn--active', wmp.modo === 'audio');
      listToggleBtn.classList.toggle('aero-btn--active', wmp.mostrarLista);
      playlistPanel.classList.toggle('is-hidden', !wmp.mostrarLista);

      const mostrarVideo = Boolean(f && wmp.modo === 'video' && !wmp.erro);
      const mostrarAudio = Boolean(f && wmp.modo === 'audio' && !wmp.erro);
      const mostrarIdle = Boolean(!f && !wmp.erro);
      const mostrarCanvas = mostrarIdle || (mostrarAudio && wmp.visualizador !== 'capa');

      videoSlot.className = mostrarVideo
        ? 'wmp-video-slot wmp-video-slot--visible'
        : 'wmp-video-slot wmp-video-slot--hidden';
      audioView.classList.toggle('is-hidden', !mostrarAudio);
      idleView.classList.toggle('is-hidden', !mostrarIdle);
      canvas.classList.toggle('is-hidden', !mostrarCanvas);

      if (wmp.erro) {
        errorView.classList.remove('is-hidden');
        errorText.textContent = wmp.erro;
        if (f && f.url) {
          errorOpenYt.href = f.url;
          errorOpenYt.classList.remove('is-hidden');
        } else {
          errorOpenYt.classList.add('is-hidden');
        }
      } else {
        errorView.classList.add('is-hidden');
      }

      if (f) {
        audioTitle.textContent = f.titulo;
        audioTitle.title = f.titulo;
        audioAuthor.textContent = f.autor;
        audioDot.classList.toggle('is-playing', wmp.tocando);
        audioStatusLabel.textContent = wmp.tocando
          ? 'Somente Áudio'
          : wmp.carregando
          ? 'Carregando...'
          : 'Pausado';

        const temThumb = Boolean(f.miniatura);
        audioMiniWrap.classList.toggle('is-hidden', wmp.visualizador === 'capa');
        coverCenter.classList.toggle('is-hidden', wmp.visualizador !== 'capa');
        coverFrame.classList.toggle('is-playing', wmp.tocando);

        if (temThumb) {
          if (audioMiniImg.getAttribute('src') !== f.miniatura) {
            audioMiniImg.src = f.miniatura;
            coverImg.src = f.miniatura;
          }
          audioMiniImg.classList.remove('is-hidden');
          audioMiniFallback.classList.add('is-hidden');
          coverImg.classList.remove('is-hidden');
          coverFallback.classList.add('is-hidden');
        } else {
          audioMiniImg.classList.add('is-hidden');
          audioMiniFallback.classList.remove('is-hidden');
          coverImg.classList.add('is-hidden');
          coverFallback.classList.remove('is-hidden');
        }

        openExternal.href = f.url;
        openExternal.classList.remove('is-hidden');
      } else {
        openExternal.classList.add('is-hidden');
      }

      root.querySelectorAll('.wmp-viz-btn').forEach((b) => {
        b.classList.toggle('is-active', b.getAttribute('data-viz') === wmp.visualizador);
      });

      btnShuffle.classList.toggle('wmp-icon-btn--active', wmp.aleatorio);
      btnShuffle.title = wmp.aleatorio ? 'Desativar ordem aleatória' : 'Ativar ordem aleatória';
      btnRepeat.classList.toggle('wmp-icon-btn--active', wmp.repetir);
      btnRepeat.title = wmp.repetir ? 'Desativar repetição' : 'Repetir faixa atual';

      btnStop.disabled = !f;
      const semNavegacao = wmp.historico.length < 2 && !(f && f.playlistId);
      btnPrev.disabled = semNavegacao;
      btnNext.disabled = semNavegacao;

      glyphPlay.classList.toggle('is-hidden', wmp.tocando);
      glyphPause.classList.toggle('is-hidden', !wmp.tocando);
      btnPlay.title = wmp.tocando ? 'Pausar' : 'Reproduzir';
      btnPlay.setAttribute('aria-label', wmp.tocando ? 'Pausar' : 'Reproduzir');

      btnMute.classList.toggle('wmp-icon-btn--active', wmp.mudo);
      btnMute.title = wmp.mudo ? 'Ativar som' : 'Ativar mudo';
      muteIcon.innerHTML = svgAltoFalante(wmp.mudo, wmp.volume, 14, '#a61c12');
      volumeSlider.value = String(wmp.mudo ? 0 : wmp.volume);
      volumeSlider.title = `Volume: ${wmp.mudo ? 0 : wmp.volume}%`;

      // Bandeja do sistema e Aero Peek
      const aberto = wm.state.wmp.isOpen;
      tbPlayingBar.classList.toggle('is-hidden', !(aberto && wmp.tocando));
      trayVolumeIcon.innerHTML = svgAltoFalante(wmp.mudo, wmp.volume, 15, '#ff7a70');
      trayVolumeBtn.title = wmp.mudo
        ? 'Áudio do Player: Mudo (clique para ativar)'
        : `Áudio do Player: ${wmp.volume}% (clique para silenciar)`;

      if (aberto && f) {
        prevWmpTitle.textContent = f.titulo;
        prevWmpName.textContent = f.titulo;
        prevWmpState.textContent = `${wmp.modo === 'audio' ? 'Modo Áudio' : 'Modo Vídeo'} · ${
          wmp.tocando ? 'Tocando' : 'Pausado'
        }`;
        if (f.miniatura) {
          prevWmpThumb.src = f.miniatura;
          prevWmpThumb.classList.remove('is-hidden');
          prevWmpIcon.classList.add('is-hidden');
        } else {
          prevWmpThumb.classList.add('is-hidden');
          prevWmpIcon.classList.remove('is-hidden');
        }
        prevWmpControls.classList.remove('is-hidden');
        prevWmpPlayBtn.textContent = wmp.tocando ? '❚❚ Pausar' : '▶ Reproduzir';
      } else {
        prevWmpTitle.textContent = 'Windows Media Player';
        prevWmpName.textContent = 'Pronto para reproduzir';
        prevWmpState.textContent = 'Cole um link do YouTube';
        prevWmpThumb.classList.add('is-hidden');
        prevWmpIcon.classList.remove('is-hidden');
        prevWmpControls.classList.add('is-hidden');
      }

      atualizarProgressoUI();
      renderLista();
    }

    function atualizarMetadados(faixaId, titulo, autor, videoIdReal) {
      const thumb = videoIdReal ? obterMiniaturaYouTube(videoIdReal) : undefined;
      if (wmp.faixaAtual && wmp.faixaAtual.id === faixaId) {
        wmp.faixaAtual.titulo = titulo || wmp.faixaAtual.titulo;
        wmp.faixaAtual.autor = autor || wmp.faixaAtual.autor;
        wmp.faixaAtual.videoId = videoIdReal || wmp.faixaAtual.videoId;
        wmp.faixaAtual.miniatura = thumb || wmp.faixaAtual.miniatura;
      }
      wmp.historico = wmp.historico.map((item) =>
        item.id === faixaId
          ? {
              ...item,
              titulo: titulo || item.titulo,
              autor: autor || item.autor,
              videoId: videoIdReal || item.videoId,
              miniatura: thumb || item.miniatura,
            }
          : item
      );
      salvarStorage(CONFIG.storage.wmpHistory, wmp.historico);
      atualizarUI();
    }

    async function reproduzirFaixa(faixa, salvarNoHistorico = true) {
      wmp.erro = null;
      wmp.fallbackUrl = null;
      fallbackIframe.src = 'about:blank';
      fallbackIframe.classList.add('is-hidden');
      wmp.carregando = true;
      wmp.tempoAtual = faixa.startSeconds || 0;
      wmp.duracao = 0;
      wmp.faixaAtual = { ...faixa };

      if (salvarNoHistorico) {
        wmp.historico = [
          { ...faixa },
          ...wmp.historico.filter((i) => i.id !== faixa.id),
        ].slice(0, 25);
        salvarStorage(CONFIG.storage.wmpHistory, wmp.historico);
      }

      atualizarUI();

      if (faixa.videoId) {
        buscarMetadadosYouTube(faixa.videoId).then((meta) => {
          if (meta) atualizarMetadados(faixa.id, meta.titulo, meta.autor, faixa.videoId);
        });
      }

      try {
        const YT = await carregarYouTubeAPI();
        if (!wm.state.wmp.isOpen) return;

        if (wmp.player && ytHost.querySelector('iframe')) {
          if (faixa.videoId) {
            wmp.player.loadVideoById({
              videoId: faixa.videoId,
              startSeconds: faixa.startSeconds || 0,
            });
          } else if (faixa.playlistId) {
            wmp.player.loadPlaylist({
              list: faixa.playlistId,
              listType: 'playlist',
              index: 0,
            });
          }
          return;
        }

        ytHost.innerHTML = '';
        const mountDiv = document.createElement('div');
        mountDiv.style.width = '100%';
        mountDiv.style.height = '100%';
        ytHost.appendChild(mountDiv);

        const origin = /^https?:\/\//i.test(window.location.origin)
          ? window.location.origin
          : undefined;

        const playerVars = {
          autoplay: 1,
          rel: 0,
          modestbranding: 1,
          playsinline: 1,
          enablejsapi: 1,
        };
        if (faixa.startSeconds > 0) playerVars.start = faixa.startSeconds;
        if (origin) playerVars.origin = origin;
        if (!faixa.videoId && faixa.playlistId) {
          playerVars.listType = 'playlist';
          playerVars.list = faixa.playlistId;
        } else if (faixa.videoId && faixa.playlistId) {
          playerVars.list = faixa.playlistId;
        }

        wmp.player = new YT.Player(mountDiv, {
          width: '100%',
          height: '100%',
          videoId: faixa.videoId || undefined,
          playerVars,
          events: {
            onReady: (ev) => {
              ev.target.setVolume(wmp.volume);
              if (wmp.mudo) ev.target.mute();
              else ev.target.unMute();
              ev.target.playVideo();
            },
            onStateChange: (ev) => {
              const st = ev.data;
              const { PLAYING, PAUSED, ENDED, BUFFERING, CUED } = YT.PlayerState;
              if (st === PLAYING) {
                wmp.tocando = true;
                wmp.carregando = false;
                wmp.erro = null;
                const d = ev.target.getDuration();
                if (Number.isFinite(d) && d > 0) wmp.duracao = d;
                const dados = ev.target.getVideoData && ev.target.getVideoData();
                if (dados && dados.title && wmp.faixaAtual) {
                  atualizarMetadados(
                    wmp.faixaAtual.id,
                    dados.title,
                    dados.author || 'YouTube',
                    dados.video_id
                  );
                } else {
                  atualizarUI();
                }
              } else if (st === BUFFERING) {
                wmp.carregando = true;
                atualizarUI();
              } else if (st === PAUSED || st === CUED) {
                wmp.tocando = false;
                wmp.carregando = false;
                atualizarUI();
              } else if (st === ENDED) {
                if (wmp.repetir) {
                  ev.target.seekTo(0, true);
                  ev.target.playVideo();
                  return;
                }
                if (wmp.historico.length > 1 && wmp.faixaAtual) {
                  const idx = wmp.historico.findIndex((x) => x.id === wmp.faixaAtual.id);
                  const proxIdx = wmp.aleatorio
                    ? Math.floor(Math.random() * wmp.historico.length)
                    : (idx + 1) % wmp.historico.length;
                  const prox = wmp.historico[proxIdx];
                  if (prox && prox.id !== wmp.faixaAtual.id) {
                    reproduzirFaixa(prox, false);
                    return;
                  }
                }
                wmp.tocando = false;
                wmp.carregando = false;
                atualizarUI();
              }
            },
            onError: (ev) => {
              wmp.carregando = false;
              wmp.tocando = false;
              const c = ev.data;
              if (c === 101 || c === 150) {
                wmp.erro = 'Este vídeo não permite reprodução incorporada pelo proprietário no YouTube.';
              } else if (c === 100) {
                wmp.erro = 'Vídeo não encontrado, privado ou removido do YouTube.';
              } else if (c === 2) {
                wmp.erro = 'Link ou identificador do YouTube inválido.';
              } else {
                wmp.erro = 'Não foi possível reproduzir este vídeo no momento.';
              }
              atualizarUI();
            },
          },
        });
      } catch {
        // Fallback direto para iframe caso a API JS do YouTube esteja bloqueada
        wmp.carregando = false;
        const embed = faixa.videoId
          ? `https://www.youtube.com/embed/${faixa.videoId}?autoplay=1&rel=0${
              faixa.startSeconds ? `&start=${faixa.startSeconds}` : ''
            }`
          : `https://www.youtube.com/embed/videoseries?list=${faixa.playlistId}&autoplay=1`;
        wmp.fallbackUrl = embed;
        fallbackIframe.src = embed;
        fallbackIframe.classList.remove('is-hidden');
        wmp.tocando = true;
        atualizarUI();
      }
    }

    function tocarPorTextoUrl(texto, tituloSugerido) {
      const info = extrairInfoYouTube(texto);
      if (!info) {
        wmp.erro = 'Cole um link válido do YouTube (ex.: youtube.com/watch?v=... ou youtu.be/...).';
        atualizarUI();
        return false;
      }
      const id = info.videoId ? `yt-${info.videoId}` : `pl-${info.playlistId}`;
      const faixa = {
        id,
        videoId: info.videoId,
        playlistId: info.playlistId,
        startSeconds: info.startSeconds,
        url: info.urlOriginal,
        titulo:
          tituloSugerido ||
          (info.videoId ? `Vídeo do YouTube (${info.videoId})` : 'Playlist do YouTube'),
        autor: 'YouTube',
        miniatura: info.videoId ? obterMiniaturaYouTube(info.videoId) : undefined,
      };
      urlInput.value = info.urlOriginal;
      reproduzirFaixa(faixa, true);
      return true;
    }

    function destruirAoFechar() {
      if (wmp.player) {
        try {
          wmp.player.destroy();
        } catch {
          // Ignora
        }
        wmp.player = null;
      }
      ytHost.innerHTML = '';
      fallbackIframe.src = 'about:blank';
      fallbackIframe.classList.add('is-hidden');
      wmp.tocando = false;
      wmp.carregando = false;
      wmp.tempoAtual = 0;
      wmp.duracao = 0;
      wmp.faixaAtual = null;
      wmp.erro = null;
      atualizarUI();
    }

    function alternarPlayPause() {
      if (wmp.player && typeof wmp.player.getPlayerState === 'function') {
        try {
          if (wmp.player.getPlayerState() === 1) wmp.player.pauseVideo();
          else wmp.player.playVideo();
          return;
        } catch {
          // Ignora
        }
      }
      if (urlInput.value.trim()) tocarPorTextoUrl(urlInput.value);
      else if (wmp.historico.length > 0) reproduzirFaixa(wmp.historico[0], false);
    }

    function alternarMudo() {
      wmp.mudo = !wmp.mudo;
      if (wmp.player) {
        try {
          if (wmp.mudo) wmp.player.mute();
          else {
            wmp.player.unMute();
            wmp.player.setVolume(wmp.volume);
          }
        } catch {
          // Ignora
        }
      }
      atualizarUI();
    }

    function mudarVolume(novo) {
      wmp.volume = Math.max(0, Math.min(100, novo));
      salvarStorage(CONFIG.storage.wmpVolume, String(wmp.volume));
      if (wmp.volume > 0 && wmp.mudo) wmp.mudo = false;
      if (wmp.volume === 0) wmp.mudo = true;
      if (wmp.player) {
        try {
          if (wmp.volume === 0) wmp.player.mute();
          else {
            wmp.player.unMute();
            wmp.player.setVolume(wmp.volume);
          }
        } catch {
          // Ignora
        }
      }
      atualizarUI();
    }

    function irRelativo(delta) {
      if (wmp.historico.length > 1 && wmp.faixaAtual) {
        const idx = wmp.historico.findIndex((x) => x.id === wmp.faixaAtual.id);
        if (idx !== -1) {
          const prox = wmp.aleatorio
            ? (idx + 1 + Math.floor(Math.random() * (wmp.historico.length - 1))) % wmp.historico.length
            : (idx + delta + wmp.historico.length) % wmp.historico.length;
          reproduzirFaixa(wmp.historico[prox], false);
          return;
        }
      }
      if (wmp.player) {
        try {
          if (delta === 1) wmp.player.nextVideo();
          else wmp.player.previousVideo();
        } catch {
          // Ignora
        }
      }
    }

    // Eventos do formulário, colar e arrastar/soltar
    urlForm.addEventListener('submit', (e) => {
      e.preventDefault();
      tocarPorTextoUrl(urlInput.value);
    });

    urlInput.addEventListener('paste', (e) => {
      const colado = e.clipboardData && e.clipboardData.getData('text');
      if (colado && extrairInfoYouTube(colado)) {
        e.preventDefault();
        tocarPorTextoUrl(colado);
      }
    });

    root.addEventListener('paste', (e) => {
      if (e.target.tagName === 'INPUT') return;
      const colado = e.clipboardData && e.clipboardData.getData('text');
      if (colado && extrairInfoYouTube(colado)) {
        e.preventDefault();
        tocarPorTextoUrl(colado);
      }
    });

    root.addEventListener('dragover', (e) => {
      e.preventDefault();
      dropOverlay.classList.remove('is-hidden');
    });
    root.addEventListener('dragleave', (e) => {
      if (!root.contains(e.relatedTarget)) dropOverlay.classList.add('is-hidden');
    });
    root.addEventListener('drop', (e) => {
      e.preventDefault();
      dropOverlay.classList.add('is-hidden');
      const uri =
        e.dataTransfer.getData('text/uri-list') || e.dataTransfer.getData('text/plain');
      if (uri) tocarPorTextoUrl(uri.split('\n')[0]);
    });

    // Alternar Vídeo / Áudio sem interromper a música
    modeVideoBtn.addEventListener('click', () => {
      wmp.modo = 'video';
      atualizarUI();
    });
    modeAudioBtn.addEventListener('click', () => {
      wmp.modo = 'audio';
      atualizarUI();
    });

    // Visualizador no modo Áudio
    root.querySelectorAll('.wmp-viz-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        wmp.visualizador = btn.getAttribute('data-viz');
        atualizarUI();
      });
    });

    listToggleBtn.addEventListener('click', () => {
      wmp.mostrarLista = !wmp.mostrarLista;
      atualizarUI();
    });
    playlistClear.addEventListener('click', () => {
      wmp.historico = [];
      salvarStorage(CONFIG.storage.wmpHistory, []);
      atualizarUI();
    });
    document.getElementById('wmp-error-dismiss').addEventListener('click', () => {
      wmp.erro = null;
      atualizarUI();
    });

    // Controles de transporte
    btnShuffle.addEventListener('click', () => {
      wmp.aleatorio = !wmp.aleatorio;
      atualizarUI();
    });
    btnRepeat.addEventListener('click', () => {
      wmp.repetir = !wmp.repetir;
      atualizarUI();
    });
    btnStop.addEventListener('click', () => {
      if (wmp.player && typeof wmp.player.stopVideo === 'function') {
        try {
          wmp.player.stopVideo();
        } catch {
          // Ignora
        }
      }
      wmp.tocando = false;
      wmp.tempoAtual = 0;
      atualizarUI();
    });
    btnPrev.addEventListener('click', () => irRelativo(-1));
    btnNext.addEventListener('click', () => irRelativo(1));
    btnPlay.addEventListener('click', alternarPlayPause);
    btnMute.addEventListener('click', alternarMudo);
    trayVolumeBtn.addEventListener('click', alternarMudo);
    prevWmpPlayBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      alternarPlayPause();
    });
    volumeSlider.addEventListener('input', () => {
      mudarVolume(parseInt(volumeSlider.value, 10));
    });
    seekTrack.addEventListener('click', (e) => {
      if (!wmp.player || wmp.duracao <= 0) return;
      const rect = seekRail.getBoundingClientRect();
      const frac = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      const alvo = frac * wmp.duracao;
      wmp.tempoAtual = alvo;
      try {
        wmp.player.seekTo(alvo, true);
      } catch {
        // Ignora
      }
      atualizarProgressoUI();
    });

    // Atualiza barra de progresso durante reprodução
    window.setInterval(() => {
      if (!wm.state.wmp.isOpen || !wmp.tocando || !wmp.player) return;
      if (typeof wmp.player.getCurrentTime !== 'function') return;
      try {
        const t = wmp.player.getCurrentTime();
        const d = wmp.player.getDuration();
        if (Number.isFinite(t)) wmp.tempoAtual = t;
        if (Number.isFinite(d) && d > 0) wmp.duracao = d;
        atualizarProgressoUI();
      } catch {
        // Ignora
      }
    }, 250);

    // Loop do visualizador animado em Canvas 2D (só desenha quando visível)
    const niveis = new Array(32).fill(0.05);
    const picos = new Array(32).fill(0.08);
    let fase = 0;

    function animarVisualizador() {
      const janelaVisivel = wm.isVisible('wmp');
      const canvasVisivel = janelaVisivel && !canvas.classList.contains('is-hidden');

      if (canvasVisivel && ctx) {
        const parent = canvas.parentElement;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const w = parent ? parent.clientWidth : 400;
        const h = parent ? parent.clientHeight : 220;
        if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
          canvas.width = Math.max(1, Math.floor(w * dpr));
          canvas.height = Math.max(1, Math.floor(h * dpr));
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        }

        ctx.clearRect(0, 0, w, h);
        const estilo = !wmp.faixaAtual ? 'ondas' : wmp.visualizador;
        const ativo = Boolean(wmp.faixaAtual && wmp.tocando && !wmp.mudo);
        const fatorVol = ativo ? Math.max(0.28, wmp.volume / 100) : 0.08;
        fase += ativo ? 0.045 : 0.009;

        if (estilo === 'ondas') {
          const ondas = [
            { cor: 'rgba(56, 204, 255, 0.72)', amp: 34, freq: 0.015, vel: 1.0, esp: 2.6 },
            { cor: 'rgba(92, 248, 198, 0.55)', amp: 24, freq: 0.022, vel: -1.35, esp: 2.0 },
            { cor: 'rgba(166, 224, 255, 0.48)', amp: 18, freq: 0.031, vel: 1.75, esp: 1.5 },
          ];
          const centroY = h * 0.62;
          ondas.forEach((o) => {
            ctx.beginPath();
            for (let x = 0; x <= w; x += 4) {
              const env = Math.sin((x / w) * Math.PI);
              const y =
                centroY +
                Math.sin(x * o.freq + fase * o.vel) * o.amp * fatorVol * env +
                Math.cos(x * o.freq * 0.5 - fase * 0.8) * (o.amp * 0.35) * fatorVol * env;
              if (x === 0) ctx.moveTo(x, y);
              else ctx.lineTo(x, y);
            }
            ctx.strokeStyle = o.cor;
            ctx.lineWidth = o.esp;
            ctx.shadowColor = o.cor;
            ctx.shadowBlur = 12;
            ctx.stroke();
          });
          ctx.shadowBlur = 0;
        } else if (estilo === 'barras') {
          const total = niveis.length;
          const margem = 24;
          const passo = Math.max(100, w - margem * 2) / total;
          const barraW = Math.max(3, passo * 0.68);
          const baseY = h * 0.78;
          const maxH = h * 0.46;

          for (let i = 0; i < total; i++) {
            const curva = 0.6 + 0.55 * Math.sin((i / (total - 1)) * Math.PI);
            const alvo = ativo
              ? Math.min(
                  1,
                  Math.max(
                    0.06,
                    (0.32 +
                      0.34 * Math.sin(fase * 2.1 + i * 0.46) +
                      0.22 * Math.cos(fase * 3.7 - i * 0.85) +
                      0.18 * Math.sin(fase * 5.2 + i * 1.25)) *
                      curva *
                      fatorVol
                  )
                )
              : 0.04 + 0.02 * Math.sin(fase + i * 0.3);

            niveis[i] += (alvo - niveis[i]) * (alvo > niveis[i] ? 0.35 : 0.14);
            picos[i] = niveis[i] > picos[i] ? niveis[i] : Math.max(niveis[i], picos[i] - 0.012);

            const x = margem + i * passo + (passo - barraW) / 2;
            const bh = Math.max(3, niveis[i] * maxH);

            const grad = ctx.createLinearGradient(0, baseY - bh, 0, baseY);
            grad.addColorStop(0, '#89ffd9');
            grad.addColorStop(0.38, '#36c7ff');
            grad.addColorStop(1, '#105db5');
            ctx.fillStyle = grad;
            ctx.fillRect(x, baseY - bh, barraW, bh);

            ctx.fillStyle = 'rgba(224, 249, 255, 0.9)';
            ctx.fillRect(x, baseY - picos[i] * maxH - 3, barraW, 2);

            const refH = bh * 0.34;
            const gradRef = ctx.createLinearGradient(0, baseY + 2, 0, baseY + 2 + refH);
            gradRef.addColorStop(0, 'rgba(54, 196, 255, 0.28)');
            gradRef.addColorStop(1, 'rgba(16, 93, 181, 0)');
            ctx.fillStyle = gradRef;
            ctx.fillRect(x, baseY + 2, barraW, refH);
          }
        }
      }

      window.requestAnimationFrame(animarVisualizador);
    }

    renderSugestoes();
    atualizarUI();
    window.requestAnimationFrame(animarVisualizador);

    return {
      abrirETocar(url) {
        wm.open('wmp');
        window.requestAnimationFrame(() => tocarPorTextoUrl(url));
      },
      destruirAoFechar,
    };
  }

  /* ==========================================================================
     10. PERSONALIZAÇÃO (PAPÉIS DE PAREDE E CORES DO VIDRO AERO)
     ========================================================================== */
  function initPersonalizacao(wm) {
    const padrao = {
      wallpaperId: CONFIG.papeisDeParede[0].id,
      customWallpaperUrl: '',
      temaCorId: CONFIG.temasCorAero[0].id,
      transparencia: true,
    };

    let cfg = { ...padrao };
    try {
      const parsed = JSON.parse(lerStorage(CONFIG.storage.visual, 'null'));
      if (parsed && typeof parsed === 'object') {
        cfg = {
          wallpaperId: parsed.wallpaperId || padrao.wallpaperId,
          customWallpaperUrl: parsed.customWallpaperUrl || '',
          temaCorId: parsed.temaCorId || padrao.temaCorId,
          transparencia:
            typeof parsed.transparencia === 'boolean' ? parsed.transparencia : true,
        };
      }
    } catch {
      cfg = { ...padrao };
    }

    const wpLayer = document.getElementById('wallpaper-layer');
    const wpGrid = document.getElementById('wallpaper-grid');
    const customForm = document.getElementById('custom-wallpaper-form');
    const customInput = document.getElementById('custom-wallpaper-input');
    const swatchesBox = document.getElementById('color-swatches');
    const transpToggle = document.getElementById('aero-transparency-toggle');

    function aplicarVisual(salvar = true) {
      if (cfg.wallpaperId === 'custom' && cfg.customWallpaperUrl) {
        wpLayer.style.backgroundImage = `url("${cfg.customWallpaperUrl}")`;
      } else {
        const escolhido =
          CONFIG.papeisDeParede.find((p) => p.id === cfg.wallpaperId) ||
          CONFIG.papeisDeParede[0];
        wpLayer.style.backgroundImage =
          escolhido.tipo === 'imagem' ? `url("${escolhido.valor}")` : escolhido.valor;
      }

      const tema =
        CONFIG.temasCorAero.find((t) => t.id === cfg.temaCorId) || CONFIG.temasCorAero[0];
      const rootStyle = document.documentElement.style;
      rootStyle.setProperty('--aero-glass-rgb', tema.glassRgb);
      rootStyle.setProperty('--aero-glass-dark-rgb', tema.glassDarkRgb);
      rootStyle.setProperty('--aero-taskbar-rgb', tema.taskbarRgb);

      desktopEl.classList.toggle('aero-desktop--opaque', !cfg.transparencia);
      transpToggle.checked = cfg.transparencia;
      customInput.value = cfg.customWallpaperUrl;

      wpGrid.querySelectorAll('.wallpaper-card').forEach((card) => {
        card.classList.toggle('is-active', card.getAttribute('data-wp-id') === cfg.wallpaperId);
      });
      swatchesBox.querySelectorAll('.color-swatch').forEach((sw) => {
        const ativo = sw.getAttribute('data-color-id') === cfg.temaCorId;
        sw.classList.toggle('is-active', ativo);
        sw.textContent = ativo ? '✓' : '';
      });

      if (salvar) salvarStorage(CONFIG.storage.visual, cfg);
    }

    CONFIG.papeisDeParede.forEach((wp) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'wallpaper-card';
      btn.setAttribute('data-wp-id', wp.id);

      const thumb = document.createElement('div');
      thumb.className = 'wallpaper-thumb';
      thumb.style.backgroundImage =
        wp.tipo === 'imagem' ? `url("${wp.valor}")` : wp.valor;

      const nm = document.createElement('div');
      nm.className = 'wallpaper-name';
      nm.textContent = wp.nome;

      const ds = document.createElement('div');
      ds.className = 'wallpaper-desc';
      ds.textContent = wp.descricao;

      btn.append(thumb, nm, ds);
      btn.addEventListener('click', () => {
        cfg.wallpaperId = wp.id;
        aplicarVisual(true);
      });
      wpGrid.appendChild(btn);
    });

    CONFIG.temasCorAero.forEach((tema) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'color-swatch';
      btn.setAttribute('data-color-id', tema.id);
      btn.title = tema.nome;
      btn.style.background = `linear-gradient(145deg, rgba(255,255,255,0.6) 0%, rgba(255,255,255,0.12) 45%, rgba(0,0,0,0.15) 100%), ${tema.amostraHex}`;
      btn.addEventListener('click', () => {
        cfg.temaCorId = tema.id;
        aplicarVisual(true);
      });
      swatchesBox.appendChild(btn);
    });

    customForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const limpa = customInput.value.trim();
      if (!limpa) return;
      cfg.wallpaperId = 'custom';
      cfg.customWallpaperUrl = limpa;
      aplicarVisual(true);
    });

    transpToggle.addEventListener('change', () => {
      cfg.transparencia = transpToggle.checked;
      aplicarVisual(true);
    });

    document.getElementById('btn-reset-layout').addEventListener('click', () => wm.resetLayout());
    document.getElementById('btn-reset-theme').addEventListener('click', () => {
      cfg = { ...padrao };
      aplicarVisual(true);
    });

    aplicarVisual(false);

    return {
      proximoWallpaper() {
        const idx = CONFIG.papeisDeParede.findIndex((p) => p.id === cfg.wallpaperId);
        cfg.wallpaperId = CONFIG.papeisDeParede[(idx + 1) % CONFIG.papeisDeParede.length].id;
        aplicarVisual(true);
      },
    };
  }

  /* ==========================================================================
     11. MENU INICIAR, MENU DE CONTEXTO, DESKTOP E BARRA DE TAREFAS
     ========================================================================== */
  function initShell(wm, personalizacao) {
    const startOrbBtn = document.getElementById('start-orb-btn');
    const startMenu = document.getElementById('start-menu');
    const startDefaultList = document.getElementById('start-default-list');
    const startResults = document.getElementById('start-search-results');
    const startSearchForm = document.getElementById('start-search-form');
    const startSearchInput = document.getElementById('start-search-input');
    const calendarFlyout = document.getElementById('calendar-flyout');
    const trayClockBtn = document.getElementById('tray-clock-btn');
    const contextMenu = document.getElementById('desktop-context-menu');
    const showDesktopBtn = document.getElementById('show-desktop-btn');
    const trayNetwork = document.getElementById('tray-network');

    function fecharPopups() {
      startMenu.classList.add('is-hidden');
      startOrbBtn.classList.remove('aero-start-orb--open');
      startOrbBtn.setAttribute('aria-expanded', 'false');
      calendarFlyout.classList.add('is-hidden');
      trayClockBtn.classList.remove('is-open');
      contextMenu.classList.add('is-hidden');
    }
    fecharPopupsCallback = fecharPopups;

    // Botão Iniciar
    startOrbBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const abrir = startMenu.classList.contains('is-hidden');
      fecharPopups();
      if (abrir) {
        startMenu.classList.remove('is-hidden');
        startOrbBtn.classList.add('aero-start-orb--open');
        startOrbBtn.setAttribute('aria-expanded', 'true');
      }
    });
    startMenu.addEventListener('click', (e) => e.stopPropagation());

    // Busca nos favoritos dentro do Menu Iniciar
    startSearchInput.addEventListener('input', () => {
      const termo = startSearchInput.value.trim().toLowerCase();
      if (!termo) {
        startDefaultList.classList.remove('is-hidden');
        startResults.classList.add('is-hidden');
        return;
      }
      startDefaultList.classList.add('is-hidden');
      startResults.classList.remove('is-hidden');
      startResults.innerHTML = '';

      const achados = favoritosIndex.filter((f) => f.textoBusca.includes(termo));
      if (achados.length === 0) {
        const p = document.createElement('p');
        p.className = 'start-search-empty';
        p.textContent = 'Nenhum favorito encontrado. Pressione Enter para buscar no Google.';
        startResults.appendChild(p);
        return;
      }

      const hd = document.createElement('div');
      hd.className = 'start-search-heading';
      hd.textContent = `Favoritos (${achados.length})`;
      startResults.appendChild(hd);

      achados.forEach((item) => {
        const a = document.createElement('a');
        a.href = item.url;
        a.target = item.target;
        if (item.target === '_blank') a.rel = 'noopener noreferrer';
        a.className = 'start-link-item';
        a.addEventListener('click', fecharPopups);

        const ico = document.createElement('span');
        ico.className = 'icon-slot';
        preencherIcone(ico, item.icone, 22);
        const lb = document.createElement('span');
        lb.textContent = item.titulo;
        a.append(ico, lb);
        startResults.appendChild(a);
      });
    });

    startSearchForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const q = startSearchInput.value.trim();
      if (!q) return;
      window.open(
        `https://www.google.com/search?q=${encodeURIComponent(q)}`,
        '_blank',
        'noopener,noreferrer'
      );
      startSearchInput.value = '';
      startDefaultList.classList.remove('is-hidden');
      startResults.classList.add('is-hidden');
      fecharPopups();
    });

    document.getElementById('start-reset-layout').addEventListener('click', () => {
      wm.resetLayout();
      fecharPopups();
    });

    startMenu.querySelectorAll('a').forEach((a) => {
      a.addEventListener('click', fecharPopups);
    });

    // Botões genéricos [data-open-window="..."] (desktop, sidebar, Menu Iniciar)
    document.querySelectorAll('[data-open-window]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = btn.getAttribute('data-open-window');
        if (WINDOW_IDS.includes(id)) wm.open(id);
        startSearchInput.value = '';
        startDefaultList.classList.remove('is-hidden');
        startResults.classList.add('is-hidden');
        fecharPopups();
      });
    });

    // Seleção visual dos ícones da área de trabalho
    const deskIcons = document.querySelectorAll('.aero-desktop-icon');
    deskIcons.forEach((icon) => {
      icon.addEventListener('click', (e) => {
        e.stopPropagation();
        deskIcons.forEach((i) => i.classList.remove('aero-desktop-icon--selected'));
        icon.classList.add('aero-desktop-icon--selected');
      });
    });

    // Botões de janela e previews na Barra de Tarefas
    document.querySelectorAll('[data-tb-window]').forEach((btn) => {
      btn.addEventListener('click', () => wm.taskbarClick(btn.getAttribute('data-tb-window')));
    });
    document.querySelectorAll('[data-preview-focus]').forEach((box) => {
      box.addEventListener('click', () => wm.taskbarClick(box.getAttribute('data-preview-focus')));
    });

    // Calendário flyout
    trayClockBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const abrir = calendarFlyout.classList.contains('is-hidden');
      fecharPopups();
      if (abrir) {
        calendarFlyout.classList.remove('is-hidden');
        trayClockBtn.classList.add('is-open');
      }
    });
    calendarFlyout.addEventListener('click', (e) => e.stopPropagation());

    // Aero Peek e Mostrar Área de Trabalho
    showDesktopBtn.addEventListener('mouseenter', () => {
      desktopEl.classList.add('aero-desktop--peek');
    });
    showDesktopBtn.addEventListener('mouseleave', () => {
      desktopEl.classList.remove('aero-desktop--peek');
    });
    showDesktopBtn.addEventListener('click', () => wm.showDesktop());

    // Status de rede online/offline real
    function atualizarRede() {
      const online = navigator.onLine !== false;
      trayNetwork.classList.toggle('is-offline', !online);
      trayNetwork.title = online
        ? 'Conectado · Acesso à Internet'
        : 'Sem conexão com a Internet';
    }
    window.addEventListener('online', atualizarRede);
    window.addEventListener('offline', atualizarRede);
    atualizarRede();

    // Menu de contexto (botão direito no fundo do desktop)
    desktopEl.addEventListener('contextmenu', (e) => {
      if (
        e.target.closest('.aero-window') ||
        e.target.closest('.aero-sidebar') ||
        e.target.closest('.aero-taskbar') ||
        e.target.closest('.aero-start-menu') ||
        e.target.closest('.aero-search-bar')
      ) {
        return;
      }
      e.preventDefault();
      fecharPopups();
      const x = Math.min(e.clientX, window.innerWidth - 236);
      const y = Math.min(e.clientY, window.innerHeight - 235);
      contextMenu.style.left = `${x}px`;
      contextMenu.style.top = `${y}px`;
      contextMenu.classList.remove('is-hidden');
    });
    contextMenu.addEventListener('click', (e) => e.stopPropagation());

    contextMenu.querySelectorAll('[data-ctx-action]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const acao = btn.getAttribute('data-ctx-action');
        fecharPopups();
        switch (acao) {
          case 'open-notepad': wm.open('notepad'); break;
          case 'open-wmp': wm.open('wmp'); break;
          case 'open-personalize': wm.open('personalize'); break;
          case 'open-guide': wm.open('guide'); break;
          case 'reset-layout': wm.resetLayout(); break;
          case 'toggle-sidebar': alternarSidebar(); break;
          case 'next-wallpaper': personalizacao.proximoWallpaper(); break;
        }
      });
    });

    // Clique no fundo e tecla Escape fecham menus e limpam seleção
    desktopEl.addEventListener('click', () => {
      fecharPopups();
      deskIcons.forEach((i) => i.classList.remove('aero-desktop-icon--selected'));
    });
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') fecharPopups();
    });
  }

  /* ==========================================================================
     12. INICIALIZAÇÃO
     ========================================================================== */
  function iniciar() {
    preencherTodosIconSlots();
    initFavoritosSidebar();
    initRelogioECalendario();
    const wm = createWindowManager();
    initBlocoDeNotas(wm);
    const wmp = initMediaPlayer(wm);
    onWindowCloseCallback = (id) => {
      if (id === 'wmp') wmp.destruirAoFechar();
    };
    initBarraPesquisa((url) => wmp.abrirETocar(url));
    const personalizacao = initPersonalizacao(wm);
    initShell(wm, personalizacao);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', iniciar);
  } else {
    iniciar();
  }
})();
