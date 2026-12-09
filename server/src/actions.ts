// Actions for the Catálogo MARBE Admin artifact.
//
// Public reads: the products the admin added (with their photo URLs) and
// the keys of built-in site photos the admin removed — the client merges
// both into the "Nossos Produtos" category carousels.
//
// Admin writes are gated by a password checked only on the server (see
// privileged.ts): login returns a signed session token (12 h) that the
// add/delete actions verify on every call. The password and its hash
// never appear in this portable bundle or in any client code.

import { defineAction, z, type ActionsModule, type Ctx } from "@hatch/space-sdk";
import { Privileged } from "@space/privileged";
import { asc, eq } from "drizzle-orm";
import * as schema from "./schema";

const CATEGORY_IDS = [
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
] as const;

async function requireAdmin(ctx: Ctx, token: string): Promise<void> {
  const res = await ctx.executePrivileged(Privileged.checkAdminToken, { token });
  if (!res.ok) {
    throw new Error("Sessão expirada ou inválida. Entre novamente na área administrativa.");
  }
}

const productShape = z.object({
  id: z.number(),
  name: z.string(),
  categoryId: z.string(),
  imageUrl: z.string(),
});

const catalogResponse = z.object({
  products: z.array(productShape),
  hiddenPhotoKeys: z.array(z.string()),
});

async function loadCatalog(ctx: Ctx): Promise<z.infer<typeof catalogResponse>> {
  const db = ctx.db<typeof schema>();
  const rows = await db
    .select()
    .from(schema.products)
    .orderBy(asc(schema.products.id));
  const hidden = await db.select().from(schema.hiddenPhotos);
  const products = await Promise.all(
    rows.map(async (row) => ({
      id: row.id,
      name: row.name,
      categoryId: row.categoryId,
      imageUrl: await ctx.blobs.getUrl(row.imageBlobKey),
    })),
  );
  return { products, hiddenPhotoKeys: hidden.map((h) => h.photoKey) };
}

export const Actions = {
  getCatalog: defineAction({
    description:
      "Returns the admin-added products (with photo URLs) and the keys of built-in photos the admin removed, for the Nossos Produtos page.",
    request: z.object({}),
    response: catalogResponse,
    async handler(ctx) {
      return loadCatalog(ctx);
    },
  }),

  adminLogin: defineAction({
    description:
      "Checks the admin password on the server and returns a signed session token for the admin area.",
    request: z.object({ password: z.string().min(1).max(200) }),
    response: z.object({
      ok: z.boolean(),
      token: z.string(),
      expiresAt: z.string(),
    }),
    privileged: [Privileged.checkAdminPassword],
    async handler(ctx, args) {
      return ctx.executePrivileged(Privileged.checkAdminPassword, {
        password: args.password,
      });
    },
  }),

  addProduct: defineAction({
    description:
      "Admin only: adds a product with a photo to one of the 11 Nossos Produtos categories; it appears in that category's carousel for every visitor.",
    request: z.object({
      token: z.string().min(1),
      name: z.string().trim().min(1).max(120),
      categoryId: z.enum(CATEGORY_IDS),
      image: z.object({
        dataBase64: z.string().min(1),
        mimeType: z.string().min(1).max(100),
      }),
    }),
    response: z.object({ product: productShape }),
    privileged: [Privileged.checkAdminToken],
    async handler(ctx, args) {
      await requireAdmin(ctx, args.token);
      if (!args.image.mimeType.startsWith("image/")) {
        throw new Error("O arquivo enviado não é uma imagem.");
      }
      const binary = atob(args.image.dataBase64);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
      if (bytes.length === 0 || bytes.length > 8 * 1024 * 1024) {
        throw new Error("A foto deve ter até 8 MB.");
      }
      const key = `products/${Date.now()}-${Math.random()
        .toString(36)
        .slice(2, 10)}`;
      await ctx.blobs.put(key, bytes, { contentType: args.image.mimeType });
      const db = ctx.db<typeof schema>();
      const inserted = await db
        .insert(schema.products)
        .values({
          name: args.name,
          categoryId: args.categoryId,
          imageBlobKey: key,
        })
        .returning({ id: schema.products.id });
      const row = inserted[0];
      if (!row) throw new Error("Não foi possível salvar o produto.");
      ctx.invalidateQueries();
      return {
        product: {
          id: row.id,
          name: args.name,
          categoryId: args.categoryId,
          imageUrl: await ctx.blobs.getUrl(key),
        },
      };
    },
  }),

  deleteProduct: defineAction({
    description:
      "Admin only: permanently deletes an admin-added product and its photo.",
    request: z.object({
      token: z.string().min(1),
      id: z.number().int().positive(),
    }),
    response: z.object({ ok: z.literal(true) }),
    privileged: [Privileged.checkAdminToken],
    async handler(ctx, args): Promise<{ ok: true }> {
      await requireAdmin(ctx, args.token);
      const db = ctx.db<typeof schema>();
      const rows = await db
        .select()
        .from(schema.products)
        .where(eq(schema.products.id, args.id));
      const row = rows[0];
      if (row) {
        await db
          .delete(schema.products)
          .where(eq(schema.products.id, args.id));
        await ctx.blobs.delete(row.imageBlobKey);
      }
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  hideBuiltinPhoto: defineAction({
    description:
      "Admin only: removes one of the site's built-in category photos from the public Nossos Produtos page.",
    request: z.object({
      token: z.string().min(1),
      photoKey: z.string().min(1).max(200),
    }),
    response: z.object({ ok: z.literal(true) }),
    privileged: [Privileged.checkAdminToken],
    async handler(ctx, args): Promise<{ ok: true }> {
      await requireAdmin(ctx, args.token);
      const db = ctx.db<typeof schema>();
      await db
        .insert(schema.hiddenPhotos)
        .values({ photoKey: args.photoKey })
        .onConflictDoNothing();
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  restoreBuiltinPhoto: defineAction({
    description:
      "Admin only: brings back a built-in category photo that was previously removed from the public page.",
    request: z.object({
      token: z.string().min(1),
      photoKey: z.string().min(1).max(200),
    }),
    response: z.object({ ok: z.literal(true) }),
    privileged: [Privileged.checkAdminToken],
    async handler(ctx, args): Promise<{ ok: true }> {
      await requireAdmin(ctx, args.token);
      const db = ctx.db<typeof schema>();
      await db
        .delete(schema.hiddenPhotos)
        .where(eq(schema.hiddenPhotos.photoKey, args.photoKey));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),
} satisfies ActionsModule;
