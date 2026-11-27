export async function sendVerificationEmailStub({
  to,
  url,
  purpose,
}: {
  to: string;
  url: string;
  purpose: string;
}) {
  if (process.env.NODE_ENV !== "development") {
    throw new Error("Email delivery is not configured for this environment.");
  }

  console.info(`[email stub] ${purpose} for ${to}: ${url}`);
}
