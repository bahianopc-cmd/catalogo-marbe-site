DROP TABLE entries;
--> statement-breakpoint
CREATE TABLE products (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  category_id TEXT NOT NULL,
  image_blob_key TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE hidden_photos (
  photo_key TEXT PRIMARY KEY,
  created_at INTEGER NOT NULL
);
