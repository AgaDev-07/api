import { relations } from 'drizzle-orm';

import { packAuthors, packCategories, packFiles, packs, authors, categories, fileGameVersions, gameVersions } from './schema.ts';

export const packsRelations = relations(packs, ({ many }) => ({
	authors: many(packAuthors),
	categories: many(packCategories),
	files: many(packFiles),
}));

export const authorsRelations = relations(authors, ({ many }) => ({
	packs: many(packAuthors),
}));

export const categoriesRelations = relations(categories, ({ many }) => ({
	packs: many(packCategories),
}));

export const packAuthorsRelations = relations(packAuthors, ({ one }) => ({
	pack: one(packs, {
		fields: [packAuthors.packId],
		references: [packs.id],
	}),

	author: one(authors, {
		fields: [packAuthors.authorId],
		references: [authors.id],
	}),
}));

export const packCategoriesRelations = relations(packCategories, ({ one }) => ({
	pack: one(packs, {
		fields: [packCategories.packId],
		references: [packs.id],
	}),

	category: one(categories, {
		fields: [packCategories.categoryId],
		references: [categories.id],
	}),
}));

export const packFilesRelations = relations(packFiles, ({ one, many }) => ({
	pack: one(packs, {
		fields: [packFiles.packId],
		references: [packs.id],
	}),

	gameVersions: many(fileGameVersions),
}));

export const gameVersionsRelations = relations(gameVersions, ({ many }) => ({
	files: many(fileGameVersions),
}));

export const fileGameVersionsRelations = relations(fileGameVersions, ({ one }) => ({
	file: one(packFiles, {
		fields: [fileGameVersions.fileId],
		references: [packFiles.id],
	}),

	gameVersion: one(gameVersions, {
		fields: [fileGameVersions.gameVersionId],
		references: [gameVersions.id],
	}),
}));
