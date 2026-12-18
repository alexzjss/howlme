# howlme

Uma clareira para explorar, cultivar abóboras, escrever e fazer uma pausa com Lupi. Jogo local em português para navegadores com WebGL 2, IndexedDB e Web Audio.

## Rodar

Use Node.js 24 e npm. Na raiz do repositório, execute `npm ci` e depois `npm run dev`. Abra o endereço mostrado pelo Vite. Para testar a PWA use `npm run build` seguido de `npm run preview`. Após o primeiro carregamento completo em HTTPS ou localhost, o service worker mantém os recursos disponíveis offline. A instalação pelo menu do navegador depende da plataforma.

## Jogar

- Caminhe com WASD, setas ou tocando no chão. O personagem segue em linha reta até encontrar um obstáculo. Atravesse o rio pela ponte.
- Toque em um objeto ou use E por perto. O livro abre o diário, a prancheta abre tarefas, o broto abre hábitos e o relógio abre o Pomodoro. A barra inferior também acessa essas funções. Esc fecha o painel.
- Na casa, escolha a cor do telhado. Na horta, plante e colha após três minutos reais. A primeira colheita libera o chalé. Em Construir, escolha uma peça e toque em terreno livre. Use Remover para recolher peças colocadas, ou Concluir para voltar a andar.
- Toque em Lupi para dar carinho ou alternar entre seguir e ficar. Na nota musical, inicie a reprodução e ajuste instrumento, tom, BPM e camadas de ambiente. O som da chuva tem volume independente do clima visual.
- A luz automática segue a hora do dispositivo. O clima simulado usa intervalos de meia hora. A pausa de cinco minutos do Pomodoro começa quando você a inicia. Plantas maduras esperam e os registros de hábitos preservam dias anteriores.
- Em Ajustes, exporte um arquivo JSON antes de trocar de navegador ou limpar os dados do site. A importação substitui o progresso após confirmação. O arquivo inclui o diário em texto legível. Use uma aba por vez para evitar gravações concorrentes.

## Código e recursos

- `src/world.ts` controla a câmera ortográfica inclinada, volumes das casas, lotes de sprites e sombras, colisões e efeitos ambientais. O descarte de instâncias fora da câmera ocorre antes do envio dos lotes à GPU. O desenho em resolução reduzida usa filtragem de vizinho mais próximo.
- `art.py` gera o terreno, o atlas, os ícones PNG e as coordenadas em `src/atlas.json`. Os recursos já estão incluídos. Para redesenhar, execute `python art.py` com Pillow instalado.
- `src/audio.ts` sintetiza música e sons naturais em Tone.js sob demanda. `src/state.ts` define o formato do progresso e as regras de tempo. `src/App.svelte` integra os painéis e o salvamento automático com Dexie a cada meio segundo quando existem mudanças.
- As fontes Pixelify Sans e Nunito são empacotadas localmente via Fontsource.

## Validar

Execute `npm test` para as regras de tempo e importação. O build executa svelte-check. Com o preview de produção ativo na porta 4173, execute `URL=http://localhost:4173 OFFLINE=1 node tests/browser.mjs`. Defina CHROMIUM se o executável estiver fora de /usr/bin/chromium. O teste Playwright usa um perfil isolado, mede desenhos WebGL em janelas de 2,5 segundos e verifica fluxos do jogo e recarga offline. A emulação de toque usa o hardware do computador de teste.

## GitHub Pages

Em Settings → Pages, escolha GitHub Actions como origem. O fluxo em `.github/workflows/pages.yml` testa, gera e publica `dist` em pushes para main ou por execução manual. Para o plano gratuito do GitHub, use um repositório público. A base relativa permite servir o jogo sob /howlme/. O jogo dispensa login e backend.

## Primeiro acesso e ambientação

Em Nova fazenda, escolha nome, pele, cabelo, roupa e estilo. O Bosque tem mata fechada e lanternas, o Pomar concentra macieiras ao sul e o Prado abre espaço para construir. Para mudar depois, abra Ajustes → Personalizar. Importar histórico aceita o JSON da versão anterior. Quem já tem um jogo salvo neste navegador entra direto na fazenda.

O mês local é dividido em quatro intervalos iguais de primavera, verão, outono e inverno. Em meses de 31 dias, as mudanças ocorrem no dia 8 às 18h, dia 16 às 12h e dia 24 às 6h. O clima é simulado offline a cada duas horas conforme a estação. Você pode fixar uma estação, escolher luz e clima e desligar as partículas.

A abertura e as árvores e casas usam as ilustrações originais bosque.png e forest.png. O módulo src/art.ts compõe os sprites e aplica as paletas sazonais em tempo de execução sobre o atlas e o terreno base de art.py.
