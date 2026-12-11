# Predictive Surplus Engine: relatório da sessão de testes

*Relatório pessoal, não é entregável do curso. Sessão de 2026-12-09, sobre o commit `a065121` ("Predictive Surplus Engine first draft").*

> **Atualização (2026-12-10): B1 a B9 foram corrigidos** e viraram testes de regressão em `lib/surplus-regression.test.ts`, `tests/integration/surplus-regression.test.ts` e `tests/e2e/smoke.test.ts` (teste B2). Os arquivos exploratórios `pure/engine/http.test.ts` foram removidos. Continuam em aberto só os itens C1 a C6, que dependem de decisão sua, e as miudezas do B10. Abaixo está o texto original, de antes das correções.

---

## 0. Resumo em 30 segundos

- **A base está sólida.** As suítes do projeto passam: 48 testes unitários, 21 de integração e 12 e2e. Não há drift entre migrations e schema. Também passaram as invariantes matemáticas, testadas em 20 mil históricos aleatórios, os fusos horários e o controle de acesso por papel nas 35 combinações de papel × página.
- **Achei 10 bugs e 6 comportamentos para você decidir.** Os 4 que eu corrigiria primeiro:
  1. **Open redirect no login.** Com `/login?next=/%09/site-malicioso.com`, depois do login o navegador vai para `site-malicioso.com`. A lógica é anterior ao módulo, mas foi movida para `postLoginPath` neste commit.
  2. **`/forecast?error=__proto__` derruba a página com HTTP 500.** O mesmo vale para `constructor`, `toString`, `valueOf` e `hasOwnProperty`.
  3. **Dois alertas de "high risk" para o mesmo dia.** Isso viola o REQ-FUNC-021 AC9, que pede um alerta por dia.
  4. **O campo de peso aceita `0x1A`, que é gravado como 26 kg.** Confirmei pela server action real.
- Nenhum bug **do engine** afeta o marketplace. O isolamento (AC6 e AC8) se manteve em todos os testes. A exceção é o B1, que fica no **login compartilhado** por todo o app, não no engine.

---

## 1. Como o módulo funciona

### 1.1 Visão geral do fluxo

```mermaid
flowchart LR
  A[Staff registra o serviço<br>/forecast → logDailyProduction] -->|parseProductionEntry| B[(DailyProduction<br>1 linha por hall/dia/serviço/categoria)]
  B -->|loadProductionSeries| C[Séries<br>hall → LUNCH:COOKED_MEAT ...]
  C -->|forecastSurplus| D[Resultado puro<br>média, faixa, redução, risco]
  T[Scheduler tick 60 s<br>ou opt-in] --> E[generateSurplusForecasts]
  C --> E
  D --> E
  E -->|1 transação por hall+dia| F[(SurplusForecast)]
  E -->|se amanhã = HIGH| G[(Notification p/ supervisors)]
  F --> H[loadSurplusDashboard<br>/admin e /forecast]
  F --> I[loadForecastDay<br>chat get_surplus_forecast]
  F --> J[loadTodaySurplusSummary<br>banner em /merchant]
  C -->|backtestSeries recalcula| H
```

### 1.2 Os arquivos e o papel de cada um

| Arquivo | Papel |
|---|---|
| [lib/surplus-forecast.ts](../lib/surplus-forecast.ts) | **Funções puras, sem banco.** Chaves de dia, fuso do campus, o método de previsão, o backtest, as métricas e a validação do formulário. |
| [lib/surplus-engine.ts](../lib/surplus-engine.ts) | **Escrita.** Carrega as séries, gera e grava as previsões de hoje e de amanhã, manda os alertas e faz o upsert do log de produção. |
| [lib/surplus-dashboard.ts](../lib/surplus-dashboard.ts) | **Leitura.** Monta o modelo de leitura dos dashboards, do chat e do banner. Recalcula o backtest de 28 dias. |
| [app/forecast-actions.ts](../app/forecast-actions.ts) | Duas server actions, só para SUPERVISOR: ligar e desligar a previsão (opt-in) e registrar ou corrigir um log. |
| [app/forecast/page.tsx](../app/forecast/page.tsx) | Página do staff, com o interruptor, o dashboard do próprio hall, o formulário e o aviso de logs faltando. |
| [app/admin/page.tsx](../app/admin/page.tsx) | Dashboard do ADMIN: todos os halls ou um, pelo filtro. É só leitura. |
| [lib/access-scope.ts](../lib/access-scope.ts) | `forecastHallScope` define o escopo: ADMIN vê todos os halls ou o do filtro, SUPERVISOR vê só o próprio, estudante e visitante não veem nenhum. |
| [lib/chat-tools.ts](../lib/chat-tools.ts) | Ferramenta `get_surplus_forecast` do assistente. Estudantes não recebem a ferramenta. |
| [app/api/scheduler/tick/route.ts](../app/api/scheduler/tick/route.ts) | Chama o engine **por último** e dentro de `try/catch`, para que uma falha dele não afete liquidação, preços nem lembretes. |

### 1.3 O dia do campus (a parte mais sutil)

O dia é guardado como uma **chave de dia**: a data do calendário de Pequim às 00:00 **UTC**. Por exemplo, 9 de dezembro vira `2026-12-09T00:00:00Z`.

- `campusDay(instante)` converte um instante na chave do dia de Pequim. Às 17:30 UTC do dia 8, por exemplo, em Pequim já é dia 9.
- `campusDayStart(chave)` devolve o instante em que esse dia começa. Para Pequim, é às 16:00 UTC do dia anterior. Os eventos e as listings, que são instantes de verdade, usam essa função.
- **Por que funciona:** um `<input type="date">` manda `"2026-12-09"`, e isso vira exatamente a chave guardada. O fuso do servidor não interfere. Testei com o servidor em 5 fusos diferentes e o resultado foi o mesmo.

### 1.4 O método, com um exemplo numérico

Uma **série** é a combinação de hall, serviço (almoço ou jantar) e categoria de comida. Para prever a sobra da série em um dia alvo:

1. Pega os registros do **mesmo dia da semana** de 1, 2, 3 e 4 semanas antes. Se houver menos de 2, não há previsão.
2. A **previsão** é a **mediana** dessas sobras, arredondada. Até 2026-12-10 era a média (modelo v1); a mediana (modelo `surplus-baseline-v2`) não se deixa levar por um log digitado errado quando há 3 ou mais semanas. O preparado esperado, usado no risco, também é uma mediana.
3. A **faixa** vai da menor à maior sobra.
4. A **redução sugerida** é a menor sobra. Se o hall tivesse preparado essa quantidade a menos, não teria faltado comida em nenhuma dessas semanas, porque sobra ≤ preparado − vendido. Verifiquei essa propriedade em 5 mil casos aleatórios.
5. O **kg por refeição** vem dos logs pesados. Quando não há pesagem, usa o padrão de 0,45 kg.
6. O **risco** é calculado assim:
   - **HIGH:** sobra prevista ≥ 20% do preparado médio **e** ≥ 10 refeições;
   - **MEDIUM:** ≥ 10%;
   - **LOW:** abaixo disso.

**Exemplo.** Dia alvo: terça, 08/12, jantar, carne cozida. Nas terças anteriores, o hall preparou 100 refeições e sobrou:

| Terça | 01/12 | 24/11 | 17/11 | 10/11 |
|---|---|---|---|---|
| Sobra | 20 | 26 | 14 | 24 |

- **Previsão:** ordenando, 14, 20, 24, 26; a mediana é (20+24)/2 = 22 → **~22 refeições** (a média daria 21)
- **Faixa:** **14–26**
- **Redução sugerida:** **14**, porque com 14 a menos ainda não teria faltado em nenhuma das 4 terças
- **Risco:** 22/100 = 22%, que é ≥ 20%, e 22 ≥ 10 → **HIGH**
- **Peso:** se esses logs foram pesados a 0,5 kg por refeição, o resultado é ≈ 11 kg

### 1.5 Geração, idempotência e alertas

`generateSurplusForecasts` roda a cada tick do scheduler (60 s) e também na hora em que um hall faz o opt-in.

1. Seleciona os halls com `surplusForecastEnabled = true`.
2. Para cada hall e para cada alvo (hoje e amanhã):
   - calcula as séries que **ainda não têm** previsão gravada;
   - grava todas numa **única transação**, junto com o alerta, que só é enviado se o alvo for **amanhã** e houver alguma série HIGH.
3. A **chave única** `(hall, dia, categoria, serviço, versão do modelo)` impede duplicatas quando dois ticks rodam ao mesmo tempo. O tick que perde recebe P2002 e o erro é ignorado de propósito.
4. Uma previsão gravada **nunca mais muda**: ela é o registro do que foi previsto. Por isso, a previsão de "hoje" é a mesma que ontem foi gravada como "amanhã".
5. Clima e eventos são **apenas contexto**. Ficam ligados à linha e aparecem na tela, mas não alteram o número.

### 1.6 Avaliação (o painel de accuracy)

O dashboard **recalcula** a previsão de cada um dos últimos 28 dias usando só os logs anteriores a cada dia. É um backtest walk-forward. Depois compara com o *seasonal naive* (o mesmo dia da semana na semana anterior) e mostra:

- o MAE em refeições;
- a cobertura da faixa, ou seja, a fração de dias em que a sobra real ficou dentro dela.

Só entram na comparação os dias em que as duas previsões existem.

### 1.7 Quem vê o quê

| Papel | /forecast | /admin | Ações (opt-in e log) | Chat |
|---|---|---|---|---|
| Visitante | → /login | → /login | redirecionado | — |
| Estudante | → /orders | → /orders | sem efeito | sem a ferramenta |
| Staff com hall | 200 (próprio hall) | → /merchant | ✅ só no próprio hall | só o próprio hall, mesmo se pedir outro |
| Staff sem hall | 200 ("not assigned") | → /merchant | sem efeito (retorna em silêncio) | mensagem de "sem hall" |
| Admin | → /admin | 200 (todos ou filtro) | sem efeito | qualquer hall, por nome |

Confirmei tudo isso por HTTP contra um servidor real.

---

## 2. Como testei

Montei um **banco descartável** (`surplus_bugtest`, no mesmo container Postgres) e rodei `migrate`, `check-drift` e `seed` nele. Também subi um `next dev -p 3100` isolado, sem o `cron.js`, para que os ticks automáticos não interferissem.

Os testes novos ficam em [bughunt/](.), fora dos globs do `pnpm test`, e **não estão commitados**. Os arquivos que acessam o banco se recusam a rodar se `DATABASE_URL` não apontar para `surplus_bugtest`.

Cada teste afirma o **comportamento esperado**, então uma falha é um achado.

| Arquivo | Escopo | Resultado |
|---|---|---|
| [pure.test.ts](pure.test.ts) | Funções puras, com fuzz e propriedades | 10 ✔ / 8 ✖ |
| [engine.test.ts](engine.test.ts) | Engine, dashboard e chat com banco | 5 ✔ / 9 ✖ |
| [http.test.ts](http.test.ts) | Páginas, papéis, server actions e login | 4 ✔ / 3 ✖ |
| Suítes do projeto (unit, integration, e2e) | — | 48 + 21 + 12 ✔ |

Uma armadilha que corrigi no caminho: a primeira versão do H4, que verifica as actions chamadas por quem não pode, passava sem testar nada. O primeiro `$ACTION_ID` da página é o **logout** do `DashboardShell`, então o teste deslogava o usuário antes de chamar as actions. Agora ele escolhe cada action pelo campo do formulário e tem um **controle positivo**: o mesmo POST feito pelo staff grava o log.

---

## 3. Bugs encontrados

Severidade: **Alta** é segurança ou perda de dados, **Média** é comportamento errado visível ou violação da SRS, **Baixa** é cosmético ou de impacto pequeno.

### B1 — Open redirect no login com TAB (Alta, segurança, fora do engine)

- **Onde:** [lib/access-scope.ts:23](../lib/access-scope.ts#L23), na função `postLoginPath`.
- **Repro:** teste H6. Fiz login com `next="/\t/example.com"`, que é o que `/login?next=/%09/example.com` coloca no input escondido.
  ```
  "/\t/example.com" -> 303 Location: "/\t/example.com"  → resolve para host=example.com
  "/\n/example.com" -> 500 (TypeError: Invalid character in header content ["Location"])
  ```
- **Causa:** a checagem é só `startsWith("/")`, `!startsWith("//")` e `!startsWith("/\\")`. O parser de URL do WHATWG, que é o mesmo dos navegadores, **remove TAB e quebra de linha** antes de interpretar. Assim, `/\t/example.com` vira `//example.com`, uma URL relativa ao protocolo que aponta para outro site.
  - O caso com `\n` dá **500**, e isso acontece *depois* de a sessão já ter sido criada.
  - A lógica já existia antes deste commit e só foi movida para `postLoginPath`.
  - Não testei num navegador de verdade. Usei o `URL` do Node, que implementa a mesma especificação.
- **Correção sugerida:**
  - Rejeitar qualquer caractere de controle: `/[\u0000-\u001F\u007F]/.test(requested)` → volta para a home.
  - Ou, de forma mais robusta, `new URL(requested, "http://x")` e aceitar só quando `.origin === "http://x"`, redirecionando para `pathname + search + hash`.

### B2 — `/forecast?error=__proto__` dá HTTP 500 (Média)

- **Onde:** [app/forecast/page.tsx:55](../app/forecast/page.tsx#L55).
- **Repro:** teste H1. Todos estes retornam 500 para um staff logado: `__proto__`, `constructor`, `toString`, `hasOwnProperty` e `valueOf`. Log do servidor:
  ```
  ⨯ Error: Only plain objects ... can be passed to Client Components (…__proto__)
  ⨯ Error: Functions are not valid as a child of Client Components (…toString)
  ```
- **Causa:** `params.error in productionEntryErrors` também enxerga as propriedades herdadas de `Object.prototype`. O valor herdado, que é um objeto ou uma função, acaba renderizado como texto. Qualquer link manipulado manda o staff para uma página de erro.
- **Correção:** `Object.hasOwn(productionEntryErrors, params.error)`.

### B3 — Dois alertas "high risk" para o mesmo dia (Média, viola REQ-FUNC-021 AC9)

- **Onde:** [lib/surplus-engine.ts:175](../lib/surplus-engine.ts#L175) e [:199](../lib/surplus-engine.ts#L199).
- **Repro:** teste E2.
  1. O tick 1 grava amanhã para a série A (HIGH) e envia o alerta.
  2. O staff faz um back-log da série B, que tem logs de 6 e 13 dias atrás e, portanto, passa a ter 2 semanas de histórico.
  3. No tick 2, a série B é prevista e gera **outro** alerta:
  ```
  got 2 alerts for 2026-12-10:
   - ... Dinner · Cooked meat: about 40 leftover meals ...
   - ... Dinner · Bakery and deli: about 50 leftover meals ...
  ```
- **Causa:** o alerta é calculado só sobre as séries `pending` daquela execução. Nada registra que o hall já recebeu o alerta daquele dia.
- **Correção:** guardar a deduplicação por `(hall, dia)`. Pode ser uma tabela `SurplusAlert` com chave única, gravada na mesma transação, ou uma `dedupeKey` única em `Notification`. Se já existir, a escolha é entre não alertar ou alertar só sobre as séries novas, com um texto como "update: ...". Também é possível relaxar o AC9 na SRS e documentar que o alerta é "um por lote de séries".

### B4 — Corrida parcial: uma série já gravada faz as outras do lote esperarem (Baixa)

- **Onde:** [lib/surplus-engine.ts:206](../lib/surplus-engine.ts#L206).
- **Repro:** teste E3. Simulei com um proxy o tick que leu `existing` antes de outro tick gravar a série A:
  ```
  DAIRY_BASED for tomorrow was not written (run returned {"created":0,"alerts":0}); it waits for the next tick
  ```
- **Causa:** o `createMany` do lote inteiro falha com P2002 por causa de **uma** linha. A transação é desfeita e o `catch` engole o erro. As séries novas só entram no tick seguinte, 60 s depois, e o alerta delas chega separado, como no B3.
- **Impacto:** o problema se resolve sozinho no tick seguinte. Fica registrado porque reforça o B3.
- **Correção:** `createMany({ skipDuplicates: true })`. Se o alerta tiver que refletir só o que foi realmente inserido, use `INSERT ... ON CONFLICT DO NOTHING RETURNING`.

### B5 — O peso aceita hexadecimal e binário (Média)

- **Onde:** [lib/surplus-forecast.ts:348](../lib/surplus-forecast.ts#L348).
- **Repro:** P1 e P2 (puros) e H5 (pela action real):
  ```
  "0x1A" was accepted as 26 kg     "0b101" was accepted as 5 kg
  H5: server accepted the hex string as 26 kg   (gravado em DailyProduction)
  ```
- **Causa:** `Number("0x1A") === 26`. O `<input type="number">` do navegador não deixa digitar isso, mas a validação do servidor precisa se garantir sozinha.
- **Correção:** validar o formato antes do `Number`, por exemplo com `/^\d+(\.\d+)?$/`.

### B6 — Pesos zero distorcem o kg por refeição (Média, baixa probabilidade)

- **Onde:** [lib/surplus-forecast.ts:190](../lib/surplus-forecast.ts#L190) e [:350](../lib/surplus-forecast.ts#L350).
- **Repro:** P4 e P5:
  ```
  0.04 kg was stored as 0 kg                         (round1 → 0,0 com 1 refeição sobrando)
  kg/meal came out as 0.25: the 0 kg log halves it   (esperado 0,5)
  ```
- **Causa:** `0 kg` com sobra > 0 passa na validação, e a SRS AC3 permite. No cálculo, essa linha conta como "pesada" (`leftoverKg >= 0`) e puxa a média para baixo.
- **Correção:**
  - No filtro, usar `leftoverKg > 0`, tratando 0 kg com sobra > 0 como "não pesado".
  - No parse, arredondar para 2 casas, ou rejeitar um peso positivo que arredonde para 0.

### B7 — Texto do alerta e da nota enganoso quando há buracos no histórico (Baixa)

- **Onde:** [lib/surplus-engine.ts:93-103](../lib/surplus-engine.ts#L93-L103).
- **Repro:** teste E4. O histórico tem só as semanas 1 e 4:
  ```
  alert: "...would not have caused a shortage in any of the last 2 weeks"
  note:  "Average of the previous 2 Thursdays (45, 45 leftover meals)."
  ```
  As duas frases dão a entender que são as 2 últimas semanas, quando na verdade são a 1 e a 4.
- **Correção:** escrever "in 2 of the last 4 weeks" ou listar as datas. Elas já estão em `result.history`.

### B8 — A busca de hall no chat ignora curingas e ambiguidade (Baixa)

- **Onde:** [lib/chat-tools.ts:182](../lib/chat-tools.ts#L182).
- **Repro:** testes E8 e E9.
  ```
  "E8 Twin" matches 2 halls; the tool answered only: E8 Twin North …
  "%" matched a hall: {"diningHalls":[{"diningHall":"Main Dining Hall", ...
  ```
- **Causa:**
  - `findFirst` sem `orderBy` devolve um hall arbitrário. Por exemplo, "dining hall" casa com os dois halls do seed.
  - O Prisma não escapa `%` e `_` no `contains`.
  - Como só o admin pode usar o nome do hall e tudo é leitura, o impacto é baixo.
- **Correção:**
  - Escapar `%`, `_` e `\`.
  - Usar `findMany` e, se houver mais de um resultado, devolver a lista para o modelo pedir esclarecimento.

### B9 — Uma série nova aparece como "7 logs faltando" (Baixa)

- **Onde:** [lib/surplus-dashboard.ts:252-260](../lib/surplus-dashboard.ts#L252-L260) e [app/forecast/page.tsx:61-64](../app/forecast/page.tsx#L61-L64).
- **Repro:** teste E10. Uma categoria registrada pela primeira vez hoje produz `missingLogs = 7`.
- **Causa:** a regra considera "registrou nas últimas 4 semanas" e conta todos os 7 dias anteriores, inclusive os dias antes do primeiro log da série.
- **Correção:** contar só os dias **depois** do primeiro log da série.

### B10 — Miudezas (Nit)

- `"-0"` como peso é gravado como `-0` (P6).
- `backtestSeries` conta duas vezes um dia repetido na lista (P15). Nenhum chamador passa dia repetido hoje.
- `inputs.history` guarda a sobra bruta mesmo quando ela é negativa (P14). Isso só acontece com dados legados ou do seed, porque o formulário não deixa.
- Um staff sem hall que dá POST numa action recebe 200 sem nenhuma mensagem. A tela dele, de qualquer forma, já não mostra o formulário.

---

## 4. Comportamentos para você decidir (não são bugs certos)

| # | O que acontece | Teste | Minha sugestão |
|---|---|---|---|
| C1 | **Série "velha":** um prato que não sai há 3 semanas, com logs só nas semanas 3 e 4, ainda recebe previsão **e alerta HIGH**. | P13, E5 | Exigir que a semana 1 ou a 2 esteja presente, ou que o log mais recente tenha no máximo 14 dias. |
| C2 | **Previsões imutáveis:** um erro de digitação (900 em vez de 90) num log de 6 dias atrás gera previsão de 157 e um alerta. Corrigir o log **não muda nada** até o dia passar. | E6 | Manter o registro do que foi previsto, mas permitir uma "revisão" de hoje e amanhã quando os inputs mudarem (nova linha, ou marcar a antiga como substituída). No mínimo, avisar na tela que os logs mudaram depois da previsão. |
| C3 | **A accuracy usa os logs atuais, não as previsões gravadas:** depois de uma correção, o backtest diz 30 enquanto a previsão realmente mostrada foi 20. | E13 | Para o AC4 isso se justifica, porque avalia o *método*. Mas vale dizer isso na SRS e talvez acrescentar uma métrica "previsão gravada vs. real". |
| C4 | **Dias fechados contam como "faltando":** um hall que não abre no fim de semana sempre terá logs "faltando". | inspeção | Ignorar os dias da semana sem nenhum log nas últimas 4 semanas. |
| C5 | **O alerta de amanhã sai por volta de 00:00 de Pequim**, no primeiro tick do dia. | inspeção | Talvez agendar para o início do expediente. |
| C6 | **A redução é a sobra mínima mesmo quando o preparo varia muito entre as semanas.** A promessa de "não teria faltado" continua verdadeira, porque provei a propriedade, mas o número é absoluto e não percentual. | P11 | Está correto. Só vale saber disso. |

---

## 5. O que foi testado e **passou**

- **Matemática:**
  - 20 mil históricos aleatórios. A média ficou sempre dentro da faixa, a faixa bate com o mínimo e o máximo, nunca se usa o dia alvo nem dias posteriores, kg e participação são finitos e a participação fica entre 0 e 1.
  - A propriedade "a redução nunca causaria falta" foi verificada em 5 mil casos.
  - Os limites do risco são exatos: 20% com 10 refeições dá HIGH, e 20% com 9 dá MEDIUM.
- **Datas e fusos:**
  - Ida e volta de `campusDay` e `campusDayStart` em todos os dias de 2026 a 2028.
  - O parâmetro genérico de fuso funciona também com horário de verão (Nova York, Londres, São Paulo, Sydney, Chatham, Kolkata).
  - As suítes dão o mesmo resultado com `TZ` = UTC, Los Angeles, Kiritimati, Pago Pago e Shanghai.
  - A virada do dia entre 15:59:59Z e 16:00:00Z está correta.
- **Validação do formulário:** os limites da janela de 14 dias, 29/02 em ano bissexto e não bissexto, zeros à esquerda, sinais, notação científica, dígitos de largura total e números gigantes.
- **Banco:**
  - 5 saves simultâneos idênticos (duplo clique) geram 1 linha e nenhum erro.
  - Um hall com opt-out não gera nada, e ao religar a previsão é gerada na hora.
  - Um hall vazio ou só com sobras zero não produz NaN nem Infinity no modelo de leitura.
  - Linhas legadas com horário no `producedOn` continuam sendo encontradas.
- **HTTP:**
  - 35 combinações de papel × página, sem nenhum 5xx e com os redirecionamentos da SRS (REQ-FUNC-028 AC1 e AC2).
  - As actions de forecast não têm efeito para admin, estudante, visitante e staff sem hall, com controle positivo.
  - O HTML renderizado não tem `NaN`, `Infinity` nem `undefined`.
- **Infraestrutura:** `db:migrate` num banco limpo, `db:check-drift` sem diferenças e `db:seed`: 446 logs sintéticos, 16 previsões e 2 alertas.

### Limitações desta sessão

- O open redirect (B1) foi confirmado pelo cabeçalho `Location` e pelo parser de URL do Node. Não testei num navegador real.
- Não fiz teste de carga, por exemplo com muitos halls e muitas séries no `/admin`.
- O gráfico (`SurplusChart.tsx`, interações de teclado e ponteiro) não foi exercitado num navegador.
- Não verifiquei a migração num banco antigo **sem** reseed. Pela leitura do código, o risco é baixo: o seed antigo gravava `producedOn` com horário, e o E14 mostra que essas linhas continuam sendo encontradas.

---

## 6. Como rodar de novo

```bash
# 1. banco descartável (nunca rode contra o mydb)
docker exec local_postgres psql -U myuser -d mydb -c "CREATE DATABASE surplus_bugtest;"
export DATABASE_URL="postgresql://myuser:<senha do .env>@localhost:5433/surplus_bugtest"
pnpm run db:migrate && pnpm run db:seed

# 2. testes puros e de banco
npx tsx --test bughunt/pure.test.ts
npx tsx --test --test-concurrency=1 bughunt/engine.test.ts

# 3. testes HTTP (outro terminal: servidor SEM cron.js, no mesmo DATABASE_URL)
npx next dev -p 3100
npx tsx --test --test-concurrency=1 bughunt/http.test.ts

# 4. limpar
docker exec local_postgres psql -U myuser -d mydb -c "DROP DATABASE surplus_bugtest WITH (FORCE);"
```

> Atenção: o `next dev` desta versão cria `AGENTS.md` e `CLAUDE.md` na raiz do repo (`agentRules`). O time já tinha apagado esses arquivos no commit `c85ead1`. Apague de novo depois de rodar, ou defina `agentRules: false` no `next.config.ts`.
