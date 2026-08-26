import './src/utils/env.ts';
import { Scheduler } from './src/services/scheduler.ts';
import { CurseForgeAPI } from './src/providers/curseforge.ts';
import { Formatter } from './src/services/formatter.ts';
import { MCAApi } from './src/providers/mca.ts';
import server from './src/web/index.ts'
import { getSlug, isUpdatedPack, updatePack } from "./src/database/db.ts";

const scheduler = new Scheduler(1000 * 60 * 10);

const mcaAPI = new MCAApi();
const curseForgeAPI = new CurseForgeAPI(Deno.env.get('CURSEFORGE_KEY')!);
const getChangelog = (a: Id, b: Id) => curseForgeAPI.fetchChangelog(a, b);

scheduler.on('interval', async () => {
	const mods = curseForgeAPI.fetchMods({ gameId: '78022', authorId: '129866893' });
	const packs = mcaAPI.fetchPacks();

	for (const mod of await mods) {
		const isUpdated = await isUpdatedPack(mod.slug, mod.dateModified);
		if (isUpdated) scheduler.emit('modUpdate', await Formatter.parseMod(mod, getChangelog));
	}
	for (const pack of await packs) {
		const pseudoSlug = pack.name.toLowerCase().replace(/\s+/g, '-');
		const slug = getSlug(pseudoSlug);
		const isUpdated = await isUpdatedPack(slug, pack.versions[0]?.date);
		if (isUpdated) updatePack(await Formatter.parsePack(pack));
	}
});

scheduler.on('start', () => {
	scheduler.emit('interval');
	scheduler.emit('log', `Server is starting`);
});

scheduler.start();
server(8080);