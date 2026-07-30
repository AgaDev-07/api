import type { Author, StaticAPI } from '../database/static.ts';
import { Cache } from './cache.ts';

export class DataBase {
	cache = new Cache();
	constructor(private staticApi: StaticAPI) {}
	getAuthor(id: Id): Author | null {
		if (id < 10) return this.staticApi.getMCAAuthor(id);
		return this.staticApi.getCurseForgeAuthor(id);
	}
	getSlug(pseudoSlug: string): string {
		return this.staticApi.getSlug(pseudoSlug) ?? pseudoSlug;
	}
}
