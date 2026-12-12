# Nakao.dev — Blog pessoal

Blog pessoal full stack onde publico estudos, projetos e o que venho aprendendo sobre backend, dados e testes.

**No ar:** [nakaodev.com.br](https://www.nakaodev.com.br)

## Visão geral

O projeto é dividido em dois serviços:

- **`blog-frontend`**: Next.js 16 (App Router), hospedado na Vercel. Renderiza as páginas públicas e o painel de administração.
- **`blog-backend`**: API REST em Spring Boot 4 (Java 17), hospedada na Railway, com MongoDB como banco de dados.

O navegador nunca fala diretamente com a API. Todas as chamadas passam pelo servidor do Next.js (Server Components e Server Actions), então:

- não é preciso configurar CORS;
- o JWT do admin fica guardado em um cookie `httpOnly`, fora do alcance do JavaScript do navegador.

## Funcionalidades

**Área pública**

- Home com posts em destaque (carrossel) e artigos recentes em lista ou grade, com filtro por categoria
- Página de post com Markdown, destaque de sintaxe (Shiki), sumário automático e navegação entre o post anterior e o próximo
- Página Sobre com foto, bio em Markdown, stacks e links
- Tema claro e escuro
- Newsletter com confirmação por e-mail (double opt-in) e cancelamento

**Painel admin (`/admin`)**

- Login com JWT
- CRUD de posts com editor Markdown e pré-visualização, rascunho/publicado, posts em destaque e verificação de slug
- Gerenciamento de categorias e tags
- Upload de imagens (até 5 MB)
- Edição da página Sobre (perfil, foto, links e stacks)

## Stack

| Camada | Tecnologias |
|---|---|
| Frontend | Next.js 16, React 19, TypeScript, Tailwind CSS 4, react-markdown, Shiki, react-icons |
| Backend | Java 17, Spring Boot 4, Spring Security, Spring Data MongoDB, Bean Validation, JJWT |
| Banco de dados | MongoDB |
| Armazenamento | Disco local ou S3 / Cloudflare R2 (AWS SDK) |
| E-mail | Resend |
| Deploy | Vercel (frontend), Railway (backend), domínio no Registro.br |

## Arquitetura

### Diagrama

<img width="2880" height="1520" alt="arquitetura" src="https://github.com/user-attachments/assets/d3126458-232d-4251-8375-71d2c6615fe9" />


O visitante e o admin acessam o site pelo navegador, via HTTPS, e falam apenas com o Next.js na Vercel. O servidor do Next chama a API Spring Boot na Railway por REST/JSON, enviando o JWT como `Bearer` nas rotas de admin. A API grava os dados no MongoDB, salva as imagens no disco local ou no S3/R2 e envia os e-mails da newsletter pelo Resend. As imagens enviadas são servidas pelo próprio domínio do site, por meio de um rewrite de `/uploads/*` para o backend.

### Frontend (`blog-frontend`)

```
src/
├── app/             # Rotas (App Router): home, posts, about, login, admin, newsletter
│   ├── admin/       # Painel: posts, categorias, sobre
│   └── actions/     # Server Actions públicas (posts, newsletter)
├── components/      # UI por área: home, post, about, admin, markdown
├── lib/
│   ├── api.ts       # Cliente da API (server-only)
│   ├── session.ts   # Sessão em cookie httpOnly
│   └── ...          # tipos, slug, formatação, markdown, highlighter
└── proxy.ts         # Redireciona /admin para /login sem sessão válida
```

- **`lib/api.ts`** só roda no servidor e envia o JWT como `Bearer` para as rotas de admin.
- **`proxy.ts`** faz uma checagem otimista da sessão. A validação real do token acontece no backend.
- **`/uploads/*`** é reescrito para o backend, então as imagens são servidas pelo mesmo domínio do site.
- Cabeçalhos de segurança: `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy` e `Permissions-Policy`.

### Backend (`blog-backend`)

Arquitetura em camadas:

```
controller/   →  endpoints REST (/api)
services/     →  regras de negócio
repository/   →  acesso ao MongoDB (Spring Data)
entities/     →  documentos do MongoDB
dto/          →  contratos de entrada e saída da API
security/     →  JWT, filtro de autenticação, limite de requisições
storage/      →  StorageService (local ou S3/R2)
email/        →  envio de e-mails pelo Resend
exceptions/   →  GlobalExceptionHandler e erros da API
config/       →  seeders (admin e categorias), async, web
```

**Segurança**

- Senhas com BCrypt e autenticação stateless com JWT
- `/api/admin/**` acessível apenas para o papel `ADMIN`
- Proteção contra força bruta no login: limites por e-mail + IP, por IP e por e-mail, em janela de 15 minutos
- O Next repassa o IP real do visitante no cabeçalho `X-Client-IP`, validado por um segredo compartilhado (`INTERNAL_API_SECRET`)
- Respostas de erro sem stack trace nem mensagens internas

### Principais endpoints

| Método | Rota | Acesso |
|---|---|---|
| `POST` | `/api/auth/login` | Público |
| `GET` | `/api/posts`, `/api/posts/{slug}`, `/api/posts/{slug}/adjacent` | Público |
| `GET` | `/api/categories`, `/api/tags`, `/api/authors`, `/api/profile` | Público |
| `POST` | `/api/newsletter/subscribe` · `/confirm` · `/unsubscribe` | Público |
| `*` | `/api/admin/posts`, `/api/admin/categories`, `/api/admin/tags` | Admin |
| `PUT` | `/api/admin/profile` | Admin |
| `POST` | `/api/admin/uploads` | Admin |

## Como rodar localmente

### Pré-requisitos

- Java 17+
- Node.js 20+
- MongoDB local ou em um cluster (ex.: MongoDB Atlas)

### Backend

Crie um arquivo `.env` em `blog-backend/` (ele é ignorado pelo git):

```properties
MONGODB_URI=mongodb://localhost:27017/blog
JWT_SECRET=uma-chave-longa-e-aleatoria
ADMIN_EMAIL=voce@exemplo.com
ADMIN_PASSWORD=sua-senha
SITE_URL=http://localhost:3000

# Opcionais
STORAGE_TYPE=local            # ou s3
API_RESEND=                   # sem ela, os e-mails aparecem só no log
INTERNAL_API_SECRET=          # mínimo 32 caracteres, igual ao do frontend
```

```bash
cd blog-backend
./mvnw spring-boot:run
```

A API sobe em `http://localhost:8080/api`. Na primeira execução, os seeders criam o usuário admin e as categorias iniciais.

### Frontend

Crie um arquivo `.env.local` em `blog-frontend/`:

```properties
API_URL=http://localhost:8080/api
INTERNAL_API_SECRET=          # mesmo valor do backend
```

```bash
cd blog-frontend
npm install
npm run dev
```

O site abre em `http://localhost:3000` e o painel fica em `/admin`.

## Variáveis de ambiente

### Backend

| Variável | Descrição |
|---|---|
| `MONGODB_URI` | String de conexão do MongoDB |
| `JWT_SECRET` | Chave de assinatura do JWT |
| `JWT_EXPIRATION_HOURS` | Validade do token (padrão: 8) |
| `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Usuário admin criado pelo seeder |
| `STORAGE_TYPE` | `local` (padrão) ou `s3` |
| `STORAGE_LOCAL_DIR` | Pasta dos uploads locais (padrão: `uploads`) |
| `S3_ENDPOINT`, `S3_BUCKET`, `S3_REGION`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`, `S3_PUBLIC_URL` | Configuração do S3 / R2 |
| `API_RESEND` | Chave da API do Resend |
| `NEWSLETTER_FROM` | Remetente dos e-mails |
| `SITE_URL`, `SITE_NAME` | URL e nome do site, usados nos e-mails |
| `INTERNAL_API_SECRET` | Segredo compartilhado com o frontend |

### Frontend

| Variável | Descrição |
|---|---|
| `API_URL` | URL da API (ex.: `https://sua-api.up.railway.app/api`) |
| `INTERNAL_API_SECRET` | Mesmo valor configurado no backend |

## Deploy

- **Frontend:** Vercel, com root directory `blog-frontend` e domínio `nakaodev.com.br`
- **Backend:** Railway, com root directory `blog-backend` e as variáveis de ambiente acima

## Autor

**William Kenzo Nakao**, estudante de Engenharia de Software na PUC-Campinas e desenvolvedor backend.

- GitHub: [@WilliamPuc01](https://github.com/WilliamPuc01)
- Blog: [nakaodev.com.br](https://www.nakaodev.com.br)
