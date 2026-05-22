#!/usr/bin/env bun
import { Effect } from "effect";
import { EnvFileService, EnvFileServiceLive } from "./env-file.ts";
import { runTui } from "./tui/runTui.tsx";
import { detectWorkspace } from "./workspace.ts";

const parseArgs = (argv: ReadonlyArray<string>) => {
  let root = process.cwd();
  let decrypt = false;
  let list = false;

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === "--root" && argv[index + 1] !== undefined) {
      root = argv[index + 1] ?? root;
      index += 1;
      continue;
    }
    if (arg === "--decrypt") {
      decrypt = true;
    }
    if (arg === "--list") {
      list = true;
    }
  }

  return { root, decrypt, list };
};

const listProgram = (options: ReturnType<typeof parseArgs>) =>
  Effect.gen(function* () {
    const workspace = yield* detectWorkspace(options.root);
    const envFileService = yield* EnvFileService;
    const envFiles = yield* envFileService.scan({
      root: workspace.root,
      decrypt: options.decrypt,
      maxDepth: 8,
    });

    console.log(`${workspace.kind} workspace: ${workspace.root}`);
    for (const envFile of envFiles) {
      const encrypted = envFile.encrypted ? " encrypted" : "";
      const keys = envFile.hasKeys ? " keys" : "";
      console.log(`${envFile.path} (${envFile.variables.length} variables${encrypted}${keys})`);
    }
  });

const options = parseArgs(process.argv.slice(2));
const program = (options.list ? listProgram(options) : runTui(options)).pipe(
  Effect.provide(EnvFileServiceLive),
);

Effect.runFork(program);
