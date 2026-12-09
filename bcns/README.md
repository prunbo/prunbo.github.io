# Meu Arquivo de Jogos 🎮

Catálogo pessoal de jogos com estética **Frutiger Aero / Web 2.0** (inspirada no Windows Vista), hospedado no **GitHub Pages**.

## Estrutura do projeto

```
.
├── index.html      # Estrutura da página e os cards dos jogos (HTML puro)
├── css/
│   └── style.css   # Todo o visual: variáveis, Aero Glass, cards, modais e responsividade
├── js/
│   └── script.js   # Interatividade: busca, filtros, ordenação, favoritos e modais
└── LICENSE
```

Sem frameworks, sem build e sem dependências externas — apenas HTML, CSS e JavaScript.

## Como adicionar um novo jogo

1. Abra `index.html` e localize `<div class="games-grid" id="gamesGrid">`.
2. Copie um bloco entre `<!-- INÍCIO DO CARD DO JOGO -->` e `<!-- FIM DO CARD DO JOGO -->`.
3. Cole logo abaixo do último card e edite:
   - `data-genre`: gênero em minúsculas (ex.: `aventura`, `acao`, `corrida`, `rpg`, `puzzle`)
   - `data-year`: ano de lançamento (ex.: `2008`)
   - `src` da `<img>`: link da capa ou arquivo local (ex.: `capas/meu-jogo.jpg`)
   - `game-tag`, `game-platform`, `game-title`, `game-desc` e o `href` do botão

Os contadores da barra lateral, o total do cabeçalho e os botões de gênero são recalculados automaticamente pelo `js/script.js`. Gêneros novos ganham um botão de filtro próprio sem precisar editar o JavaScript.

O modelo de card também está disponível dentro do site, em **Extras → Como Adicionar Jogos**, com botão para copiar o código.

## Como publicar no GitHub Pages

1. Envie os arquivos para a branch `main`.
2. Acesse **Settings → Pages**.
3. Em **Source**, escolha *Deploy from a branch*, branch `main` e pasta `/ (root)`. Salve.

O site fica disponível em `https://<usuario>.github.io/<repositorio>/`.

## Desenvolvimento local

Basta abrir `index.html` no navegador. Para servir com um servidor local (necessário para testar caminhos relativos exatamente como no Pages):

```bash
python3 -m http.server 8000
```

Depois acesse `http://localhost:8000`.
