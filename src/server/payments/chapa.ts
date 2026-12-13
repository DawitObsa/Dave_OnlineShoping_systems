const chapaApiBase = "https://api.chapa.co/v1";

function secretKey() {
  const value = process.env.CHAPA_SECRET_KEY?.trim();
  if (!value) throw new Error("Chapa is not configured");
  return value;
}

async function chapaRequest(path: string, init: RequestInit) {
  const response = await fetch(`${chapaApiBase}${path}`, { ...init, headers: { Authorization: `Bearer ${secretKey()}`, "Content-Type": "application/json", ...(init.headers ?? {}) }, cache: "no-store" });
  const body = await response.json().catch(() => null) as { status?: string; message?: string; data?: unknown } | null;
  if (!response.ok) throw new Error(`Chapa request failed: ${body?.message ?? response.status}`);
  return body;
}

export async function initializeChapaPayment(input: { amountEtb: number; email: string; firstName: string; lastName?: string; txRef: string; callbackUrl: string; returnUrl: string }) {
  return chapaRequest("/transaction/initialize", { method: "POST", body: JSON.stringify({ amount: String(input.amountEtb), currency: "ETB", email: input.email, first_name: input.firstName, last_name: input.lastName ?? "", tx_ref: input.txRef, callback_url: input.callbackUrl, return_url: input.returnUrl }) });
}

export async function verifyChapaPayment(txRef: string) {
  return chapaRequest(`/transaction/verify/${encodeURIComponent(txRef)}`, { method: "GET" });
}
