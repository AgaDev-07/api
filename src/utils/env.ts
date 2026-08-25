try {
	const stat = Deno.statSync('./.env');

	if (stat.isFile) {
		for (const line of Deno.readTextFileSync('./.env').split(/\r?\n/).filter(Boolean)) {
			const [key, ...valueParts] = line.split('=');
			if (!key) continue;

			Deno.env.set(key.trim(), valueParts.join('=').trim());
		}
	}
} catch {
	// .env no existe
}