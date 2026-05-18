# Calenday Backend

API REST para gerenciamento de usuários, tarefas, eventos e notificações.

Responsável pela autenticação, regras de negócio, persistência de dados e envio de notificações.

## Stack

- Runtime: Node.js
- Linguagem: TypeScript
- Framework: Express
- ORM: Prisma
- Banco: MySQL
- Autenticação: JWT + Google OAuth
- Validação: Zod
- Upload: Multer

## Requisitos

- Node.js >= 18
- MySQL >= 8
- npm

## Instalação

```bash
git clone <repo-url>
cd backend
cp .env.example .env
npm install
npx prisma migrate dev
npm run dev
```

## Variáveis de ambiente

| Variável           | Descrição     |
| ------------------ | ------------- |
| `PORT`             | Porta da API  |
| `DATABASE_URL`     | Conexão MySQL |
| `JWT_SECRET`       | Chave JWT     |
| `FRONTEND_URL`     | URL frontend  |
| `GOOGLE_CLIENT_ID` | OAuth Google  |

## Comandos

| Comando         | Descrição       |
| --------------- | --------------- |
| `npm run dev`   | Desenvolvimento |
| `npm run build` | Build           |
| `npm run start` | Produção        |
| `npm run lint`  | ESLint          |

## Estrutura

```
src/
├── app.ts
├── index.ts
├── controllers/
├── routes/
├── services/
├── middleware/
├── utils/
└── prisma/
```

## Recursos da API

- Autenticação JWT
- Login Google
- Cadastro de usuários
- Perfil
- Tarefas
- Eventos
- Notificações
- Filtros
- Atualização de perfil
- Exclusão de conta

## Endpoints

| Method | Rota             |
| ------ | ---------------- |
| POST   | `/login`         |
| POST   | `/google-login`  |
| POST   | `/user/register` |
| GET    | `/user`          |
| PUT    | `/user`          |
| DELETE | `/user`          |
| GET    | `/tasks`         |
| POST   | `/tasks`         |
| PUT    | `/tasks/:id`     |
| DELETE | `/tasks/:id`     |
| GET    | `/events`        |
| POST   | `/events`        |
| PUT    | `/events/:id`    |
| DELETE | `/events/:id`    |

## Autenticação

JWT via header:

```
Authorization: Bearer <token>
```

Token validado em middleware antes do acesso às rotas protegidas.

## Banco de Dados

Modelos principais:

- users
- tasks
- events
- notifications
- tags

Relacionamentos controlados via Prisma com integridade referencial.

## Licença

`MIT License`
