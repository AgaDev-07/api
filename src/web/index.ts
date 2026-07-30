import type { DataBase } from '../database/index.ts';
import { ModCardPackType } from '../services/formatter.ts';

const PACK_TYPES: readonly ModCardPackType[] = [
	ModCardPackType.Addon,
	ModCardPackType.Script,
	ModCardPackType.SkinPack,
	ModCardPackType.Texture,
];

function Json(status: number, body: unknown) {
	return new Response(JSON.stringify(body), {
		status,
		headers: {
			'Content-Type': 'application/json',
		},
	});
}

const NO_CONTENT = () => new Response(null, { status: 204 });
const BAD_REQUEST = (error = 'Bad Request') => Json(400, { error });
const NOT_FOUND = (error = 'Not Found') => Json(404, { error });
const METHOD_NOT_ALLOWED = () => new Response(null, { status: 405, headers: { Allow: 'GET' } });
const INTERNAL_SERVER_ERROR = (error = 'Internal Server Error') => Json(500, { error });

const Ok = (json: unknown) => Json(200, json);

function isPackType(value: string): value is ModCardPackType {
	return PACK_TYPES.includes(value as ModCardPackType);
}

export default function (port: number, database: DataBase) {
	// @ts-ignore only add a port, no need add more parameters
	Deno.serve({ port }, req => {
		try {
			if (req.method !== 'GET') return METHOD_NOT_ALLOWED;
			const url = new URL(req.url);
			const pathnameList = url.pathname.split('/').filter(Boolean);
			if (pathnameList[0] !== 'v1') return NOT_FOUND();

			if (pathnameList[1] === 'packs')
				if (pathnameList[2] === 'type' && pathnameList.length === 4 && isPackType(pathnameList[3]))
					return Ok(database.cache.getMods().filter(m => m.packType === pathnameList[3])); // Faltan los query
				else if (pathnameList.length === 2) return Ok(database.cache.getMods());

			if (pathnameList[1] === 'pack' && pathnameList.length === 3)
				if (database.cache.hasMod(pathnameList[2])) return Ok(database.cache.getMod(pathnameList[2]));
				else return NOT_FOUND();
			if (pathnameList[1] === 'update' && pathnameList.length === 2)
				if (!database.cache.hasPending()) return NO_CONTENT();
				else return Ok(database.cache.consumePending());
			if (pathnameList[1] === 'authors' && pathnameList.length === 2) return Ok(database.getAuthors());
			if (pathnameList[1] === 'author' && pathnameList.length <= 4 && pathnameList.length >= 3)
				if (database.hasAuthor(pathnameList[2]))
					if (pathnameList.length === 4 && pathnameList[3] === 'packs')
						return Ok(database.cache.getMods().filter(m => m.authors.some(a => a.name === pathnameList[2])));
					else if (pathnameList.length === 3) return Ok(database.getAuthorFromName(pathnameList[2]));
					else return NOT_FOUND();

			return NOT_FOUND();
		} catch (err) {
			console.error(err);

			return INTERNAL_SERVER_ERROR();
		}
	});
}
