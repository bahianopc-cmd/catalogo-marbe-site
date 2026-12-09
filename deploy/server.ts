// Servidor autônomo do Catálogo MARBE — usado SOMENTE na hospedagem
// externa (Render, Railway ou qualquer VPS com Docker/Bun).
//
// Dentro do painel Muse, quem serve o site é a plataforma (server/src/
// actions.ts + privileged.ts); este arquivo não muda nada lá. Ele existe
// para o site rodar sozinho no ar, com a área administrativa funcionando:
//
//   bun run deploy/server.ts
//
// O que ele faz:
// - serve o site já compilado em client/dist (arquivos estáticos);
// - responde às chamadas do site em POST /actions com as mesmas ações do
//   painel (getCatalog, adminLogin, addProduct, deleteProduct,
//   hideBuiltinPhoto, restoreBuiltinPhoto), no mesmo formato;
// - guarda os produtos num banco SQLite e as fotos em arquivos, dentro da
//   pasta DATA_DIR (use um disco persistente na hospedagem);
// - confere a senha administrativa SOMENTE aqui no servidor, lida da
//   variável de ambiente ADMIN_PASSWORD (segredo da hospedagem). A senha
//   nunca fica escrita neste código nem vai para o navegador.
//
// Variáveis de ambiente:
//   ADMIN_PASSWORD  (obrigatória) senha da área administrativa
//   PORT            porta do servidor (a hospedagem define; padrão 3000)
//   DATA_DIR        pasta do banco + fotos (padrão ./data)
//   STATIC_DIR      pasta do site compilado (padrão ./client/dist)
//
// Sem dependências externas: usa só o que já vem com o Bun
// (bun:sqlite, node:crypto, Bun.serve).

import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { Database } from "bun:sqlite";
import { existsSync, mkdirSync, unlinkSync, writeFileSync } from "node:fs";
import { extname, join, normalize } from "node:path";

/* ---------------- Configuração ---------------- */

const PORT = Number(process.env.PORT ?? 3000);
const DATA_DIR = process.env.DATA_DIR ?? "./data";
const STATIC_DIR = process.env.STATIC_DIR ?? "./client/dist";
const UPLOADS_DIR = join(DATA_DIR, "uploads");

const adminPassword = process.env.ADMIN_PASSWORD ?? "";
if (!adminPassword) {
  console.error(
    "ERRO: defina a variável de ambiente ADMIN_PASSWORD com a senha da área administrativa antes de iniciar o servidor.",
  );
  process.exit(1);
}
// Só o hash fica em memória; a senha em si não é guardada em nenhum lugar.
const ADMIN_PASSWORD_SHA256 = createHash("sha256")
  .update(adminPassword)
  .digest("hex");
const TOKEN_SIGNING_KEY = createHash("sha256")
  .update(`marbe-admin-session:${ADMIN_PASSWORD_SHA256}`)
  .digest();
const TOKEN_TTL_MS = 12 * 60 * 60 * 1000;

const CATEGORY_IDS = new Set([
  "armarios",
  "carrinhos",
  "bancadas",
  "corrimao",
  "bancos",
  "estantes",
  "caixas",
  "infra",
  "ralos",
  "solucoes",
  "tubulacao",
]);

const MIME_BY_EXT: Record<string, string> = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
};

/* ---------------- Banco de dados (SQLite) ---------------- */

mkdirSync(UPLOADS_DIR, { recursive: true });
const db = new Database(join(DATA_DIR, "marbe.db"), { create: true });
db.run("PRAGMA journal_mode = WAL;");
db.run(`CREATE TABLE IF NOT EXISTS products (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  category_id TEXT NOT NULL,
  image_file TEXT NOT NULL,
  created_at INTEGER NOT NULL
);`);
db.run(`CREATE TABLE IF NOT EXISTS hidden_photos (
  photo_key TEXT PRIMARY KEY,
  created_at INTEGER NOT NULL
);`);

type ProductRow = {
  id: number;
  name: string;
  category_id: string;
  image_file: string;
};

/* ---------------- Senha e sessão (mesmo esquema do painel) ---------------- */

function checkPassword(password: string): { ok: boolean; token: string; expiresAt: string } {
  const digest = createHash("sha256").update(password).digest();
  const expected = Buffer.from(ADMIN_PASSWORD_SHA256, "hex");
  const ok = digest.length === expected.length && timingSafeEqual(digest, expected);
  if (!ok) return { ok: false, token: "", expiresAt: "" };
  const exp = Date.now() + TOKEN_TTL_MS;
  const sig = createHmac("sha256", TOKEN_SIGNING_KEY).update(String(exp)).digest("base64url");
  return { ok: true, token: `${exp}.${sig}`, expiresAt: new Date(exp).toISOString() };
}

function checkToken(token: string): boolean {
  const [expRaw, sig] = token.split(".");
  const exp = Number(expRaw);
  if (!expRaw || !sig || !Number.isFinite(exp) || exp < Date.now()) return false;
  const expected = createHmac("sha256", TOKEN_SIGNING_KEY).update(String(exp)).digest("base64url");
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

function requireAdmin(token: unknown): void {
  if (typeof token !== "string" || !checkToken(token)) {
    throw new Error("Sessão expirada ou inválida. Entre novamente na área administrativa.");
  }
}

/* ---------------- Ações (mesmas respostas do painel) ---------------- */

function loadCatalog(origin: string) {
  const rows = db
    .query("SELECT id, name, category_id, image_file FROM products ORDER BY id ASC")
    .all() as ProductRow[];
  const hidden = db.query("SELECT photo_key FROM hidden_photos").all() as {
    photo_key: string;
  }[];
  return {
    products: rows.map((row) => ({
      id: row.id,
      name: row.name,
      categoryId: row.category_id,
      imageUrl: `${origin}/files/${row.image_file}`,
    })),
    hiddenPhotoKeys: hidden.map((h) => h.photo_key),
  };
}

const ACTIONS: Record<string, (args: Record<string, unknown>, origin: string) => unknown> = {
  getCatalog(_args, origin) {
    return loadCatalog(origin);
  },

  adminLogin(args) {
    const password = args.password;
    if (typeof password !== "string" || password.length < 1 || password.length > 200) {
      throw new Error("Informe a senha.");
    }
    return checkPassword(password);
  },

  addProduct(args, origin) {
    requireAdmin(args.token);
    const name = typeof args.name === "string" ? args.name.trim() : "";
    if (!name || name.length > 120) throw new Error("Dê um nome ao produto (até 120 caracteres).");
    const categoryId = args.categoryId;
    if (typeof categoryId !== "string" || !CATEGORY_IDS.has(categoryId)) {
      throw new Error("Família do produto inválida.");
    }
    const image = args.image as { dataBase64?: unknown; mimeType?: unknown } | undefined;
    if (!image || typeof image.dataBase64 !== "string" || typeof image.mimeType !== "string") {
      throw new Error("Escolha a foto do produto.");
    }
    if (!image.mimeType.startsWith("image/")) {
      throw new Error("O arquivo enviado não é uma imagem.");
    }
    const bytes = Buffer.from(image.dataBase64, "base64");
    if (bytes.length === 0 || bytes.length > 8 * 1024 * 1024) {
      throw new Error("A foto deve ter até 8 MB.");
    }
    const ext =
      Object.entries(MIME_BY_EXT).find(([, mime]) => mime === image.mimeType)?.[0] ?? ".jpg";
    const fileName = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}${ext}`;
    writeFileSync(join(UPLOADS_DIR, fileName), bytes);
    const inserted = db
      .query(
        "INSERT INTO products (name, category_id, image_file, created_at) VALUES (?, ?, ?, ?) RETURNING id",
      )
      .get(name, categoryId, fileName, Date.now()) as { id: number } | null;
    if (!inserted) throw new Error("Não foi possível salvar o produto.");
    return {
      product: {
        id: inserted.id,
        name,
        categoryId,
        imageUrl: `${origin}/files/${fileName}`,
      },
    };
  },

  deleteProduct(args) {
    requireAdmin(args.token);
    const id = args.id;
    if (typeof id !== "number" || !Number.isInteger(id) || id <= 0) {
      throw new Error("Produto inválido.");
    }
    const row = db.query("SELECT image_file FROM products WHERE id = ?").get(id) as {
      image_file: string;
    } | null;
    if (row) {
      db.query("DELETE FROM products WHERE id = ?").run(id);
      try {
        unlinkSync(join(UPLOADS_DIR, row.image_file));
      } catch {
        /* foto já removida */
      }
    }
    return { ok: true };
  },

  hideBuiltinPhoto(args) {
    requireAdmin(args.token);
    const photoKey = args.photoKey;
    if (typeof photoKey !== "string" || !photoKey || photoKey.length > 200) {
      throw new Error("Foto inválida.");
    }
    db.query(
      "INSERT INTO hidden_photos (photo_key, created_at) VALUES (?, ?) ON CONFLICT(photo_key) DO NOTHING",
    ).run(photoKey, Date.now());
    return { ok: true };
  },

  restoreBuiltinPhoto(args) {
    requireAdmin(args.token);
    const photoKey = args.photoKey;
    if (typeof photoKey !== "string" || !photoKey || photoKey.length > 200) {
      throw new Error("Foto inválida.");
    }
    db.query("DELETE FROM hidden_photos WHERE photo_key = ?").run(photoKey);
    return { ok: true };
  },
};

/* ---------------- Servidor HTTP ---------------- */

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8" },
  });
}

const server = Bun.serve({
  port: PORT,
  hostname: "0.0.0.0",
  async fetch(req) {
    const url = new URL(req.url);
    const path = url.pathname;

    if (path === "/healthz") return json({ ok: true });

    // Fotos dos produtos adicionados pelo admin.
    if (path.startsWith("/files/")) {
      const name = normalize(decodeURIComponent(path.slice("/files/".length)));
      if (name.includes("..") || name.includes("/") || name.includes("\\")) {
        return new Response("Not found", { status: 404 });
      }
      const file = Bun.file(join(UPLOADS_DIR, name));
      if (!(await file.exists())) return new Response("Not found", { status: 404 });
      return new Response(file, {
        headers: {
          "content-type": MIME_BY_EXT[extname(name).toLowerCase()] ?? "application/octet-stream",
          "cache-control": "public, max-age=31536000, immutable",
        },
      });
    }

    // Chamadas do site (mesmo formato usado dentro do painel Muse).
    if (path === "/actions" && req.method === "POST") {
      let body: { action?: unknown; args?: unknown };
      try {
        body = (await req.json()) as { action?: unknown; args?: unknown };
      } catch {
        return json({ error: "Pedido inválido." }, 400);
      }
      const actionName = typeof body.action === "string" ? body.action : "";
      const handler = ACTIONS[actionName];
      if (!handler) return json({ error: `Ação desconhecida: ${actionName}` }, 400);
      const args =
        body.args && typeof body.args === "object"
          ? (body.args as Record<string, unknown>)
          : {};
      try {
        const data = await handler(args, url.origin);
        return json({ data });
      } catch (err) {
        const message = err instanceof Error ? err.message : "Erro inesperado.";
        return json({ error: message }, 400);
      }
    }

    // Site estático compilado (client/dist), com retorno ao index.html
    // para qualquer caminho que não seja arquivo (o site usa # nas rotas,
    // então isto é só uma garantia).
    if (req.method === "GET" || req.method === "HEAD") {
      const rel = path === "/" ? "index.html" : path.slice(1);
      const safe = normalize(rel);
      if (!safe.startsWith("..")) {
        const file = Bun.file(join(STATIC_DIR, safe));
        if (await file.exists()) {
          return new Response(req.method === "HEAD" ? null : file, {
            headers: file.type ? { "content-type": file.type } : undefined,
          });
        }
      }
      const index = Bun.file(join(STATIC_DIR, "index.html"));
      if (await index.exists()) {
        return new Response(req.method === "HEAD" ? null : index, {
          headers: { "content-type": "text/html; charset=utf-8" },
        });
      }
      return new Response(
        "Site ainda não compilado: rode `bun run build:client` ou publique a pasta client/dist junto do código.",
        { status: 503 },
      );
    }

    return new Response("Not found", { status: 404 });
  },
});

console.log(`Catálogo MARBE no ar em http://0.0.0.0:${server.port}`);
console.log(`Dados (banco + fotos) em: ${DATA_DIR}`);
if (!existsSync(join(STATIC_DIR, "index.html"))) {
  console.warn(`Aviso: ${STATIC_DIR}/index.html não encontrado — o site compilado precisa acompanhar o código.`);
}
