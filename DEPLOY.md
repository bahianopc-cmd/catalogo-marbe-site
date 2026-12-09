# Como publicar o Catálogo MARBE no ar (com a área administrativa funcionando)

Este site tem duas partes: as páginas que o visitante vê e um **servidor**
que confere a senha do admin e guarda os produtos adicionados. Por isso
ele **não pode** ficar só no GitHub Pages (que só entrega arquivos
parados, sem servidor). O caminho que funciona é:

```
GitHub (guarda o código)  →  Render ou Railway (roda o servidor)  →  site no ar
```

Siga os passos na ordem. Você só precisa fazer isso uma vez; depois,
qualquer atualização do código no GitHub republica o site sozinha.

---

## Passo 1 — Colocar o código no GitHub

1. Entre em https://github.com/new e crie um repositório, por exemplo
   `catalogo-marbe-admin`. Pode ser privado.
2. No seu computador, dentro da pasta deste projeto:

   ```bash
   git init
   git add .
   git commit -m "Catálogo MARBE com área administrativa"
   git branch -M main
   git remote add origin https://github.com/SEU-USUARIO/catalogo-marbe-admin.git
   git push -u origin main
   ```

   > O arquivo `.gitignore` deste projeto já impede que a senha, o banco
   > de dados local e os arquivos internos subam para o GitHub. Confira
   > com `git status` antes do primeiro push: **não** pode aparecer
   > nenhum arquivo `.env` na lista.

## Passo 2 — Criar o serviço na hospedagem

### Opção A — Render (recomendada)

1. Entre em https://dashboard.render.com, conecte sua conta do GitHub.
2. **New + → Blueprint** e escolha o repositório do passo 1. O Render lê o
   arquivo `render.yaml` deste projeto e já monta tudo: serviço web com
   Docker, verificação de saúde em `/healthz` e um **disco persistente**
   de 1 GB montado em `/var/data` (é nele que ficam o banco e as fotos —
   sem ele, os produtos somem a cada republicação).
3. Na tela de criação, o Render pede o valor de **ADMIN_PASSWORD**:
   digite a senha da área administrativa. Ela fica guardada como segredo
   no Render e **não** vai para o GitHub.
4. Clique em **Apply** e espere o deploy ficar “Live”. O endereço será
   algo como `https://catalogo-marbe.onrender.com`.

   Sem Blueprint (manual): **New + → Web Service** → repositório →
   Runtime **Docker** → em *Advanced*, adicione um **Disk** (mount path
   `/var/data`, 1 GB) e as variáveis de ambiente da tabela abaixo.

### Opção B — Railway

1. Entre em https://railway.com, conecte o GitHub e crie um projeto a
   partir do repositório do passo 1. O Railway lê o `railway.json` e o
   `Dockerfile` deste projeto.
2. No serviço criado, abra **Variables** e adicione as variáveis da
   tabela abaixo.
3. Abra **Settings → Volumes** e monte um volume em `/var/data` (sem
   volume, os produtos e fotos se perdem a cada deploy).
4. Em **Settings → Networking**, gere o domínio público do serviço.

### E a Vercel?

A Vercel roda funções curtas e **não mantém um servidor ligado nem um
disco persistente** do jeito que esta área administrativa precisa (senha
conferida num processo contínuo + banco SQLite + fotos salvas em disco).
Nela, os produtos adicionados se perderiam. Por isso, para este site,
use Render ou Railway — os dois têm plano gratuito para começar.

## Passo 3 — Variáveis de ambiente (os “segredos” do servidor)

| Variável | Obrigatória | O que é |
| --- | --- | --- |
| `ADMIN_PASSWORD` | **Sim** | A senha da área administrativa. Fica **só** no painel da hospedagem, como segredo. Nunca escreva a senha em arquivo do repositório. |
| `DATA_DIR` | Sim, na hospedagem | Pasta do banco e das fotos. No Render/Railway com disco/volume: `/var/data`. No seu computador: `./data`. |
| `PORT` | Não | Porta do servidor. Render e Railway definem sozinhos; localmente o padrão é `3000`. |
| `STATIC_DIR` | Não | Pasta do site compilado. Padrão `./client/dist` — não precisa mexer. |

Para rodar no seu computador, copie `.env.example` para `.env` e preencha
lá. O `.env` está no `.gitignore`: ele nunca sobe para o GitHub.

### Como a senha funciona

- O navegador **nunca** recebe a senha nem o código que a confere.
- Ao entrar na área administrativa, o servidor compara a senha digitada
  com a de `ADMIN_PASSWORD` (comparando os resumos SHA-256, com
  comparação em tempo constante) e devolve um passe de sessão assinado,
  válido por 12 horas.
- Toda ação de admin (adicionar/apagar) confere esse passe no servidor.
- Para **trocar a senha**: mude o valor de `ADMIN_PASSWORD` no painel da
  hospedagem e reinicie o serviço. Pronto — a senha antiga para de
  funcionar na hora.

## Passo 4 — Conferir se deu certo

1. Abra o endereço do serviço: o site tem que aparecer igual ao do painel.
2. Vá até o fim da página inicial e entre em **Área administrativa** com a
   senha configurada.
3. Adicione um produto de teste com foto, confira em **Nossos Produtos**
   e depois apague o teste.
4. (Opcional) Reinicie/republique o serviço e confira que um produto
   deixado de propósito continua lá — isso prova que o disco persistente
   está certo.

## Atualizações futuras

- Mudou o código no GitHub → Render/Railway republicam sozinhos.
- Produtos e fotos adicionados pela área administrativa **não** estão no
  GitHub: eles vivem no disco persistente da hospedagem (`DATA_DIR`).
  Faça backup dessa pasta de tempos em tempos (no Render: aba *Disks* /
  Shell; no Railway: o volume do serviço).
- O site compilado que a hospedagem serve é a pasta `client/dist`, que
  acompanha o código-fonte neste repositório. Se o conteúdo do site mudar
  no painel Muse, exporte a versão nova e substitua as pastas `client/`,
  `server/` e `deploy/` no repositório, com um novo commit e push.

## Resumo dos arquivos de publicação

| Arquivo | Para quê |
| --- | --- |
| `deploy/server.ts` | O servidor que roda na hospedagem (site + ações + senha + banco). Sem dependências externas: só Bun. |
| `Dockerfile` | Como montar o servidor (usado por Render e Railway). |
| `render.yaml` | Receita pronta do Render (serviço + disco + segredo). |
| `railway.json` | Receita pronta do Railway. |
| `.env.example` | Modelo das variáveis de ambiente (sem senha de verdade). |
| `package.json` → `bun run start` | Comando que liga o servidor. |
