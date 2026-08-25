if (Deno.statSync('./.env').isFile)
	for (const line of Deno.readTextFileSync('./.env').replace('\r', '').split('\n').filter(Boolean)) {
		const [key, ...valueParts] = line.split('=');
		if (!key) continue;
		const value = valueParts.join('=');
		Deno.env.set(key, value);
	}
