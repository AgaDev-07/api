export function existsSync(path: string | URL): boolean {
  try {
    Deno.statSync(path);
    return true;
  } catch (error) {
    if (error instanceof Deno.errors.NotFound) {
      return false;
    }
    throw error;
  }
}

export function readJsonFileSync<T extends Array<unknown>>(path: string | URL, defaultValue?: T): T;
export function readJsonFileSync<T>(path: string | URL, defaultValue: T): T;
export function readJsonFileSync<T>(path: string | URL, defaultValue = [] as T): T {
  if(!existsSync(path)) return defaultValue;
  const data = Deno.readTextFileSync(path);
  return JSON.parse(data);
}
interface WriteJsonFileOptions<T> extends Deno.WriteFileOptions {
   replacer?<K extends keyof T, R>(this: T, key: K, value: T[K]): R;
   space?: string | number
}

export function writeJsonFileSync<T>(path: string | URL, object: T, options?: WriteJsonFileOptions<T>){
  const json = JSON.stringify(object, options?.replacer as any, options?.space);
  Deno.writeTextFile(path, json, options);
}