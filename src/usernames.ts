// Telegram and GitHub usernames typed after a fixed «t.me/» / «github.com/» prefix (dummy login,
// profile GitHub editor).
export type UsernameKind = 'telegram' | 'github'

// A pasted link or @username is cut down to the username as it's entered.
const LINK_PREFIXES: Record<UsernameKind, RegExp> = {
  telegram: /^\s*(?:@|(?:https?:\/\/)?t\.me\/)/,
  github: /^\s*(?:@|(?:https?:\/\/)?(?:www\.)?github\.com\/)/,
}

// profile-service has the final say on the format; this only catches obvious typos before sending.
const USERNAMES: Record<UsernameKind, RegExp> = {
  telegram: /^[A-Za-z0-9_]{4,32}$/,
  github: /^[A-Za-z0-9-]+$/,
}

export const USERNAME_FORMAT_ERRORS: Record<UsernameKind, string> = {
  telegram: 'Только username — латинские буквы, цифры и _',
  github: 'Только username — латинские буквы, цифры и дефис',
}

export function toUsername(kind: UsernameKind, value: string): string {
  return value.replace(LINK_PREFIXES[kind], '').trim()
}

// A trailing "/" left from a pasted link is ignored.
export function isValidUsername(kind: UsernameKind, username: string): boolean {
  return USERNAMES[kind].test(username.replace(/\/$/, ''))
}

// The username of an https://t.me/<username> or https://github.com/<username> link, or '' without one.
export function usernameFromUrl(kind: UsernameKind, url: string | undefined): string {
  return url ? toUsername(kind, url).replace(/\/+$/, '') : ''
}
