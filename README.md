# Catálogo MARBE — Marbe Solutions

Site da Marbe Solutions (soluções em aço inox, Montes Claros – MG) com área
administrativa protegida por senha: quem tem a senha adiciona produtos com
foto escolhendo a família, e apaga produtos e fotos — tudo salvo no
servidor, valendo para todos os visitantes.

## Como o site é montado

| Parte | Onde fica |
| --- | --- |
| Páginas do site (visual e conteúdo) | `client/src/` |
| Site já compilado, pronto para servir | `client/dist/` |
| Regras do servidor usadas dentro do painel Muse | `server/src/` |
| **Servidor para hospedagem externa** | **`deploy/server.ts`** |
| Banco de produtos e fotos enviadas | pasta definida por `DATA_DIR` (SQLite + arquivos) |

## Rodar no seu computador

Precisa do [Bun](https://bun.sh) instalado.

```bash
cp .env.example .env   # edite o .env e coloque a senha do admin
bun run start
```

Abre em `http://localhost:3000`. A área administrativa fica no fim da
página inicial, no acesso “Área administrativa”.

## Publicar no ar (Render, Railway…)

O passo a passo completo — criar o repositório no GitHub, conectar a
hospedagem, configurar a senha como segredo e o disco persistente — está
em **[DEPLOY.md](DEPLOY.md)**.

Resumo: este site precisa de uma hospedagem **com servidor** (o GitHub
Pages sozinho não serve, porque ele não roda servidor nem guarda os
produtos). O fluxo é: código neste repositório → hospedagem lê o
repositório → ela roda `bun run deploy/server.ts` → o site fica no ar com
a área administrativa funcionando.
