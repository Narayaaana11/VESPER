import { createServer } from "vite";

async function main() {
  const vite = await createServer({
    configFile: false,
    server: { middlewareMode: true },
  });

  try {
    const mod = await vite.ssrLoadModule("./tests/saas-production-acceptance.test.mjs");
    await mod.runProductionAcceptanceSuite();
  } finally {
    await vite.close();
    process.exit(0);
  }
}

main().then(() => process.exit(0)).catch((err) => {
  console.error("Execution failed:", err);
  process.exit(1);
});
