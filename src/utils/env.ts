for (const line of Deno.readTextFileSync('./.env').replace('\r', '').split('\n')) {
  const [key, ...valueParts] = line.split('=');
  const value = valueParts.join('=');
  Deno.env.set(key, value)
}
