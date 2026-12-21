import { createRequire } from 'module';
const require = createRequire(import.meta.url);
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";

/**
 * The project lives in a folder containing an ampersand ("wedding & Event Invitation").
 * Next.js 16 spawns its type-generation step through the shell using the working
 * directory unquoted, which breaks on Windows when the path contains "&".
 *
 * Running the CLI through a temporary junction with a clean path keeps every
 * internal subprocess working, while the project itself stays exactly where it is.
 */
const projectRoot = process.cwd();
const runRoot = path.join(os.tmpdir(), "invitation-arts-app");
const nextBin = path.join(projectRoot, "node_modules", "next", "dist", "bin", "next");

try {
  if (fs.existsSync(runRoot)) {
    const stat = fs.lstatSync(runRoot);
    if (stat.isSymbolicLink() || stat.isDirectory()) {
      fs.rmSync(runRoot, { recursive: true, force: true });
    } else {
      fs.unlinkSync(runRoot);
    }
  }
} catch {
  // If the old link cannot be removed, reuse it.
}

try {
  if (!fs.existsSync(runRoot)) {
    fs.symlinkSync(projectRoot, runRoot, "junction");
  }
} catch {
  // Fall back to the real project directory.
}

const cwd = fs.existsSync(runRoot) ? runRoot : projectRoot;
const child = spawn(process.execPath, [nextBin, ...process.argv.slice(2)], {
  cwd,
  stdio: "inherit",
  env: {
    ...process.env,
    INVITATION_ARTS_PROJECT_ROOT: projectRoot,
    NEXT_TELEMETRY_DISABLED: "1",
  },
});

child.on("exit", (code, signal) => {
  if (signal) {
    process.kill(process.pid, signal);
    return;
  }
  process.exit(code ?? 0);
});
