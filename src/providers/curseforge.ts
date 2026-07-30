// #region CurseForge Api Types
export interface ModScreenshot {
	id: Id;
	modId: Id;
	title: string;
	description: string;
	thumbnailUrl: URLString;
	url: URLString;
}
export interface ModLinks {
	websiteUrl: URLString;
	wikiUrl: URLString | null;
	issuesUrl: URLString | null;
	sourceUrl: URLString | null;
}
export interface ModCategory {
	id: Id;
	gameId: Id;
	name: string;
	slug: string;
	url: URLString;
	iconUrl: URLString;
	dateModified: DateString;
	isClass: boolean;
	classId: Id;
	parentCategoryId: Id;
}
export interface ModAuthor {
	id: Id;
	name: string;
	url: URLString;
	avatarUrl: URLString;
}
export interface ModLogo {
	id: Id;
	modId: Id;
	title: string;
	description: string;
	thumbnailUrl: URLString;
	url: URLString;
}
export interface ModHash {
	value: string;
	algo: number;
}
export interface ModSortableGameVersion {
	gameVersionName: VersionString;
	gameVersionPadded: VersionString;
	gameVersion: VersionString;
	gameVersionReleaseDate: DateString;
	gameVersionTypeId: Id;
}
export interface ModModule {
	name: string;
	fingerprint: number;
}
export interface ModDependency {
	modId: Id;
	relationType: number;
}
export interface ModLatestFile {
	id: Id;
	gameId: Id;
	modId: Id;
	isAvailable: boolean;
	displayName: string;
	fileName: FileNameString;
	releaseType: number;
	fileStatus: number;
	hashes: ModHash[];
	fileDate: DateString;
	fileLength: number;
	downloadCount: number;
	fileSizeOnDisk: number;
	downloadUrl: URLString;
	gameVersions: VersionString[];
	sortableGameVersions: ModSortableGameVersion[];
	dependencies: ModDependency[];
	alternateFileId: Id;
	isServerPack: boolean;
	fileFingerprint: number;
	modules: ModModule[];
}
export interface ModLatestFileIndex {
	gameVersion: VersionString;
	fileId: Id;
	filename: FileNameString;
	releaseType: number;
	gameVersionTypeId: Id;
}
export interface Mod {
	screenshots: ModScreenshot[];
	id: Id;
	gameId: Id;
	name: string;
	slug: string;
	links: ModLinks;
	summary: string;
	status: number;
	downloadCount: number;
	isFeatured: boolean;
	primaryCategoryId: Id;
	categories: ModCategory[];
	classId: Id;
	authors: ModAuthor[];
	logo: ModLogo;
	mainFileId: Id;
	latestFiles: ModLatestFile[];
	latestFilesIndexes: ModLatestFileIndex[];
	latestEarlyAccessFilesIndexes: ModLatestFileIndex[];
	dateCreated: DateString;
	dateModified: DateString;
	dateReleased: DateString;
	allowModDistribution: boolean;
	gamePopularityRank: number;
	isAvailable: boolean;
	hasCommentsEnabled: boolean;
	thumbsUpCount: number;
	featuredProjectTag: number;
}
export interface ModSearchResponsePagination {
	index: number;
	pageSize: number;
	resultCount: number;
	totalCount: number;
}
// #endregion

export class CurseForgeAPI {
	constructor(private apiKey: string) {}
	/** Make a fetch to a curseForge API for get all mods searching*/
	async fetchMods(params: Record<string, string | string>): Promise<Mod[]> {
		try {
      const res = await fetch(`https://api.curseforge.com/v1/mods/search?${new URLSearchParams(params).toString()}`, {
        headers: { 'x-api-key': this.apiKey },
      });
			if(!res.ok) {
				let errorMsg = await res.text();
				if(errorMsg === 'Forbidden: API Key missing or invalid')
					errorMsg += `(${this.apiKey})`
				throw new Error(errorMsg)
			}
      const res_1 = await res.json();
      return res_1.data;
    } catch (e){
			console.log(e)
      return [];
    }
	}
	/** Make a fetch to a curseForge API for get a mod changelog*/
	async fetchChangelog(modId: Id, fileId: Id): Promise<string> {
		try {
      const res = await fetch(`https://api.curseforge.com/v1/mods/${modId}/files/${fileId}/changelog`, {
        headers: { 'x-api-key': this.apiKey },
      });
      const res_1 = await res.json();
      return res_1.data;
    } catch {
      return '';
    }
	}
}
