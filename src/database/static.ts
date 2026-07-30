import { readJsonFileSync } from "../utils/files.ts";

export interface Author {
	curseforgeId?: Id;
	mcaId?: Id;
	name: string;
	githubUrl?: URLString;
	youtubeURL?: URLString;
}

export class StaticAPI {
	private curseforgeAuthors: Map<Id, Author> = new Map();
	private mcaAuthors: Map<Id, Author> = new Map();
	private slugs: Record<string, string> = {};
	constructor() {
		this.loadAuthors();
		this.loadSlugs()
	}
	private loadAuthors() {
		for (const author of readJsonFileSync<Author[]>('./static/authors.json')) {
			if (author.curseforgeId !== undefined) this.curseforgeAuthors.set(author.curseforgeId, author);
			if (author.mcaId !== undefined) this.mcaAuthors.set(author.mcaId, author);
		}
	}
	private loadSlugs(){
		this.slugs = readJsonFileSync('./static/slug.json', {})
	}
  reload(){
    this.curseforgeAuthors.clear()
    this.mcaAuthors.clear()
    this.loadAuthors()
    this.loadSlugs()
  }
	getCurseForgeAuthor(id: Id): Author | null {
		if (this.curseforgeAuthors.has(id)) return this.curseforgeAuthors.get(id)!;
		else return null;
	}
	getMCAAuthor(id: Id): Author | null {
		if (this.mcaAuthors.has(id)) return this.mcaAuthors.get(id)!;
		else return null;
	}
	getSlug(pseudoSlug: string): string | null {
		if(pseudoSlug in this.slugs) return this.slugs[pseudoSlug];
		return null;
	}
}
