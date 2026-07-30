import './src/utils/env.ts';
import { Scheduler } from './src/services/scheduler.ts';
import { CurseForgeAPI } from './src/providers/curseforge.ts';
import { Formatter } from './src/services/formatter.ts';
import { MCAApi } from './src/providers/mca.ts';
import { DataBase } from './src/database/index.ts';
import { StaticAPI } from './src/database/static.ts';
import { existsSync } from './src/utils/files.ts';
import server from './src/web/index.ts'

const scheduler = new Scheduler(1000 * 60 * 10);

const mcaAPI = new MCAApi();
const curseForgeAPI = new CurseForgeAPI(Deno.env.get('CURSEFORGE_KEY')!);

const staticApi = new StaticAPI();
const database = new DataBase(staticApi);
const formatter = new Formatter(database);

const getChangelog = (a: Id, b: Id) => curseForgeAPI.fetchChangelog(a, b);

scheduler.on('interval', async () => {
	if (existsSync('./static/reload')) {
		Deno.removeSync('./static/reload');
		staticApi.reload();
	}

	const mods = curseForgeAPI.fetchMods({ gameId: '78022', authorId: '129866893' });
	const packs = mcaAPI.fetchPacks();

	for (const mod of await mods) {
		const isUpdated = database.cache.isUpdatedMod(mod.slug, mod.dateModified);
		if (isUpdated) scheduler.emit('modUpdate', await formatter.parseMod(mod, getChangelog));
	}
	for (const pack of await packs) {
		const pseudoSlug = pack.name.toLowerCase().replace(/\s+/g, '-');
		const slug = database.getSlug(pseudoSlug);
		const isUpdated = database.cache.isUpdatedMod(slug, pack.versions[0]?.date);
		if (isUpdated) scheduler.emit('modUpdate', formatter.parsePack(pack));
	}
});

scheduler.on('modUpdate', mod => {
	database.cache.updateMod(mod);
	database.cache.addPending(mod.slug);

	scheduler.emit('log', `${mod.slug} is Updated`);
});

scheduler.on('start', () => {
	scheduler.emit('interval');
	scheduler.emit('log', `Server is starting`);
});

scheduler.start();
server(8080, database);