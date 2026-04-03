export interface RedeemResult {
  success: boolean;
  message: string;
  hints: number;
  master: boolean;
}

export async function redeemCode(code: string): Promise<RedeemResult> {
  const normalized = code.toUpperCase().trim();
  if (!normalized) {
    return { success: false, message: "Please enter a code.", hints: 0, master: false };
  }

  try {
    const res = await fetch("/api/redeem", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: normalized }),
    });
    const data = await res.json();

    if (data.ok) {
      return {
        success: true,
        message: data.message,
        hints: data.hints ?? 0,
        master: data.master ?? false,
      };
    }

    return { success: false, message: data.error || "Invalid code.", hints: 0, master: false };
  } catch {
    return { success: false, message: "Something went wrong. Try again.", hints: 0, master: false };
  }
}
