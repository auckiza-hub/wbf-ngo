// Server modules only. Never expose database or storage credentials to clients.
export const config = process.env as Record<string, string>;
