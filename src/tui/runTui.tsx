/** @jsxImportSource @opentui/react */
import { CliRenderEvents, createCliRenderer } from "@opentui/core";
import { createRoot } from "@opentui/react";
import { Effect } from "effect";
import { EnvFileService } from "../env-file.ts";
import { detectWorkspace } from "../workspace.ts";
import { App } from "./App.tsx";

export type RunTuiOptions = {
  readonly root: string;
  readonly decrypt: boolean;
};

export const runTui = Effect.fn("tui.runTui")(function* ({ root, decrypt }: RunTuiOptions) {
  const envFiles = yield* EnvFileService;
  const renderer = yield* Effect.promise(() => createCliRenderer({ exitOnCtrlC: true }));
  const reactRoot = createRoot(renderer);

  const loadWorkspace = () => detectWorkspace(root);
  const loadEnvFiles = () => envFiles.scan({ root, decrypt, maxDepth: 8 });
  const setVariable = ({
    path,
    key,
    value,
    encrypt,
  }: {
    readonly path: string;
    readonly key: string;
    readonly value: string;
    readonly encrypt: boolean;
  }) => envFiles.setVariable({ root, path, key, value, decrypt, encrypt });
  const createFile = ({ path }: { readonly path: string }) =>
    envFiles.createFile({ root, path, decrypt });
  const deleteVariable = ({ path, key }: { readonly path: string; readonly key: string }) =>
    envFiles.deleteVariable({ root, path, key, decrypt });

  yield* Effect.acquireUseRelease(
    Effect.sync(() => {
      reactRoot.render(
        <App
          root={root}
          decrypt={decrypt}
          loadWorkspace={loadWorkspace}
          loadEnvFiles={loadEnvFiles}
          setVariable={setVariable}
          createFile={createFile}
          deleteVariable={deleteVariable}
        />,
      );
      return renderer;
    }),
    (liveRenderer) =>
      Effect.callback<void>((resume) => {
        if (liveRenderer.isDestroyed) {
          resume(Effect.void);
          return;
        }
        const onDestroy = () => resume(Effect.void);
        liveRenderer.once(CliRenderEvents.DESTROY, onDestroy);
        return Effect.sync(() => liveRenderer.off(CliRenderEvents.DESTROY, onDestroy));
      }),
    (liveRenderer) =>
      Effect.sync(() => {
        reactRoot.unmount();
        if (!liveRenderer.isDestroyed) liveRenderer.destroy();
      }),
  );
});
