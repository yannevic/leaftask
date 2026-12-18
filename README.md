<div align="center">

# LeafTask

**Suas tarefas, do jeitinho mais simples.**

Um app de tasks leve e fofo para fazer sozinho ou em dupla: abrir, escrever e pronto.

<br />

[![Abrir o app](https://img.shields.io/badge/Abrir_o_app-4a7a4a?style=for-the-badge)](https://leaftask-e9b40.web.app)
![PWA](https://img.shields.io/badge/PWA-instal%C3%A1vel-b85673?style=for-the-badge)
![Custo](https://img.shields.io/badge/custo-R%24_0-c4956a?style=for-the-badge)

![React](https://img.shields.io/badge/React-4a7a4a?style=flat-square&logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-4a7a4a?style=flat-square&logo=typescript&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind_CSS-v4-4a7a4a?style=flat-square&logo=tailwindcss&logoColor=white)
![Firebase](https://img.shields.io/badge/Firebase-b85673?style=flat-square&logo=firebase&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-c4956a?style=flat-square&logo=vite&logoColor=white)

</div>

<br />

## Sobre

O LeafTask é um app de tarefas pensado para ser simples de verdade. Nada de painéis cheios de botões: você abre, escreve o que precisa fazer e pronto.

As tasks podem ter data e hora, ou ficar sem data, esperando o "algum dia". Dá para convidar amigos para uma task, ver no calendário os dias com tarefas e receber avisos no celular na hora certa.

Tudo roda de graça e sem APK: o app é um PWA, instalado direto pelo navegador no celular.

<br />

## Recursos

**Tasks**
- Tasks do dia, próximas, "Algum dia" e concluídas
- Data e hora opcionais, com atalhos Hoje e Amanhã
- Mudar a data depois, "Fazer hoje" e "Sem data" com um toque
- Apagar com confirmação

**Calendário**
- Visão mensal com pontinhos nos dias que têm task: pendente, concluída e tasks públicas de amigos, cada uma com sua cor
- Ao tocar num dia, aparece a lista daquele dia

**Amigos e compartilhamento**
- Nick único (@), escolhido uma vez e para sempre
- Pedido de amizade que a outra pessoa aceita ou recusa
- Marcar um amigo numa task, com convite de Aceitar ou Recusar
- Se o convite for recusado, quem criou escolhe entre tentar de novo, cancelar ou manter só para si

**Privada ou pública**
- Toda task nasce privada
- Um interruptor deixa a task pública: os amigos a veem no calendário, em outra cor e somente para leitura

**Avisos no celular**
- Um aviso por task, com o título
- Com horário: 1 hora antes e na hora. Só com data: às 7h do dia
- Tasks compartilhadas avisam todos os participantes
- Avisos de pedido de amizade, convites, respostas e mudança de data de task compartilhada
- Mudou a data? Os avisos são rearmados sozinhos

<br />

## Como os avisos funcionam

Notificação sem servidor próprio e sem pagar nada:

```text
Cloudflare Worker (a cada 5 min)
        |
        v
GitHub Actions  --->  programa de avisos (Node)
                              |
                              v
                   Firestore (tasks, convites)
                              |
                              v
                 Firebase Cloud Messaging  --->  celular
```

O Worker apenas dispara o workflow. O programa de avisos lê o Firestore com uma chave de serviço guardada nos segredos do GitHub, decide quem precisa ser avisado e envia pelo Firebase Cloud Messaging. Ele fica no repositório [leaftask-notifier](https://github.com/yannevic/leaftask-notifier) e não escreve títulos nem nicks nos logs.

<br />

## Tecnologias

| Parte | O que foi usado |
| --- | --- |
| Interface | React, TypeScript, Vite |
| Estilo | Tailwind CSS v4, efeito vidro, fonte Baloo 2 |
| Ícones | Lucide |
| Login e dados | Firebase Auth (Google) e Firestore |
| Avisos | Firebase Cloud Messaging, GitHub Actions, Cloudflare Workers |
| App instalável | vite-plugin-pwa |
| Hospedagem | Firebase Hosting |

<br />

## Estrutura

```text
src/
  App.tsx             login, nick, abas e botão de nova task
  tasks.ts            criar, concluir, mudar data, público e privado
  TaskList.tsx        Hoje, Próximas, Algum dia, Concluídas
  TaskItem.tsx        cartão da task e suas ações
  AddTaskSheet.tsx    folha de nova task
  Calendar.tsx        calendário mensal com pontinhos
  friends.ts          pedidos de amizade e lista de amigos
  FriendsPanel.tsx    tela de amigos
  invites.ts          convites por task
  InvitesPanel.tsx    avisos dentro do app
  notifications.ts    permissão e registro do aparelho
  nick.ts             nick único, com transação
  Switch.tsx          interruptor privado e público
public/
  firebase-messaging-sw.js   service worker dos avisos
```

<br />

## Segurança

- Login só com conta Google
- Regras do Firestore escritas à mão: cada pessoa só lê as tasks de que é membro, e as tasks públicas só são visíveis para amigos do dono
- Só o dono da task muda entre privada e pública
- Nicks são únicos e imutáveis, garantidos por transação
- Chaves secretas ficam fora do código: a chave de serviço nos segredos do GitHub e o `.env` fora do repositório. Os valores do `firebaseConfig` são públicos por natureza; quem protege os dados são as regras e o login

<br />

## Rodando no seu computador

Você precisa do Node 22 e de um projeto Firebase próprio, com Auth (Google), Firestore e Cloud Messaging ativados.

```bash
git clone https://github.com/yannevic/leaftask.git
cd leaftask
npm install
```

Crie um arquivo `.env` na raiz com a chave web push do seu projeto:

```text
VITE_FIREBASE_VAPID_KEY=sua-chave-aqui
```

Coloque a configuração do seu projeto Firebase em `src/firebase.ts` e em `public/firebase-messaging-sw.js`. Depois:

```bash
npm run dev
```

Para publicar:

```bash
npm run build
firebase deploy --only hosting
```

<br />

## Próximos passos

- [ ] Tasks que repetem (todo dia, toda semana, todo mês)
- [ ] Lembrete semanal das tasks de "Algum dia"
- [ ] Exportar minhas tasks em arquivo
- [ ] Ícone próprio do LeafTask nos avisos
- [ ] Adiar um aviso direto pela notificação

<br />

<div align="center">

Feito com carinho.

</div>
