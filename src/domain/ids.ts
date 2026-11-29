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
