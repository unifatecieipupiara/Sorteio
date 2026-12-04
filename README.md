# Sorteios UniFatecie: polos Ipupiara-BA e Barra do Mendes-BA

Sites de sorteio com arte para os stories. Cada sorteio fica numa parte do repositório:

| Sorteio | Situação | Endereço (depois de renomear o repositório para **Sorteio**) |
|---|---|---|
| **TBT UniFatecie** (concluintes) | 🟢 atual | `https://unifatecieipupiara.github.io/Sorteio/` (leva para `tbt/`) |
| Painel do TBT | 🟢 atual | `https://unifatecieipupiara.github.io/Sorteio/tbt/sorteio.html` |
| Sorteio Black (alunos) | ⏸️ encerrado, guardado | `https://unifatecieipupiara.github.io/Sorteio/black.html` (painel: `sorteio.html`) |
| Arte de estudante (sem sorteio) | sempre disponível | `https://unifatecieipupiara.github.io/Sorteio/arte.html` |

O **endereço principal** (`index.html`) redireciona para o sorteio atual. No próximo sorteio, troque o destino nas duas linhas indicadas dentro de `index.html`.

---

# TBT UniFatecie (concluintes)

**Como funciona:** só participa quem está no **pré-cadastro de concluintes** (lista colada na planilha).
1. O concluinte digita o **nome completo** e escolhe o **curso que concluiu**. A lista de cursos vem do próprio pré-cadastro, separada em Graduação e Pós-Graduação.
2. O site confere na planilha. Ele ignora acentos e maiúsculas e aceita quem omite ou acrescenta nomes do meio, mas o **primeiro e o último nome** e o **curso** precisam bater. Quem não bate vê uma mensagem para conferir o nome ou falar com o polo, e a tentativa fica na aba **Não encontrados**.
3. Confirmado, o concluinte envia a foto e recebe a **arte TBT** (o modelo do Canva) com a foto, o nome e o curso do pré-cadastro, mais a linha "Graduação • Concluído em 05/2026" (mês/ano).
4. Ao gerar a arte, a participação é registrada com um **número de inscrição**. Vale **uma participação por pessoa**, mesmo que ela tenha concluído mais de um curso.
5. Para valer, o concluinte posta nos stories marcando **@unifatecie.ipupiara**, até **sexta, 11/12/2026, às 23h59**. **Sorteio e matrícula: 12/12/2026.** Prêmio: **1 curso de Pós-Graduação à escolha, exceto Engenharia de Segurança do Trabalho**.

### Configurar o TBT (passo a passo)

1. **Planilha nova** (não use a do Black): [sheets.new](https://sheets.new) → *Extensões → Apps Script* → cole todo o [`apps-script/TBT.gs`](apps-script/TBT.gs).
2. Troque a `CHAVE_ADMIN` (senha do painel). O `ENCERRAMENTO` já está em 11/12/2026 às 23h59.
3. Salve, escolha a função **`configurar`** e clique em **Executar** (autorize). Ela cria as abas **Pré-cadastro**, **Inscrições** e **Não encontrados**.
4. **Cole a lista de concluintes** na aba **Pré-cadastro**, a partir da linha 2:

   | Nome | Curso | Tipo | Conclusão | Polo |
   |---|---|---|---|---|
   | Maria Aparecida da Silva | Pedagogia | Graduação | 2019 | Polo Ipupiara-BA |
   | Ana Lúcia Gonçalves | Neuropsicopedagogia Clínica e Institucional | Pós-Graduação | 15/03/2023 | Polo Barra do Mendes-BA |

   - **Nome:** completo, como no diploma. **Curso:** escreva sempre igual para o mesmo curso, porque é o texto que aparece na lista e na arte.
   - **Tipo:** "Graduação" ou "Pós-Graduação". Se ficar vazio, vale Graduação, a não ser que o curso comece com MBA/Especialização.
   - **Conclusão:** data (dd/mm/aaaa) ou mês/ano. A arte mostra **mês/ano**, por exemplo "Concluído em 05/2026". Se ficar vazio, a arte mostra só o tipo. **Polo:** opcional, serve para o filtro do painel.
   - Quem concluiu dois cursos pode ter duas linhas. Ele escolhe qual curso vai na arte, e continua valendo uma participação só.
   - Pode acrescentar concluintes a qualquer momento. O site lê a lista na hora.
5. **Implantar → Nova implantação → App da Web** (Executar como: **Eu** · Quem pode acessar: **Qualquer pessoa**) → copie a URL `/exec` → cole em `tbt/config.js` → `urlBackend`. Se preferir, me mande a URL que eu coloco.
6. Teste: participe com um nome da lista, confira a linha em **Inscrições**, abra o painel (`tbt/sorteio.html`) com a chave e **apague a linha de teste**.

**Arquivos do TBT:** `tbt/index.html` (site), `tbt/app.js` (fluxo), `tbt/config.js` (textos, datas, regulamento e posições na arte), `tbt/modelo.webp` (arte do Canva com a área da foto transparente), `tbt/exemplo.jpg` (arte de exemplo da tela inicial), `tbt/sorteio.html` (painel, mostra o nº de inscrição) e `apps-script/TBT.gs`.

> **Arte em melhor qualidade:** o modelo recebido tem 900×1600 e é ampliado para 1080×1920. Se puder, exporte do Canva em **1080×1920**, sem os textos "Insira aqui sua foto", "Seu nome" e "Seu curso", e com a área da foto transparente (PNG).

---

# Sorteio Black UniFatecie (encerrado, guardado para reaproveitar)

Página: `black.html` · painel: `sorteio.html` · configurações: `js/config.js` · backend: `apps-script/Codigo.gs`.

Site para o sorteio entre os alunos dos polos. O aluno:

1. **Se identifica** (nome, RA, polo, curso e @ do Instagram) e aceita o regulamento.
2. **Envia a foto** e ajusta o enquadramento no próprio site (arrastar, zoom, girar).
3. **Recebe a arte pronta** no formato stories (1080×1920) com a foto, “ESTUDANTE DE <CURSO>”, nome, polo e o logo. O aluno **concorre com o próprio RA**.
4. **Compartilha nos stories** direto pelo botão do celular e marca o seu perfil.

**Página só de arte (`arte.html`):** para quem quer apenas a arte, sem participar do sorteio. Pede só nome, curso e foto (ou, marcando **Pós-Graduação**, o nome da especialização, digitado livremente: a arte mostra “ESPECIALIZAÇÃO EM …”, texto configurável em `arte.textos.rotuloPos`), não mostra o polo na arte e **não salva nada** (não fala com a planilha). Endereço: `https://unifatecieipupiara.github.io/Sorteio/arte.html`.

As inscrições ficam numa **planilha do Google** (um RA = uma inscrição). No dia, o **painel do sorteio** (`sorteio.html`) sorteia com animação, e dá para usar numa live.

---

## O que já está configurado e o que falta

| Item | Situação | Onde fica |
|---|---|---|
| Logo UniFatecie (branco, fundo transparente) | ✅ pronto | `assets/logo.png` |
| Perfil a marcar: **@unifatecie.ipupiara** | ✅ pronto | `js/config.js` → `perfilInstagram` |
| Polos: **Ipupiara-BA** e **Barra do Mendes-BA** | ✅ pronto | `js/config.js` → `polos` **e** `apps-script/Codigo.gs` → `POLOS` |
| Prêmio: **6 camisas UniFatecie (3 por polo)** | ✅ pronto | `js/config.js` → `campanha` |
| Foto das camisas (imagem ilustrativa) | ✅ pronto | `assets/premio.jpg` |
| Lista de cursos (82, em ordem alfabética) | ✅ pronto | `js/config.js` → `cursos` |
| Prazo (30/11 às 23h59) e sorteio (01/12) | ✅ pronto | `js/config.js` → `campanha.encerramento` / `dataSorteio` (e `ENCERRAMENTO` no `Codigo.gs`) |
| Texto do regulamento | ⏳ revisar | `js/config.js` → `regulamento` |
| Planilha + URL do Apps Script | ⏳ falta | Passo 1 abaixo → `js/config.js` → `urlBackend` |
| *(Opcional)* Fundo/moldura feitos no Canva | — | `assets/fundo.png` / `assets/moldura.png` |

---

## Passo 1: Planilha (banco de dados)

1. Acesse [sheets.new](https://sheets.new) e crie uma planilha, por exemplo “Sorteio Black – Inscrições”.
2. Menu **Extensões → Apps Script**.
3. Apague o que estiver no editor e cole todo o conteúdo de [`apps-script/Codigo.gs`](apps-script/Codigo.gs).
4. No topo do código, ajuste:
   - `CHAVE_ADMIN`: uma senha sua, usada no painel do sorteio.
   - `POLOS`: **exatamente** os mesmos nomes do `js/config.js`.
   - `ENCERRAMENTO`: data/hora limite.
5. Salve (ícone de disquete). Selecione a função **`configurar`** e clique em **Executar**. O Google pede autorização:
   **Revisar permissões → sua conta → Avançado → Acessar (não seguro) → Permitir**.
   (O aviso aparece porque o script é seu e não foi “verificado” pelo Google. É normal.)
6. **Implantar → Nova implantação** → engrenagem → **App da Web**:
   - Executar como: **Eu**
   - Quem pode acessar: **Qualquer pessoa**
7. Clique em **Implantar** e copie a **URL do app da Web** (termina com `/exec`).
8. Cole essa URL em `js/config.js`, no campo `urlBackend`.

> Se a opção “Qualquer pessoa” não aparecer, sua conta institucional bloqueia esse acesso. Use uma conta Gmail pessoal.
>
> **Alterou o `Codigo.gs` depois?** Vá em *Implantar → Gerenciar implantações → lápis → Versão: Nova versão → Implantar*. Assim a URL continua a mesma.

A planilha terá as colunas: **Nº inscrição · Data/hora · Nome · RA · Polo · Curso · Instagram**.

- **RA já cadastrado por outra pessoa:** se alguém tentar se inscrever com um RA que já está na planilha com **outro primeiro nome**, a inscrição é bloqueada (a arte não é liberada) e a tentativa fica registrada na aba **Conflitos de RA**, com o nome digitado e o nome já cadastrado. Mesmo primeiro nome = mesma pessoa voltando para refazer a arte (liberado, sem linha nova).
- **Ordenar a planilha:** use sempre *Dados → Classificar página* (ordena as linhas inteiras). Ordenar só algumas colunas mistura os dados entre os alunos.
- Pode criar colunas extras (ex.: “Postou?”) **depois** da coluna Instagram.

## Passo 2: Ajustar `js/config.js`

Todas as configurações ficam nesse arquivo, com comentários em português. Preencha pelo menos:
`urlBackend`, `perfilInstagram`, `polos`, `cursos`, `campanha.premio`, `campanha.encerramento`, `campanha.dataSorteio`.

## Passo 3: Logo e arte

- Coloque o logo em `assets/logo.png`. Enquanto ele não existir, o site escreve “UniFatecie” em texto no lugar.
- Cores: `arte.corDestaque` (padrão laranja `#FF7A00`).
- Marca d'água do fundo: `arte.textura` (padrão `'BLACK'`; use `''` para tirar).
- Espaço laranja do rodapé, onde o aluno coloca o sticker de menção: `arte.rodape` (padrão vazio; `texto: '@{perfil}'` escreve o @ dentro; `mostrar: false` tira o espaço).

### Usando uma arte do Canva (opcional)

1. No Canva, crie um design **1080 × 1920 px** (Story do Instagram).
2. Monte o fundo e **deixe livre a área da foto**. No padrão ela é um círculo com centro em **x 540, y 770** e raio **300 px**. Deixe livre também a área dos textos, de **y 1130 a 1625**.
3. Exporte como **PNG** e salve como `assets/fundo.png`. Em `config.js`, coloque `fundo: 'assets/fundo.png'`.
4. Se quiser um elemento **por cima** da foto (moldura com o miolo transparente), exporte só ela como PNG com fundo transparente → `assets/moldura.png` e `moldura: 'assets/moldura.png'`.
5. Se o seu design já tiver o logo ou o rodapé, use `logo: ''`, `logoTextoReserva: ''` e/ou `rodape: { mostrar: false }`. Para tirar o anel laranja: `foto.borda: false`.
6. Posições e tamanhos da foto, do logo e dos textos estão em `arte.foto`, `arte.logoPosicao` e `arte.textos`.

## Passo 4: Publicar o site (GitHub Pages, grátis)

O site é só HTML, CSS e JS, então não precisa de servidor.

1. Garanta que os arquivos estejam no branch **`main`** (faça o merge do pull request).
2. No GitHub: **Settings → Pages**.
3. Em *Build and deployment*: **Source: Deploy from a branch** → Branch: **`main`** → pasta **`/ (root)`** → **Save**.
4. Em 1 ou 2 minutos o site fica no ar em:
   **https://unifatecieipupiara.github.io/Sorteio/black.html**
   e o painel em **https://unifatecieipupiara.github.io/Sorteio/sorteio.html**

A cada alteração enviada ao `main`, o site se atualiza sozinho. O código não guarda senhas: a chave do painel fica só no Apps Script.

## Passo 5: Testar antes de divulgar

1. Abra o site no celular e faça uma inscrição de teste.
2. Confira se a linha apareceu na planilha.
3. Teste **Compartilhar nos stories** (Android e iPhone).
4. Abra `.../sorteio.html`, digite a `CHAVE_ADMIN` e carregue os participantes.
5. **Apague as linhas de teste da planilha** antes de divulgar. Mantenha a linha 1, que é o cabeçalho.

Sem a `urlBackend` configurada, o site funciona em **modo de teste**: gera a arte, mas avisa que não salvou. O painel de sorteio oferece participantes fictícios para ensaio.

---

## No dia do sorteio

1. Abra `sorteio.html` → digite a chave → **Carregar**.
2. Escolha **Polo Ipupiara-BA** no filtro e clique em **Sortear** 3 vezes. Depois troque para **Polo Barra do Mendes-BA** e sorteie mais 3. A opção “Não sortear quem já ganhou” vem marcada.
3. Use **Tela cheia** para mostrar na live. O sorteio usa gerador aleatório criptográfico.
4. Antes de anunciar, **confira se o @ sorteado marcou o seu perfil**. Toda menção em story chega nas suas **mensagens (Direct)** do Instagram. Confira também o RA no sistema acadêmico.

## Dicas

- **Divulgação:** link na bio, sticker de link nos stories, grupos de WhatsApp das turmas e um QR Code impresso nos polos.
- **Navegador do Instagram:** quem abre o link pelo Instagram cai no navegador interno, que às vezes não salva imagens. O site detecta isso e sugere “Abrir no navegador”. Também dá para salvar segurando o dedo na imagem.
- **Stories somem em 24 h:** acompanhe as menções durante a campanha, não só no dia do sorteio.
- **LGPD:** o aluno aceita o uso dos dados só para o sorteio. Depois do resultado, apague ou arquive a planilha.

---

## Suspender e reativar (próximo sorteio)

> 1ª edição: **Sorteio Black UniFatecie**, inscrições até 30/11/2026 e sorteio em 01/12/2026 (6 camisas, 3 por polo).

### Suspender o site (sem apagar nada)

1. No GitHub: **Settings → Pages → Build and deployment → Branch**, troque `main` por **None** e clique em **Save**.
2. Em alguns minutos os links param de abrir (site do sorteio, página de arte e painel). O código, as imagens e o histórico continuam no repositório.
3. **Apps Script:** pode deixar como está. Depois da data de `ENCERRAMENTO`, ele recusa novas inscrições. *Não arquive a implantação*: se arquivar, a URL muda e será preciso criar outra e colocar a nova em `urlBackend`.
4. **Planilha (LGPD):** depois de entregar os prêmios, faça um backup (*Arquivo → Fazer download*) e apague as linhas dos alunos nas abas **Inscrições** e **Conflitos de RA**. Mantenha a **linha 1 (cabeçalho)** de cada aba.

### Reativar para um novo sorteio

**1. Atualize `js/config.js`:**

| O que | Onde |
|---|---|
| Nome, chamada e selo da campanha | `campanha.titulo`, `campanha.subtitulo`, `campanha.selo` |
| Prêmio | `campanha.premio`, `campanha.premioDetalhe` e a foto `assets/premio.jpg` (mesmo nome de arquivo) |
| Datas | `campanha.encerramento` (formato `AAAA-MM-DDTHH:MM:SS-03:00`) e `campanha.dataSorteio` |
| Regras | `regulamento` |
| Perfil a marcar | `perfilInstagram` |
| Polos e cursos (se mudarem) | `polos` e `cursos` |

**2. Atualize o Apps Script** (Extensões → Apps Script, na planilha):
- `ENCERRAMENTO` com a nova data. Se os polos mudaram, mude também `POLOS`, com os nomes **idênticos** aos de `polos` no `config.js`.
- Confira se `CHAVE_ADMIN` continua com a **sua** senha (não `TROQUE-ESTA-CHAVE`).
- Salve e publique: **Implantar → Gerenciar implantações → lápis → Versão: Nova versão → Implantar**. A URL continua a mesma.

**3. Planilha:** confirme que as abas **Inscrições** e **Conflitos de RA** estão vazias, só com o cabeçalho. A numeração das inscrições recomeça do 1 sozinha.

**4. Publique de novo:** **Settings → Pages → Branch: `main` / `(root)` → Save**. Os endereços são os mesmos:
- Endereço principal (leva ao sorteio atual): `https://unifatecieipupiara.github.io/Sorteio/`
- Página só de arte: `https://unifatecieipupiara.github.io/Sorteio/arte.html`
- Sorteio Black: `https://unifatecieipupiara.github.io/Sorteio/black.html` (painel `sorteio.html`) · TBT: `.../Sorteio/tbt/` (painel `tbt/sorteio.html`)

**5. Teste antes de divulgar** (como no Passo 5): faça uma inscrição pelo celular, confira a linha na planilha, abra o painel com a chave e **apague a linha de teste**.

## Estrutura

```
index.html            Endereço principal: redireciona para o sorteio atual
black.html            Sorteio Black: site do aluno (inscrição)
tbt/                  Sorteio TBT (site, painel, config, arte-modelo)
apps-script/TBT.gs    Backend do TBT (planilha própria)
arte.html             Página só de arte (sem polo, sem salvar)
sorteio.html          Painel do Sorteio Black (organizador)
css/style.css         Visual do site
css/sorteio.css       Visual do painel
js/config.js          Configurações do Sorteio Black e da página de arte
js/arte.js            Desenho da arte (canvas), usado por todos os sorteios
js/app.js             Fluxo do Sorteio Black
js/arte-livre.js      Fluxo da página só de arte
js/sorteio.js         Lógica do painel (Black e TBT)
apps-script/Codigo.gs Backend do Sorteio Black
assets/               logo.png, fundo.png, moldura.png
```
