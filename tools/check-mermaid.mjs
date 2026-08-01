import { spawnSync } from "node:child_process";
import { mkdtempSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, join, resolve } from "node:path";

const diagramRoot = resolve("docs/architecture/diagrams");
const cli = resolve("node_modules/@mermaid-js/mermaid-cli/src/cli.js");
const outputRoot = mkdtempSync(join(tmpdir(), "topd-mermaid-"));

try {
  const diagrams = readdirSync(diagramRoot)
    .filter((name) => name.endsWith(".mmd"))
    .sort();

  if (diagrams.length === 0) {
    throw new Error(`No Mermaid sources found under ${diagramRoot}`);
  }

  for (const diagram of diagrams) {
    const input = join(diagramRoot, diagram);
    const output = join(outputRoot, `${basename(diagram, ".mmd")}.svg`);
    const result = spawnSync(process.execPath, [cli, "-i", input, "-o", output, "--quiet"], {
      encoding: "utf8",
      stdio: "pipe",
    });
    if (result.status !== 0) {
      process.stderr.write(result.stdout ?? "");
      process.stderr.write(result.stderr ?? "");
      throw new Error(`Mermaid validation failed: ${diagram}`);
    }
    process.stdout.write(`validated ${diagram}\n`);
  }
} finally {
  rmSync(outputRoot, { recursive: true, force: true });
}
