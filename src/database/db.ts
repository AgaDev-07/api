import { Pool } from 'pg';
import { drizzle } from 'drizzle-orm/node-postgres';

import * as schema from './schema.ts';
import * as relations from './relations.ts';
import { eq, or } from 'drizzle-orm/sql';
import { readJsonFileSync } from '../utils/files.ts';

export const db = drizzle({
	client: new Pool({
		connectionString: Deno.env.get('DATABASE_URL'),
	}),
	schema: { ...schema, ...relations },
});

export async function getAuthorFromId(id: number) {
	return (
		(
			await db
				.select()
				.from(schema.authors)
				.where(or(eq(schema.authors.mcaId, id), eq(schema.authors.curseForgeId, id)))
		)[0] ?? null
	);
}
export async function getAuthorFromName(name: string) {
	return (await db.select().from(schema.authors).where(eq(schema.authors.name, name)))[0] ?? null;
}
export async function hasAuthor(name: string) {
	return Boolean(await getAuthorFromName(name));
}
export function getAuthors() {
	return db.select().from(schema.authors);
}
export function getSlug(pseudoSlug: string) {
	const obj = readJsonFileSync<Record<string, string>>('./static/slug.json', {});
	if (pseudoSlug in obj) return obj[pseudoSlug];
	return pseudoSlug;
}

export async function getPacks() {
	return await db.select().from(schema.packs);
}
export async function getPackFromSlug(slug: string) {
	return (await db.select().from(schema.packs).where(eq(schema.packs.slug, slug)))[0] ?? null;
}
export async function hasPackWithSlug(slug: string) {
	return Boolean((await db.select().from(schema.packs).where(eq(schema.packs.slug, slug)))[0]);
}
export async function getPackByType(packType: (typeof schema.packTypeEnum.enumValues)[number]) {
	return await db.select().from(schema.packs).where(eq(schema.packs.packType, packType));
}

export async function getPacksByAuthor(authorName: string) {
	return await db
		.select({
			pack: schema.packs,
		})
		.from(schema.packs)
		.innerJoin(schema.packAuthors, eq(schema.packAuthors.packId, schema.packs.id))
		.innerJoin(schema.authors, eq(schema.authors.id, schema.packAuthors.authorId))
		.where(eq(schema.authors.name, authorName));
}

export async function isUpdatedPack(slug: string, date: DateString) {
	const mod = await getPackFromSlug(slug);
	if (!mod) return true;
	return mod.dateModified.getTime() < Date.parse(date);
}

export async function updatePack(pack: typeof schema.packs.$inferInsert){
	return await db.update(schema.packs).set(pack).where(eq(schema.packs.id, pack.id as number))
}