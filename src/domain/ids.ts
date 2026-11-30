/** Lowercase letters and digits: safe in storage keys, file names and URLs. */
const ALPHABET = 'abcdefghijklmnopqrstuvwxyz0123456789'

/** A short random id, safe to use in storage keys and file names. */
export function uid(length = 10): string {
  const bytes = crypto.getRandomValues(new Uint8Array(length))
  let id = ''
  for (const byte of bytes) id += ALPHABET[byte % ALPHABET.length]
  return id
}

/** Accepts ids from this version and from v1 backups (8 characters). */
export const isId = (value: unknown): value is string =>
  typeof value === 'string' && /^[a-z0-9]{4,16}$/.test(value)

/**
 * Returns `candidate` if it is a valid id nobody has yet, otherwise a new one, and adds the
 * result to `taken`. Keeps ids unique across everything that shares the same `taken` set.
 */
export function claimId(candidate: unknown, taken: Set<string>): string {
  let id = isId(candidate) ? candidate : uid()
  while (taken.has(id)) id = uid()
  taken.add(id)
  return id
}
