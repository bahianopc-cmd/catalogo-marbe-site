// Drizzle schema for this space: admin-managed products shown in the
// "Nossos Produtos" category carousels, and built-in site photos the
// admin has removed from the public page.

import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const products = sqliteTable("products", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  categoryId: text("category_id").notNull(),
  imageBlobKey: text("image_blob_key").notNull(),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const hiddenPhotos = sqliteTable("hidden_photos", {
  photoKey: text("photo_key").primaryKey(),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});
