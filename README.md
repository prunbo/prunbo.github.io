# prunbo.github.io — Página Inicial Windows 7 Frutiger Aero (HTML, CSS e JS puros)

Página inicial de navegador (estilo dashboard) inspirada na interface **Frutiger Aero do Windows 7**, feita **100% em HTML, CSS e JavaScript puros** — sem React, sem Tailwind, sem Node.js e sem etapa de build. É só subir para o **GitHub Pages** (`prunbo.github.io`) e usar!

---

## 📁 Arquivos necessários no GitHub Pages

Suba apenas estes **3 arquivos e 1 pasta** para a raiz do repositório `prunbo.github.io`:

```text
prunbo.github.io/
├── index.html          # Estrutura da página, ícones do desktop e favoritos da sidebar
├── style.css           # Todo o visual Frutiger Aero (variáveis de cor em :root)
├── script.js           # Relógios, janelas arrastáveis, Bloco de Notas e Media Player
└── images/
    ├── aero-harmony.jpg
    └── aero-nature.jpg
```

> **Abre localmente direto no navegador!**  
> O `index.html` já usa `<script src="./script.js" defer></script>` (e **não** `type="module"`), então você pode dar duplo clique no arquivo e abrir em `file://` sem servidor, sem Node.js e sem build. O `--defer` garante que o JavaScript rode depois que o HTML terminar de carregar.
>
> **Sobre a cópia em `public/script.js`:** ela existe apenas para o comando `npm run build` deste ambiente gerar um `dist/index.html` completo. Para publicar no GitHub Pages, suba os arquivos da **raiz** (`index.html`, `style.css`, `script.js`, `images/`) — você só precisa editar o `script.js` da raiz. Caso edite o arquivo e também queira regenar o `dist/`, rode `cp script.js public/script.js && npm run build`.

---

## ✨ O que a página inclui

- **Horário de Brasília (BRT / UTC−3) e UTC em destaque** (canto superior esquerdo) com segundos, data completa em português, mini relógio analógico de vidro e clique para copiar o *timestamp*.
- **Sidebar direita de URLs favoritas** editável diretamente no `index.html` com tags `<a>` simples, contador automático, filtro de busca, categorias expansíveis e botão para recolher/reabrir.
- **Bloco de Notas do Windows 7**: janela arrastável, redimensionável pelas 8 bordas, **Minimizar**, **Maximizar/Restaurar** e **Fechar**, menus completos (`Arquivo`, `Editar`, `Formatar`, `Exibir`, `Ajuda`), salvamento automático no `localStorage`, abrir/baixar `.txt`, atalho `F5` (hora/data), quebra de linha, troca de fonte/tamanho e barra de status (`Ln, Col`).
- **Windows Media Player 12 (YouTube — Vídeo & Áudio)**: janela arrastável, redimensionável, **Minimizar**, **Maximizar/Restaurar** e **Fechar**. Cole (`Ctrl+V`) ou **arraste e solte** qualquer link do YouTube (`watch?v=`, `youtu.be/`, `shorts/`, `live/`, `music.youtube.com`, playlists), alterne instantaneamente entre **Vídeo** e **Áudio** sem interromper a reprodução, aproveite o visualizador em Canvas 2D (`Barras`, `Ondas` ou `Capa`), lista de faixas recentes salva no navegador e áudio contínuo mesmo com a janela minimizada.
- **Dashboard completo**: barra de pesquisa (`Google`, `DuckDuckGo`, `YouTube`, `GitHub`) com detecção automática de links do YouTube, **Barra de Tarefas (Superbar)** com **Menu Iniciar**, **Aero Peek** no hover dos ícones, **calendário mensal** no relógio, botão **Mostrar Área de Trabalho**, menu de **botão direito** no fundo e janela **Personalização** (wallpapers e 8 cores do vidro Aero).

---

## ✏️ Como adicionar ou editar favoritos no `index.html`

Abra `index.html`, encontre a seção **`SIDEBAR DIREITA DE URLS FAVORITAS`** e adicione ou edite tags `<a>` dentro de qualquer `<section class="fav-group" data-categoria="...">`:

```html
<section class="fav-group" data-categoria="Repositório">
  <a href="https://prunbo.github.io/meus-pdfs/" data-icone="livro" data-desc="Apostilas e e-books">
    Meus PDFs
  </a>
</section>
```

- `href`: URL do link (obrigatório).
- `data-icone`: `imagem`, `livro`, `pasta`, `github`, `youtube`, `musica`, `globo`, `codigo`, `nuvem`, `documento`, `ferramenta`, `estrela` — ou a URL direta de uma imagem/favicon PNG!
- `data-desc`: subtítulo curto exibido abaixo do nome (opcional).
- `target="_self"`: adicione apenas se quiser abrir na mesma aba (o padrão é nova aba).

---

## 🎨 Como trocar wallpapers, cores e nota inicial

- **Papéis de parede, cores do vidro, buscadores, nota inicial e sugestões do YouTube**: edite o objeto `CONFIG` no topo de `script.js` (e coloque novas imagens dentro da pasta `images/`).
- **Cores, transparência, desfoque e tamanhos**: ajuste as variáveis CSS dentro de `:root` no início de `style.css`.

---

## 🌐 Como configurar como página inicial do navegador

1. No GitHub, ative o **GitHub Pages** em **Settings → Pages** apontando para a branch `main` (pasta `/ (root)`).
2. Aguarde publicar em `https://prunbo.github.io/`.
3. Nas configurações do seu navegador (Chrome, Firefox, Edge, Brave, etc.), defina `https://prunbo.github.io/` como página inicial.
