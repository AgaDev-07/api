import { pgTable, serial, integer, varchar, text, timestamp, bigint, primaryKey, index, pgEnum } from 'drizzle-orm/pg-core';
import { ModCardPackType } from '../services/formatter.ts';

export const packTypeEnum = pgEnum('pack_type', [
	ModCardPackType.Addon,
	ModCardPackType.Script,
	ModCardPackType.SkinPack,
	ModCardPackType.Texture,
]);

/* ─────────────────────────────────────────────
 * PACKS
 * ───────────────────────────────────────────── */
export const packs = pgTable(
	'packs',
	{
		id: serial('id').primaryKey(),

		name: varchar('name', { length: 255 }).notNull(),
		slug: varchar('slug', { length: 255 }).notNull().unique(),

		summary: text('summary'),
		packType: packTypeEnum('pack_type'),

		logo: text('logo'),

		downloadCount: bigint('download_count', {
			mode: 'number',
		})
			.notNull()
			.default(0),

		curseForgePopularityRank: integer('curseforge_popularity_rank'),

		dateReleased: timestamp('date_released', {
			withTimezone: true,
		}).notNull(),

		dateModified: timestamp('date_modified', {
			withTimezone: true,
		}).notNull(),
	},
	table => [index('packs_slug_idx').on(table.slug), index('packs_pack_type_idx').on(table.packType)],
);

/* ─────────────────────────────────────────────
 * AUTHORS
 * ───────────────────────────────────────────── */
export const authors = pgTable('authors', {
	id: serial('id').primaryKey(),

	curseForgeId: bigint('curseforge_id', {
		mode: 'number',
	}),

	mcaId: bigint('mca_id', {
		mode: 'number',
	}),

	name: varchar('name', { length: 255 }).notNull(),

	githubUrl: text('github_url'),

	youtubeUrl: text('youtube_url'),
});

/* ─────────────────────────────────────────────
 * PACK ↔ AUTHORS
 * ───────────────────────────────────────────── */
export const packAuthors = pgTable(
	'pack_authors',
	{
		packId: integer('pack_id')
			.notNull()
			.references(() => packs.id, {
				onDelete: 'cascade',
			}),

		authorId: integer('author_id')
			.notNull()
			.references(() => authors.id, {
				onDelete: 'cascade',
			}),
	},
	table => [
		primaryKey({
			columns: [table.packId, table.authorId],
		}),
	],
);

/* ─────────────────────────────────────────────
 * CATEGORIES
 * ───────────────────────────────────────────── */
export const categories = pgTable('categories', {
	id: serial('id').primaryKey(),

	name: varchar('name', { length: 255 }).notNull(),

	slug: varchar('slug', { length: 255 }).notNull().unique(),

	iconUrl: text('icon_url'),
});

/* ─────────────────────────────────────────────
 * PACK ↔ CATEGORIES
 * ───────────────────────────────────────────── */
export const packCategories = pgTable(
	'pack_categories',
	{
		packId: integer('pack_id')
			.notNull()
			.references(() => packs.id, {
				onDelete: 'cascade',
			}),

		categoryId: integer('category_id')
			.notNull()
			.references(() => categories.id, {
				onDelete: 'cascade',
			}),
	},
	table => [
		primaryKey({
			columns: [table.packId, table.categoryId],
		}),
	],
);

/* ─────────────────────────────────────────────
 * FILES / RELEASES
 * ───────────────────────────────────────────── */
export const packFiles = pgTable(
	'pack_files',
	{
		id: serial('id').primaryKey(),

		packId: integer('pack_id')
			.notNull()
			.references(() => packs.id, {
				onDelete: 'cascade',
			}),

		fileName: varchar('file_name', {
			length: 500,
		}).notNull(),

		downloadUrl: text('download_url').notNull(),

		fileLength: bigint('file_length', {
			mode: 'number',
		}),

		releaseType: integer('release_type'),

		changelog: text('changelog'),
	},
	table => [index('pack_files_pack_id_idx').on(table.packId)],
);

/* ─────────────────────────────────────────────
 * FILE ↔ GAME VERSIONS
 * ───────────────────────────────────────────── */
export const gameVersions = pgTable('game_versions', {
	id: serial('id').primaryKey(),

	version: varchar('version', {
		length: 50,
	})
		.notNull()
		.unique(),
});
export const fileGameVersions = pgTable(
	'file_game_versions',
	{
		fileId: integer('file_id')
			.notNull()
			.references(() => packFiles.id, {
				onDelete: 'cascade',
			}),

		gameVersionId: integer('game_version_id')
			.notNull()
			.references(() => gameVersions.id, {
				onDelete: 'cascade',
			}),
	},
	table => [
		primaryKey({
			columns: [table.fileId, table.gameVersionId],
		}),
	],
);
