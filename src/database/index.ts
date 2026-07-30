import type { Author, StaticAPI } from '../database/static.ts';
import { Cache } from './cache.ts';

export class DataBase {
	cache = new Cache();
	constructor(private staticApi: StaticAPI) {}
	getAuthor(id: Id): Author | null {
		if (id < 10) return this.staticApi.getMCAAuthor(id);
		return this.staticApi.getCurseForgeAuthor(id);
	}
	getAuthorFromName(name: string): Author | null {
		return this.staticApi.getAuthorFromName(name);
	}
	hasAuthor(name: string) {
		return Boolean(this.staticApi.getAuthorFromName(name));
	}
	getAuthors(): Author[] {
		return this.staticApi.getAuthors();
	}
	getSlug(pseudoSlug: string): string {
		return this.staticApi.getSlug(pseudoSlug) ?? pseudoSlug;
	}
}
