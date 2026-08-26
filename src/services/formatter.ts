import type { Mod, ModAuthor } from '../providers/curseforge.ts';
import type { Pack } from '../providers/mca.ts';

import type { authors } from '../database/schema.ts';

const UNKNOWN_AUTHOR: typeof authors.$inferInsert = { name: 'unknown' };

export interface ModCardAuthor {
	name: string;
	githubUrl?: URLString;
}
export interface ModCardCategory {
	name: string;
	slug: string;
	iconUrl: URLString;
}
export interface ModCardFile {
	fileName: FileNameString;
	downloadUrl: URLString;
	gameVersions: VersionString[];
	fileLength?: number;
}
export const enum ModCardPackType {
	Addon = 'addon',
	Texture = 'texture',
	Script = 'script',
	SkinPack = 'skinpack',
}
export interface ModCard {
	name: string;
	packType: ModCardPackType;
	slug: string;
	summary: string;
	logo: URLString;
	authors: ModCardAuthor[];
	downloadCount: number;
	curseForgePopularityRank: number;
	dateReleased: Date;
	dateModified: Date;
	categories: ModCardCategory[];
	files: ModCardFile[];
}

export function parseModType(mod: Mod['classId']): ModCardPackType {
	switch (mod) {
		case 4984:
			return ModCardPackType.Addon;
		case 6929:
			return ModCardPackType.Texture;
		case 6940:
			return ModCardPackType.Script;
		default:
			return ModCardPackType.Addon;
	}
}

/** This class is a CurseForge mods and MCA packs formatter to a common type */
export class Formatter {
	/** Get a mod author to a common api */
	static async parseAuthors(author: ModAuthor): Promise<ModCardAuthor> {
		return ((await this.getAuthorFromId(author.id)) as unknown as ModAuthor) ?? author;
	}
	static async getAuthorFromId(id: Id) {
		(await (await import('../database/db.ts')).getAuthorFromId(id)) as unknown as ModAuthor
	}
	/** Parse a CurseForge mod to common type */
	static async parseMod(mod: Mod, getChangelog: (modId: Id, fileId: Id) => Promise<string>): Promise<ModCard> {
		const authors = Promise.all(mod.authors.map(a => this.parseAuthors(a)));
		const files = Promise.all(
			mod.latestFiles.map(async file => ({
				fileName: file.fileName,
				downloadUrl: file.downloadUrl,
				gameVersions: file.gameVersions,
				releaseType: file.releaseType,
				fileLength: file.fileLength,
				changelog: await getChangelog(mod.id, file.id),
			})),
		);
		return {
			name: mod.name,
			slug: mod.slug,
			summary: mod.summary,
			packType: parseModType(mod.classId),

			logo: mod.logo.thumbnailUrl,

			
			downloadCount: mod.downloadCount,
			curseForgePopularityRank: mod.gamePopularityRank,
			
			dateReleased: new Date(mod.dateReleased),
			dateModified: new Date(mod.dateModified),
			
			categories: mod.categories.map(category => ({
				name: category.name,
				slug: category.slug,
				iconUrl: category.iconUrl,
			})),
			
			authors: await authors,
			files: await files,
		};
	}
	/** Parse a MCA pack to common type */
	static async parsePack(pack: Pack): Promise<ModCard> {
		const authorsPromises = [
				this.getAuthorFromId(pack.author) ?? UNKNOWN_AUTHOR,
				...(pack.collaborators?.map(async collabId => (await this.getAuthorFromId(collabId)) ?? UNKNOWN_AUTHOR) || []),
			] as Promise<ModCardAuthor>[];
		const authors = Promise.all(authorsPromises)
		return {
			authors: await authors,
			categories: [],
			curseForgePopularityRank: -1,
			dateModified: new Date(pack.versions[pack.versions.length - 1]?.date),
			dateReleased: new Date(pack.versions[0]?.date),
			name: pack.name,
			packType: pack.type.replace('textura', ModCardPackType.Texture) as ModCardPackType,
			slug: pack.name.toLowerCase().replace(/\s+/g, '-'),
			downloadCount: -1,
			logo: pack.icon,
			summary: pack.versions.find(v => 'description' in v)?.description || '',
			files: pack.versions.map(version => ({
				downloadUrl: version.url,
				fileName: `${pack.name} v${version.version}.${pack.type === ModCardPackType.Addon ? 'mcaddon' : 'mcpack'}`,
				gameVersions: [],
				fileLength: -1,
			})),
		};
	}
}
