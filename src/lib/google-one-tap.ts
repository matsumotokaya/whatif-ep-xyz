// Public web client already used by the BANALIST Supabase OAuth provider.
export const clientId = "475621609464-emp848lr70r0r3mnocdfhmkjl8mkjktl.apps.googleusercontent.com";
export const promptKey = "whatif.google.prompted";
export const scriptUrl = "https://accounts.google.com/gsi/client";

export function allowPrompt(origin: string, path: string) {
  return (
    origin === "https://whatif-ep.xyz" &&
    (/^\/works\/[\w-]+(?:\/[\w-]+)?$/.test(path) || path === "/about" || path === "/imagine")
  );
}

export function suppressOneTap() {
  try {
    sessionStorage.setItem(promptKey, "1");
  } catch {
    /* unavailable */
  }
}

export async function createNonce() {
  const raw = crypto.randomUUID();
  const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(raw));
  return {
    raw,
    hashed: Array.from(new Uint8Array(hash), (byte) => byte.toString(16).padStart(2, "0")).join(""),
  };
}
