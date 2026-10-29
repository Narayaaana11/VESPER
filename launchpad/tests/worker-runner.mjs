import { createServer } from "vite";

async function main() {
  const action = process.argv[2];
  const payload = JSON.parse(process.argv[3] || "{}");

  const vite = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, ws: false },
    appType: "custom",
  });

  try {
    const { db } = await vite.ssrLoadModule("./src/server/db.ts");
    const { authEngine } = await vite.ssrLoadModule("./src/server/auth-engine.ts");

    if (action === "consume-quota") {
      const { userId, tokens } = payload;
      const res = await db.consumeTokenQuotaAtomic(userId, tokens);
      process.send?.({
        success: res.success,
        remainingTokens: res.remainingTokens,
        error: res.error,
      });
    } else if (action === "consume-pairing") {
      const { code, machineId } = payload;
      const pairedUserId = await authEngine.consumePairingCodeAsync(code, machineId);
      process.send?.({ success: Boolean(pairedUserId), userId: pairedUserId });
    } else {
      process.send?.({ error: "Unknown action" });
    }
  } catch (err) {
    process.send?.({ error: err.message });
  } finally {
    await vite.close();
    process.exit(0);
  }
}

main().catch((err) => {
  process.send?.({ error: err.message });
  process.exit(1);
});
