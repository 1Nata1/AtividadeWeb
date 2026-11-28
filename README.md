# UniGestão — API Client de Universidades

Aplicação CRUD para listar, cadastrar, editar e excluir universidades usando
Next.js, React, Tailwind CSS, shadcn/ui e a API REST do MockAPI.

## Recurso MockAPI

Crie um projeto no [MockAPI](https://mockapi.io/), adicione o recurso
`universidades` e configure os campos:

| Campo | Tipo |
| --- | --- |
| `id` | ID automático do MockAPI |
| `nome` | String |
| `endereço` | String |

O endpoint configurado é
`https://6b0b2c57ad1cde812114a2f4.mockapi.io/Universidade`. O campo `id` é
gerado pelo MockAPI; o cliente envia `nome` e `endereço` ao criar ou atualizar
registros. A leitura também aceita `Endereo`, nome que aparece nos registros
seed atuais do recurso, normalizando-o para `endereço` na interface.

## Desenvolvimento local

```bash
npm install
cp .env.example .env.local
```

Edite `.env.local` e substitua `<project-id>` pela URL real do recurso. Depois:

```bash
npm run dev
```

## Produção na Vercel

Importe o repositório `1Nata1/AtividadeWeb` na Vercel e adicione
`NEXT_PUBLIC_MOCKAPI_URL` às variáveis de ambiente do projeto (Preview e
Production), com a URL completa do recurso. Faça um novo deploy após salvar a
variável. Essa URL é pública e não deve conter credenciais.

## Scripts

- `npm run dev` — servidor local de desenvolvimento.
- `npm run lint` — análise estática com ESLint.
- `npm run build` — build otimizado de produção.
