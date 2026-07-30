import type { ModCard } from '../services/formatter.ts';
import { existsSync, readJsonFileSync, writeJsonFileSync } from '../utils/files.ts';

const ModsCachePath = './cache/mods.json';
const PendingCachePath = './cache/update-queue.json';

/** This class is a Mod release manager. */
export class Cache {
	private mods = new Map<string, ModCard>();
	private pending: string[];
	constructor() {
		if(!existsSync('./cache')) Deno.mkdirSync('./cache');
		const mods = readJsonFileSync<ModCard[]>(ModsCachePath);
		this.pending = readJsonFileSync<string[]>(PendingCachePath);
		mods.forEach(mod => this.mods.set(mod.slug, mod));
	}
	getMods() {
		return [...this.mods.values()];
	}

	hasMod(slug: string) {
		return this.mods.has(slug);
	}
	/**
	 * Gets a mod by its slug.
	 *
	 * @param slug The mod slug.
	 * @returns The mod if it exists; otherwise, `null`.
	 */
	getMod(slug: string) {
		if (this.mods.has(slug)) return this.mods.get(slug)!;
		return null;
	}
	isUpdatedMod(slug: string, date: DateString) {
		const mod = this.getMod(slug);
		if (!mod) return true;
		return Date.parse(mod.dateModified) < Date.parse(date);
	}
	/**
	 * Updates a mod if its `dateModified` is more recent than the stored.
	 *
	 * @param mod The mod to try update
	 */
	updateMod(mod: ModCard) {
		if (this.hasMod(mod.slug) && !this.isUpdatedMod(mod.slug, mod.dateModified)) return;
		this.mods.set(mod.slug, mod);
		writeJsonFileSync(ModsCachePath, this.getMods());
	}
	/** Only check if has pending 🙃 */
	hasPending() {
		return this.pending.length > 0;
	}
	/**
	 * Removes and returns the next pending item.
	 *
	 * @returns The consumed item.
	 * @throws {Error} If there are no pending items.
	 */
	consumePending() {
		if (this.pending.length === 0) throw new Error('No pending items to consume');
		const item = this.pending.shift();
		writeJsonFileSync(PendingCachePath, this.pending);
		return item;
	}
	/**
	 * Adds an item to the pending queue.
	 *
	 * @param item The item to add.
	 */
	addPending(item: string): void {
		const index = this.pending.indexOf(item);

		if (index !== -1) this.pending.splice(index, 1);

		this.pending.push(item);
		writeJsonFileSync(PendingCachePath, this.pending);
	}
}
