import type { ModCardPackType } from '../services/formatter.ts';

// #region The MCA Types
export interface PackImages {
	url: PartialURLString;
	description: string;
}
export interface PackVersion {
	version: VersionString;
	date: DateString;
	changes: string[];
	description?: string;
	images?: PackImages[];
	tags?: string[];
	url: URLString;
}
export interface Pack {
	name: string;
	type: ModCardPackType;
	author: number;
	collaborators?: number[];
	icon: URLString;
	deprecated?: boolean;
	versions: PackVersion[];
}
export interface PackResponse {
	content: (Pack | ReferenceURLString)[];
}
// #endregion

const BASE = 'https://mca.agacraft.dev'; // 'https://aga-mca.pages.dev'

export class MCAApi {
	/** Make a fetch to mca api for gets packs */
	async fetchPacks(): Promise<Pack[]> {
		try {
			const response: PackResponse = await fetch(`${BASE}/api/addons.json`).then(res => res.json());
			const modsPromise = response.content.map(pack => {
				if ('$ref' in pack) return this.fetchRef(pack.$ref);
				else return Promise.resolve(pack);
			});
			return (await Promise.all(modsPromise)).map(pack => {
				if(!pack) return null;
				if (pack.icon?.startsWith('/')) pack.icon = `${BASE}${pack.icon}`;
				return pack;
			}).filter(x=>x != null);
		} catch {
			return [];
		}
	}
	/** Resolve a $ref values */
	private async fetchRef(url: PartialURLString): Promise<Pack | null> {
		try {
			if (url.startsWith('/')) url = `${BASE}${url}`;
			const res = await fetch(url);
			return await res.json();
		} catch {
			return null;
		}
	}
}
