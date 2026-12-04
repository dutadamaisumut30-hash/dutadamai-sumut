CREATE TABLE "konten_situs" (
	"kunci" text PRIMARY KEY NOT NULL,
	"isi" jsonb NOT NULL,
	"diperbarui" timestamp with time zone DEFAULT now() NOT NULL,
	"diperbarui_oleh" text
);
