import type { DataBase } from '../database/index.ts';
import type { Author } from '../database/static.ts';
import type { Mod, ModAuthor } from '../providers/curseforge.ts';
import type { Pack } from '../providers/mca.ts';

const UNKNOWN_AUTHOR: Author = { name: 'unknown' };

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
export enum ModCardPackType {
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
	dateReleased: DateString;
	dateModified: DateString;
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
	constructor(private db: DataBase) {}
	/** Get a mod author to a common api */
	parseAuthors(author: ModAuthor): ModCardAuthor {
		const authorInfo = this.db.getAuthor(author.id) ?? author;
		return authorInfo;
	}
	/** Parse a CurseForge mod to common type */
	async parseMod(mod: Mod, getChangelog: (modId: Id, fileId: Id) => Promise<string>): Promise<ModCard> {
		return {
			name: mod.name,
			slug: mod.slug,
			summary: mod.summary,
			packType: parseModType(mod.classId),

			logo: mod.logo.thumbnailUrl,

			authors: mod.authors.map(a => this.parseAuthors(a)),

			downloadCount: mod.downloadCount,
			curseForgePopularityRank: mod.gamePopularityRank,

			dateReleased: mod.dateReleased,
			dateModified: mod.dateModified,

			categories: mod.categories.map(category => ({
				name: category.name,
				slug: category.slug,
				iconUrl: category.iconUrl,
			})),

			files: await Promise.all(
				mod.latestFiles.map(async file => ({
					fileName: file.fileName,
					downloadUrl: file.downloadUrl,
					gameVersions: file.gameVersions,
					releaseType: file.releaseType,
					fileLength: file.fileLength,
					changelog: await getChangelog(mod.id, file.id),
				})),
			),
		};
	}
	/** Parse a MCA pack to common type */
	parsePack(pack: Pack): ModCard {
		return {
			authors: [
				this.db.getAuthor(pack.author) ?? UNKNOWN_AUTHOR,
				...(pack.collaborators?.map(collabId => this.db.getAuthor(collabId) ?? UNKNOWN_AUTHOR) || []),
			],
			categories: [],
			curseForgePopularityRank: -1,
			dateModified: pack.versions[pack.versions.length - 1]?.date,
			dateReleased: pack.versions[0]?.date,
			name: pack.name,
			packType: pack.type,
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
