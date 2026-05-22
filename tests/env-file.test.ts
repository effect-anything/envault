import { Effect } from "effect";
import { mkdtemp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { EnvFileService, EnvFileServiceLive, isEnvFileName } from "../src/env-file.ts";
import { detectWorkspace } from "../src/workspace.ts";

let root: string;

const runWithEnvFileService = <A, E>(
  use: (service: EnvFileService.Methods) => Effect.Effect<A, E>,
) =>
  Effect.runPromise(
    Effect.gen(function* () {
      const service = yield* EnvFileService;
      return yield* use(service);
    }).pipe(Effect.provide(EnvFileServiceLive)),
  );

beforeEach(async () => {
  root = await mkdtemp(path.join(tmpdir(), "envault-"));
});

afterEach(async () => {
  await rm(root, { force: true, recursive: true });
});

describe("isEnvFileName", () => {
  it("accepts dotenv files and rejects key/runtime files", () => {
    expect(isEnvFileName(".env")).toBe(true);
    expect(isEnvFileName(".env.production")).toBe(true);
    expect(isEnvFileName(".env.keys")).toBe(false);
    expect(isEnvFileName(".envrc")).toBe(false);
  });
});

describe("EnvFileService", () => {
  it("scans env files recursively while skipping dependency directories", async () => {
    await mkdir(path.join(root, "apps", "website"), { recursive: true });
    await mkdir(path.join(root, "node_modules", "pkg"), { recursive: true });
    await writeFile(path.join(root, ".env"), "ROOT_SECRET=one\n");
    await writeFile(
      path.join(root, "apps", "website", ".env.production"),
      "PUBLIC_URL=https://example.com\n",
    );
    await writeFile(path.join(root, "node_modules", "pkg", ".env"), "IGNORED=true\n");

    const files = await runWithEnvFileService((service) =>
      service.scan({ root, decrypt: false, maxDepth: 8 }),
    );

    expect(files.map((file) => file.path)).toEqual([".env", "apps/website/.env.production"]);
  });

  it("masks encrypted values unless decryption succeeds", async () => {
    await writeFile(path.join(root, ".env"), "TOKEN=encrypted:abc\nPLAIN=value\n");

    const file = await runWithEnvFileService((service) =>
      service.get({ root, path: ".env", decrypt: false }),
    );

    expect(file.encrypted).toBe(true);
    expect(file.variables).toContainEqual({
      key: "TOKEN",
      value: "***",
      rawValue: "encrypted:abc",
      encrypted: true,
    });
  });

  it("adds, updates, and deletes variables", async () => {
    const envPath = path.join(root, ".env");
    await writeFile(envPath, "A=1\n");

    await runWithEnvFileService((service) =>
      service.setVariable({ root, path: ".env", key: "B", value: "2" }),
    );
    await runWithEnvFileService((service) =>
      service.setVariable({ root, path: ".env", key: "A", value: "updated" }),
    );
    const afterSet = await readFile(envPath, "utf8");

    expect(afterSet).toContain("A=updated");
    expect(afterSet).toContain("B=2");

    const file = await runWithEnvFileService((service) =>
      service.deleteVariable({ root, path: ".env", key: "B" }),
    );

    expect(file.variables.map((variable) => variable.key)).toEqual(["A"]);
  });

  it("preserves comments, ordering, export prefix, and quote style when updating", async () => {
    const envPath = path.join(root, ".env");
    await writeFile(envPath, "# header\nA=1\nexport TOKEN='old value' # keep me\nZ=3\n");

    await runWithEnvFileService((service) =>
      service.setVariable({ root, path: ".env", key: "TOKEN", value: "new value" }),
    );

    await expect(readFile(envPath, "utf8")).resolves.toBe(
      "# header\nA=1\nexport TOKEN='new value' # keep me\nZ=3\n",
    );
  });

  it("creates new env files safely", async () => {
    const file = await runWithEnvFileService((service) =>
      service.createFile({ root, path: "apps/web/.env.local" }),
    );

    expect(file.path).toBe("apps/web/.env.local");
    await expect(readFile(path.join(root, "apps", "web", ".env.local"), "utf8")).resolves.toBe("");
  });

  it("writes encrypted dotenvx values and creates .env.keys", async () => {
    const envPath = path.join(root, ".env");
    await writeFile(envPath, "TOKEN=old\n");

    const file = await runWithEnvFileService((service) =>
      service.setVariable({ root, path: ".env", key: "TOKEN", value: "secret", encrypt: true }),
    );
    const content = await readFile(envPath, "utf8");

    expect(content).toContain("TOKEN=encrypted:");
    expect(file.encrypted).toBe(true);
    await expect(readFile(path.join(root, ".env.keys"), "utf8")).resolves.toContain(
      "DOTENV_PRIVATE_KEY",
    );
  });

  it("prevents path traversal outside the root", async () => {
    await expect(
      runWithEnvFileService((service) => service.get({ root, path: "../.env", decrypt: false })),
    ).rejects.toMatchObject({ _tag: "EnvFileError" });
  });
});

describe("detectWorkspace", () => {
  it("detects pnpm monorepo package directories", async () => {
    await mkdir(path.join(root, "apps", "website"), { recursive: true });
    await mkdir(path.join(root, "packages", "core"), { recursive: true });
    await writeFile(
      path.join(root, "pnpm-workspace.yaml"),
      "packages:\n  - apps/*\n  - packages/*\n",
    );

    const workspace = await Effect.runPromise(detectWorkspace(root));

    expect(workspace.kind).toBe("pnpm");
    expect(workspace.packageDirectories.map((directory) => path.relative(root, directory))).toEqual(
      ["apps/website", "packages/core"],
    );
  });
});
