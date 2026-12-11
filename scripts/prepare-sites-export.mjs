/** Prepare a static Sites checkout without changing the Next.js server deployment. */
import {
  cpSync,
  lstatSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  realpathSync,
  renameSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { basename, dirname, isAbsolute, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = realpathSync(resolve(dirname(fileURLToPath(import.meta.url)), ".."));
const [targetArgument, projectId] = process.argv.slice(2);
if (!targetArgument || !projectId) {
  throw new Error("Usage: node scripts/prepare-sites-export.mjs CHECKOUT_PATH PROJECT_ID");
}
// Resolve symlinked parents even if the checkout does not yet exist.
function canonicalPath(path) {
  if (lstatSync(path, { throwIfNoEntry: false })) return realpathSync(path);
  return join(canonicalPath(dirname(path)), basename(path));
}

function containsPath(directory, path) {
  const entry = relative(directory, path);
  return entry !== ".." && !entry.startsWith(`..${sep}`) && !isAbsolute(entry);
}

const checkout = canonicalPath(resolve(targetArgument));
if (
  containsPath(checkout, root) ||
  (containsPath(root, checkout) && dirname(checkout) !== join(root, ".worktrees"))
) {
  throw new Error("Use a separate export checkout outside the source tree or under .worktrees/.");
}
const metadata = join(checkout, ".openai");
const manifestPath = join(metadata, "hosting.json");
const stageName = ".sites-export-in-progress";

function readDestinationManifest() {
  const metadataStat = lstatSync(metadata, { throwIfNoEntry: false });
  const manifestStat = lstatSync(manifestPath, { throwIfNoEntry: false });
  if ((metadataStat && !metadataStat.isDirectory()) || (manifestStat && !manifestStat.isFile())) {
    throw new Error("Site metadata must use a regular directory and file.");
  }
  const manifest = manifestStat ? JSON.parse(readFileSync(manifestPath, "utf8")) : {};
  if (manifestStat && manifest.project_id !== projectId) {
    throw new Error("The export checkout belongs to a different Site.");
  }
  if (
    !manifestStat &&
    readdirSync(checkout).some((name) => ![".git", ".openai", stageName].includes(name))
  ) {
    throw new Error("Choose an empty checkout or the existing export for this Site.");
  }
  return manifest;
}

const copied = [
  "app",
  "src",
  "public",
  "types",
  "tests",
  "e2e",
  "scripts",
  "package.json",
  "bun.lock",
  "tsconfig.json",
  "vitest.config.mts",
  ".oxlintrc.json",
  "playwright.config.ts",
  ".gitignore",
  ".prettierrc",
  ".prettierignore",
];
// Older export checkouts can still have these top-level configuration files.
const retired = [
  "tailwind.config.ts",
  "postcss.config.mjs",
  "vite.config.ts",
  "vitest.config.ts",
  "tsconfig.vitest.json",
  "eslint.config.mjs",
];

function prepareExport(target, manifest) {
  const serverProxyTest = join(root, "tests", "app", "proxy.test.ts");
  for (const name of copied) {
    cpSync(join(root, name), join(target, name), {
      recursive: true,
      filter: (file) => file !== serverProxyTest,
    });
  }
  // Webpack resolves an existing local node_modules checkout across directory boundaries.
  const packagePath = join(target, "package.json");
  const packageManifest = JSON.parse(readFileSync(packagePath, "utf8"));
  packageManifest.scripts.build = "next build --webpack";
  writeFileSync(packagePath, `${JSON.stringify(packageManifest, null, 2)}\n`);
  writeFileSync(
    join(target, "next.config.ts"),
    `import type { NextConfig } from "next";
// Static publication on Sites; the original server and nonce CSP remain in the source repository.
const config: NextConfig = { output: "export", reactCompiler: true, poweredByHeader: false, images: { unoptimized: true } };
export default config;
`
  );
  const layoutPath = join(target, "app", "layout.tsx");
  const layout = readFileSync(layoutPath, "utf8")
    .replace('import { headers } from "next/headers";\n', "")
    .replace(
      '  const nonce = (await headers()).get("x-nonce") ?? undefined;',
      "  const nonce = undefined; // Static hosting has no per-request nonce."
    );
  writeFileSync(layoutPath, layout);
  for (const name of ["manifest.ts", "sitemap.ts"]) {
    const metadataPath = join(target, "app", name);
    writeFileSync(
      metadataPath,
      `${readFileSync(metadataPath, "utf8")}\nexport const dynamic = "force-static";\n`
    );
  }
  mkdirSync(join(target, ".openai"));
  writeFileSync(
    join(target, ".openai", "hosting.json"),
    `${JSON.stringify({ ...manifest, project_id: projectId, static: { ...manifest.static, directory: "out" } }, null, 2)}\n`
  );
  writeFileSync(
    join(target, "README.md"),
    `# Kotikov — Sites publication\n\nStatic export of the Next.js portfolio. Run \`bun run build\` to generate \`out/\`.\n\nThe source server deployment retains its per-request nonce and proxy. This static checkout omits the request-only proxy and uses unoptimized local images.\n`
  );
}

// Build the complete replacement before touching the current export. Replacing
// whole managed directories also drops files deleted upstream without following links.
mkdirSync(checkout, { recursive: true });
const stage = join(checkout, stageName);
mkdirSync(stage); // Exclusive so simultaneous runs cannot replace one another's files.
const backup = join(stage, ".previous");
const previous = [];
const installed = [];
let cleanup = true;
try {
  const manifest = readDestinationManifest();
  prepareExport(stage, manifest);
  mkdirSync(join(backup, ".openai"), { recursive: true });
  mkdirSync(metadata, { recursive: true });
  const managed = [
    ...copied,
    "next.config.ts",
    "README.md",
    join(".openai", "hosting.json"),
    ...retired,
  ];
  for (const name of managed) {
    const destination = join(checkout, name);
    if (lstatSync(destination, { throwIfNoEntry: false })) {
      renameSync(destination, join(backup, name));
      previous.push(name);
    }
    if (!retired.includes(name)) {
      renameSync(join(stage, name), destination);
      installed.push(name);
    }
  }
} catch (error) {
  // Keep the backup available if restoring the checkout itself fails.
  cleanup = false;
  for (const name of installed.reverse()) rmSync(join(checkout, name), { recursive: true });
  for (const name of previous.reverse()) renameSync(join(backup, name), join(checkout, name));
  cleanup = true;
  throw error;
} finally {
  if (cleanup) rmSync(stage, { recursive: true });
}
console.log(`Sites source prepared at ${checkout}`);
