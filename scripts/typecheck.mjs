// Typecheck the extension with the host-provided packages resolved from the pi
// installation that will load it. Nothing is installed or copied: this only
// feeds TypeScript the same declarations jiti aliases at runtime.
//
// Resolution order for the host packages:
//   1. $PI_MANAGED_INSTALL_ROOT/releases/<current-version>/node_modules
//   2. $PI_CODING_AGENT_DIR/../install/releases/<current-version>/node_modules
//   3. require.resolve() from this directory (for a global pi install)
//   4. <agent-dir>/npm/node_modules (the pi package cache)

import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { homedir } from "node:os";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const ts = require("typescript");

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const hostPackages = [
  "@earendil-works/pi-coding-agent",
  "@earendil-works/pi-tui",
  "typebox",
];

function packageDir(nodeModulesDir, name) {
  const dir = join(nodeModulesDir, ...name.split("/"));
  return existsSync(join(dir, "package.json")) ? dir : undefined;
}

function managedInstallCandidates() {
  const candidates = [];
  const agentDir = process.env.PI_CODING_AGENT_DIR ?? join(homedir(), ".pi", "agent");
  const installRoot = process.env.PI_MANAGED_INSTALL_ROOT ?? join(agentDir, "install");
  const versionFile = join(installRoot, "current-version");

  if (existsSync(versionFile)) {
    const version = readFileSync(versionFile, "utf8").trim();
    candidates.push(join(installRoot, "releases", version, "node_modules"));
  }

  // Local checkout layout: <repo>/packages/coding-agent, so the host packages
  // live under <repo>/packages/<name>/dist after a workspace build.
  candidates.push(join(agentDir, "npm", "node_modules"));
  return candidates;
}

function resolveHostPackages() {
  const paths = {};

  for (const name of hostPackages) {
    let dir;

    try {
      dir = dirname(require.resolve(`${name}/package.json`));
    } catch {
      // Not installed anywhere Node can see it; fall through to known layouts.
    }

    if (!dir) {
      for (const nodeModulesDir of managedInstallCandidates()) {
        dir = packageDir(nodeModulesDir, name);
        if (dir) break;
      }
    }

    if (!dir) {
      console.error(
        `Could not find host package "${name}". Install pi, or set PI_MANAGED_INSTALL_ROOT / PI_CODING_AGENT_DIR.`,
      );
      process.exit(2);
    }

    paths[name] = [dir];
    paths[`${name}/*`] = [join(dir, "*")];
  }

  return paths;
}

const configPath = join(root, "tsconfig.json");
const config = ts.readConfigFile(configPath, ts.sys.readFile);
if (config.error) {
  console.error(ts.formatDiagnosticsWithColorAndContext([config.error], diagnosticsHost()));
  process.exit(1);
}

const parsed = ts.parseJsonConfigFileContent(
  {
    ...config.config,
    compilerOptions: {
      ...config.config.compilerOptions,
      paths: resolveHostPackages(),
    },
  },
  ts.sys,
  root,
);

const program = ts.createProgram(parsed.fileNames, parsed.options);
const diagnostics = ts.getPreEmitDiagnostics(program);

if (diagnostics.length > 0) {
  console.error(ts.formatDiagnosticsWithColorAndContext(diagnostics, diagnosticsHost()));
  process.exit(1);
}

console.log(`Typecheck passed (${parsed.fileNames.length} files).`);

function diagnosticsHost() {
  return {
    getCanonicalFileName: (fileName) => fileName,
    getCurrentDirectory: () => root,
    getNewLine: () => "\n",
  };
}
