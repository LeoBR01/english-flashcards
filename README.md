# English Flashcards SRS

Plugin para Obsidian que implementa um sistema de repetição espaçada (SRS) com o algoritmo SM-2 para treino de vocabulário em inglês, estilo Anki.

## Features

- Algoritmo SM-2 clássico com 4 níveis de avaliação (Again / Hard / Good / Easy)
- Geração automática de 50 flashcards com palavras comuns do inglês
- Leitura de arquivos Markdown do vault com padrão de flashcard
- Sessão diária com limite configurável de cards novos e revisões
- Interface de estudo com flip (barra de espaço ou botão)
- Persistência de estado em `.obsidian/plugins/english-flashcards/data.json`

## Instalação manual

1. Faça o build:
   ```bash
   npm install
   npm run build
   ```

2. Copie para o vault:
   ```bash
   mkdir -p CAMINHO_DO_VAULT/.obsidian/plugins/english-flashcards
   cp main.js manifest.json CAMINHO_DO_VAULT/.obsidian/plugins/english-flashcards/
   ```

3. No Obsidian: **Settings → Community plugins → Habilitar "English Flashcards SRS"**

## Quick Start

```bash
git clone https://github.com/lbr77/english-flashcards
cd english-flashcards
npm install
npm run build

# Copie para o vault (ajuste o caminho)
mkdir -p ~/meu-vault/.obsidian/plugins/english-flashcards
cp main.js manifest.json ~/meu-vault/.obsidian/plugins/english-flashcards/
```

Depois no Obsidian:
1. Abra o Command Palette (`Ctrl+P`)
2. Execute **"Generate English Flashcards"** para criar os 50 cards iniciais
3. Clique no ícone de livro na ribbon ou execute **"Iniciar sessão de estudo"**

## Padrão de flashcard (Markdown)

Para criar seus próprios cards, crie um arquivo `.md` com este formato:

```markdown
---
tags: [flashcard, english]
---
#card
Word: serendipity
IPA: /ˌser.ənˈdɪp.ɪ.ti/
Sentence: "Finding this café was pure serendipity."
?
Translation: Encontrar algo bom sem estar procurando.
PT Example: "Encontrar esse café foi pura serendipidade."
```

Campos obrigatórios: `Word`, `Sentence`, `Translation`, `PT Example`
Campos opcionais: `IPA`

## Configuração

Em **Settings → English Flashcards SRS**:

| Configuração | Padrão | Descrição |
|---|---|---|
| Pasta dos flashcards | `Flashcards/English` | Onde os cards gerados são salvos |
| Cards novos por dia | `20` | Máximo de novos cards por sessão |
| Revisões por dia | `100` | Máximo de revisões por sessão |

## Algoritmo SM-2

| Botão | Quality | Efeito |
|---|---|---|
| Again | 0 | Reseta o card para o início |
| Hard | 3 | Avança, mas com intervalo reduzido |
| Good | 4 | Avança normalmente |
| Easy | 5 | Avança com intervalo estendido |

## Desenvolvimento

```bash
npm install          # instalar dependências
npm test             # rodar testes unitários (sm2 + parser)
npm run dev          # build em modo watch
npm run build        # build de produção
```

## Arquitetura

- `src/sm2.ts` — algoritmo SM-2 puro, sem dependências do Obsidian (testável)
- `src/parser.ts` — parsing de Markdown; `parseCardContent()` é função pura
- `src/flashcard-modal.ts` — UI de estudo usando Obsidian Modal API
- `src/settings.ts` — configurações persistidas via `Plugin.saveData()`
- `src/wordlist.ts` — 50 palavras hardcoded como seed inicial
- `src/main.ts` — orquestra tudo, registra commands e ribbon

## License

MIT
