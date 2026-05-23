/**
 * Orchestration entry — run full pipeline via: npm run run:all
 */
import { spawn } from "child_process";
import path from "path";

const steps = ["import", "transform", "seed", "export"] as const;

function runScript(script: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const scriptPath = path.join(__dirname, "scripts", `${script}.ts`);
    const child = spawn(
      "npx",
      ["ts-node", scriptPath],
      { stdio: "inherit", shell: true, cwd: process.cwd() }
    );

    child.on("close", (code: number | null) => {
      if (code === 0) resolve();
      else reject(new Error(`${script} exited with code ${code}`));
    });
  });
}

async function main(): Promise<void> {
  for (const step of steps) {
    console.log(`\n--- Running ${step} ---\n`);
    await runScript(step);
  }
  console.log("\nPipeline complete.");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
