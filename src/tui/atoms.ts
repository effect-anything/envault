import * as Atom from "effect/unstable/reactivity/Atom";
import path from "node:path";
import type { EnvFileInfo, EnvVariable, WorkspaceInfo } from "../domain.ts";
import { Modal } from "./modal.ts";
import type { EnvFileGroup, EnvTableRow, EnvVaultStats, FocusTarget } from "./types.ts";
import { matchesSearch, variableSearchText } from "./types.ts";

// ─── Core state ──────────────────────────────────────────────────────────────

export const rootAtom = Atom.make("");
export const decryptAtom = Atom.make(false);
export const workspaceAtom = Atom.make<WorkspaceInfo | undefined>(undefined);
export const envFilesAtom = Atom.make<ReadonlyArray<EnvFileInfo>>([]);
export const selectedPathAtom = Atom.make<string | undefined>(undefined);
export const selectedVariableKeyAtom = Atom.make<string | undefined>(undefined);
export const focusAtom = Atom.make<FocusTarget>("files");
export const previousFocusAtom = Atom.make<FocusTarget>("files");
export const queryAtom = Atom.make("");
export const busyAtom = Atom.make(false);
export const messageAtom = Atom.make<string | undefined>(undefined);

// ─── Modal state (tagged enum) ───────────────────────────────────────────────

export const modalAtom = Atom.make<Modal>(Modal.None());

// ─── Helpers ─────────────────────────────────────────────────────────────────

const envFileNamePattern = /(^|\/)\.env(?<suffix>(?:\.[^/]+)*)$/;

const envLabel = (filePath: string): string => {
  const name = path.basename(filePath);
  if (name === ".env") return "base";
  return name.slice(".env.".length).replaceAll(".", "/");
};

const groupLabel = (groupKey: string): string => (groupKey.length === 0 ? "root" : groupKey);

const groupKeyForFile = (filePath: string): string => {
  const match = envFileNamePattern.exec(filePath);
  if (match === null) return path.dirname(filePath) === "." ? "" : path.dirname(filePath);
  const prefix = filePath.slice(0, match.index);
  return prefix.endsWith("/") ? prefix.slice(0, -1) : prefix;
};

const variableState = (variable: EnvVariable | undefined): string => {
  if (variable === undefined) return "missing";
  return variable.encrypted ? "encrypted" : "plain";
};

// ─── Derived atoms ───────────────────────────────────────────────────────────

export const statsAtom = Atom.make((get): EnvVaultStats => {
  const files = get(envFilesAtom);
  return {
    files: files.length,
    variables: files.reduce((sum, file) => sum + file.variables.length, 0),
    encryptedFiles: files.filter((file) => file.encrypted).length,
    withKeys: files.filter((file) => file.hasKeys).length,
  };
});

export const visibleEnvFilesAtom = Atom.make((get) => {
  const query = get(queryAtom).trim().toLowerCase();
  const files = get(envFilesAtom);
  if (query.length === 0) return files;
  return files.filter((file) => {
    const text = [
      file.path,
      file.encrypted ? "encrypted" : "plain",
      file.hasKeys ? "keys" : "no-keys",
      file.variables.map(variableSearchText).join(" "),
    ]
      .join(" ")
      .toLowerCase();
    return matchesSearch(
      { text, path: file.path, state: file.encrypted ? "encrypted" : "plain" },
      query,
    );
  });
});

export const envFileGroupsAtom = Atom.make((get): ReadonlyArray<EnvFileGroup> => {
  const files = get(envFilesAtom);
  const groups = new Map<string, Array<EnvFileInfo>>();

  for (const file of files) {
    const key = groupKeyForFile(file.path);
    groups.set(key, [...(groups.get(key) ?? []), file]);
  }

  return [...groups.entries()]
    .map(([key, groupFiles]) => {
      const sortedFiles = [...groupFiles].sort((left, right) =>
        left.path.localeCompare(right.path),
      );
      return {
        key,
        label: groupLabel(key),
        files: sortedFiles,
        environments: sortedFiles.map((file) => ({
          id: file.path,
          label: envLabel(file.path),
          path: file.path,
          file,
        })),
      };
    })
    .sort((left, right) => left.label.localeCompare(right.label));
});

export const visibleEnvFileGroupsAtom = Atom.make((get) => {
  const query = get(queryAtom);
  const groups = get(envFileGroupsAtom);
  if (query.trim().length === 0) return groups;

  return groups.filter((group) =>
    matchesSearch(
      {
        text: [
          group.label,
          group.files.map((file) => file.path).join(" "),
          group.files.flatMap((file) => file.variables.map(variableSearchText)).join(" "),
        ].join(" "),
        path: group.files.map((file) => file.path).join(" "),
        env: group.environments.map((environment) => environment.label).join(" "),
      },
      query,
    ),
  );
});

export const selectedFileAtom = Atom.make((get) => {
  const selectedPath = get(selectedPathAtom);
  const environment = get(selectedEnvironmentAtom);
  const files = get(envFilesAtom);
  return environment?.file ?? files.find((file) => file.path === selectedPath) ?? files[0];
});

export const selectedGroupAtom = Atom.make((get) => {
  const selectedPath = get(selectedPathAtom);
  const visibleGroups = get(visibleEnvFileGroupsAtom);
  return (
    visibleGroups.find((group) => group.files.some((file) => file.path === selectedPath)) ??
    visibleGroups[0]
  );
});

export const selectedEnvironmentAtom = Atom.make((get) => {
  const selectedPath = get(selectedPathAtom);
  const group = get(selectedGroupAtom);
  return (
    group?.environments.find((environment) => environment.path === selectedPath) ??
    group?.environments[0]
  );
});

export const envTableRowsAtom = Atom.make((get): ReadonlyArray<EnvTableRow> => {
  const group = get(selectedGroupAtom);
  const query = get(queryAtom);
  if (group === undefined) return [];

  const keys = [
    ...new Set(group.files.flatMap((file) => file.variables.map((variable) => variable.key))),
  ].sort((left, right) => left.localeCompare(right));

  return keys
    .map((key) => {
      const cells = group.environments.map((environment) => ({
        environment,
        variable: environment.file.variables.find((variable) => variable.key === key),
      }));
      return {
        key,
        presentCount: cells.filter((cell) => cell.variable !== undefined).length,
        cells,
      };
    })
    .filter((row) =>
      matchesSearch(
        {
          text: [
            row.key,
            row.cells.map((cell) => cell.environment.label).join(" "),
            row.cells.map((cell) => cell.environment.path).join(" "),
            row.cells
              .map((cell) =>
                cell.variable === undefined ? "missing" : variableSearchText(cell.variable),
              )
              .join(" "),
          ].join(" "),
          key: row.key,
          value: row.cells
            .map((cell) => cell.variable?.value ?? cell.variable?.rawValue ?? "")
            .join(" "),
          env: row.cells.map((cell) => cell.environment.label).join(" "),
          path: row.cells.map((cell) => cell.environment.path).join(" "),
          state: row.cells.map((cell) => variableState(cell.variable)).join(" "),
        },
        query,
      ),
    );
});

export const visibleVariablesAtom = Atom.make((get) => {
  const file = get(selectedFileAtom);
  const query = get(queryAtom).trim().toLowerCase();
  const variables = file?.variables ?? [];
  if (query.length === 0) return variables;
  return variables.filter((variable) =>
    matchesSearch(
      {
        text: variableSearchText(variable),
        key: variable.key,
        value: `${variable.value} ${variable.rawValue}`,
        state: variable.encrypted ? "encrypted" : "plain",
      },
      query,
    ),
  );
});

export const selectedVariableAtom = Atom.make((get) => {
  const selectedKey = get(selectedVariableKeyAtom);
  const variables = get(visibleVariablesAtom);
  if (selectedKey !== undefined) return variables.find((variable) => variable.key === selectedKey);
  return variables[0];
});
