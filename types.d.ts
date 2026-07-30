type Id = number;
type URLString = `https://${string}`;
type PartialURLString = URLString | `/${string}`;
type ReferenceURLString = {$ref: PartialURLString};
type DateString = `${number}-${number}-${number}T${number}:${number}:${number}.${number}Z`;
type VersionString = `${number}.${number}` | `${number}.${number}.${number}`;
type FileNameString = `${string}.${string}`;
type WithId<T> = { id: Id } & T
