// Privileged (host-only) functions for the Catálogo MARBE Admin.
//
// A senha administrativa NÃO fica escrita neste código — nem ela, nem o
// resumo (hash) dela. Ela vive só como segredo no servidor, na variável
// de ambiente ADMIN_PASSWORD (no Render/Railway, configurada no painel da
// hospedagem; ver DEPLOY.md). Este módulo lê a variável ao iniciar,
// guarda em memória apenas o hash SHA-256 derivado dela e confere os
// acessos contra esse hash. Sem ADMIN_PASSWORD definida, o acesso
// administrativo fica fechado: nenhum login é aceito (falha fechada, o
// mesmo comportamento de deploy/server.ts).
//
// Login checks the password and issues an HMAC-signed session token
// (12 h); the token check guards every admin write.

import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import {
definePrivilegedContracts,
definePrivilegedHandlers,
z,
} from "@hatch/space-sdk";

const ENV_ADMIN_PASSWORD =
  typeof process !== "undefined" ? process.env.ADMIN_PASSWORD : undefined;
// null quando o segredo não foi configurado: acesso administrativo fechado.
const ADMIN_PASSWORD_SHA256 = ENV_ADMIN_PASSWORD
  ? createHash("sha256").update(ENV_ADMIN_PASSWORD).digest("hex")
  : null;
// Signing key for session tokens, derived from the password hash so no
// second secret has to be stored anywhere.
const TOKEN_SIGNING_KEY = ADMIN_PASSWORD_SHA256
  ? createHash("sha256")
      .update(`marbe-admin-session:${ADMIN_PASSWORD_SHA256}`)
      .digest()
  : null;
const TOKEN_TTL_MS = 12 * 60 * 60 * 1000;

export const Privileged = definePrivilegedContracts({
  checkAdminPassword: {
    request: z.object({ password: z.string().min(1).max(200) }),
    response: z.object({
      ok: z.boolean(),
      token: z.string(),
      expiresAt: z.string(),
    }),
  },
  checkAdminToken: {
    request: z.object({ token: z.string().min(1) }),
    response: z.object({ ok: z.boolean() }),
  },
});

export const PrivilegedHandlers = definePrivilegedHandlers(Privileged, {
  checkAdminPassword(args) {
    if (!ADMIN_PASSWORD_SHA256 || !TOKEN_SIGNING_KEY) {
      // Segredo não configurado no servidor: falha fechada.
      return { ok: false, token: "", expiresAt: "" };
    }
    const digest = createHash("sha256").update(args.password).digest();
    const expected = Buffer.from(ADMIN_PASSWORD_SHA256, "hex");
    const ok =
      digest.length === expected.length && timingSafeEqual(digest, expected);
    if (!ok) return { ok: false, token: "", expiresAt: "" };
    const exp = Date.now() + TOKEN_TTL_MS;
    const sig = createHmac("sha256", TOKEN_SIGNING_KEY)
      .update(String(exp))
      .digest("base64url");
    return {
      ok: true,
      token: `${exp}.${sig}`,
      expiresAt: new Date(exp).toISOString(),
    };
  },
  checkAdminToken(args) {
    if (!TOKEN_SIGNING_KEY) return { ok: false };
    const [expRaw, sig] = args.token.split(".");
    const exp = Number(expRaw);
    if (!expRaw || !sig || !Number.isFinite(exp) || exp < Date.now()) {
      return { ok: false };
    }
    const expected = createHmac("sha256", TOKEN_SIGNING_KEY)
      .update(String(exp))
      .digest("base64url");
    const a = Buffer.from(sig);
    const b = Buffer.from(expected);
    return { ok: a.length === b.length && timingSafeEqual(a, b) };
  },
});
