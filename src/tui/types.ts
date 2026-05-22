import type { Effect } from "effect";
import type { EnvFileError } from "../env-file.ts";
import type { EnvFileInfo, EnvVariable, WorkspaceInfo } from "../domain.ts";

export type EnvEnvironment = {
  readonly id: string;
  readonly label: string;
  readonly path: string;
  readonly file: EnvFileInfo;
};

export type EnvFileGroup = {
  readonly key: string;
  readonly label: string;
  readonly files: ReadonlyArray<EnvFileInfo>;
  readonly environments: ReadonlyArray<EnvEnvironment>;
};

export type EnvTableCell = {
  readonly environment: EnvEnvironment;
  readonly variable: EnvVariable | undefined;
};

export type EnvTableRow = {
  readonly key: string;
  readonly presentCount: number;
  readonly cells: ReadonlyArray<EnvTableCell>;
};

export type FocusTarget =
  | "filter"
  | "files"
  | "variables"
  | "edit-key"
  | "edit-value"
  | "file-path";

export type EditMode = "add" | "update";

export type EditDraft = {
  readonly mode: EditMode;
  readonly key: string;
  readonly value: string;
  readonly encrypt: boolean;
};

export type ConfirmDelete = {
  readonly path: string;
  readonly key: string;
};

export type AppCommand = {
  readonly id: string;
  readonly title: string;
  readonly shortcut?: string | undefined;
  readonly section?: string | undefined;
  readonly disabledReason?: string | undefined;
  readonly run: () => void;
};

export type AppProps = {
  readonly root: string;
  readonly decrypt: boolean;
  readonly loadWorkspace: () => Effect.Effect<WorkspaceInfo, EnvFileError>;
  readonly loadEnvFiles: () => Effect.Effect<ReadonlyArray<EnvFileInfo>, EnvFileError>;
  readonly setVariable: (request: {
    readonly path: string;
    readonly key: string;
    readonly value: string;
    readonly encrypt: boolean;
  }) => Effect.Effect<EnvFileInfo, EnvFileError>;
  readonly createFile: (request: {
    readonly path: string;
  }) => Effect.Effect<EnvFileInfo, EnvFileError>;
  readonly deleteVariable: (request: {
    readonly path: string;
    readonly key: string;
  }) => Effect.Effect<EnvFileInfo, EnvFileError>;
};

export type EnvVaultStats = {
  readonly files: number;
  readonly variables: number;
  readonly encryptedFiles: number;
  readonly withKeys: number;
};

export const variableSearchText = (variable: EnvVariable): string =>
  [variable.key, variable.value, variable.rawValue, variable.encrypted ? "encrypted" : "plain"]
    .join(" ")
    .toLowerCase();

type SearchFields = {
  readonly text: string;
  readonly path?: string | undefined;
  readonly key?: string | undefined;
  readonly value?: string | undefined;
  readonly env?: string | undefined;
  readonly state?: string | undefined;
};

const searchable = (value: string | undefined): string => value?.toLowerCase() ?? "";

export const searchTokens = (query: string): ReadonlyArray<string> =>
  query
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .filter((token) => token.length > 0);

export const matchesSearch = (fields: SearchFields, query: string): boolean => {
  const tokens = searchTokens(query);
  if (tokens.length === 0) return true;

  const text = searchable(fields.text);
  return tokens.every((token) => {
    const separator = token.indexOf(":");
    if (separator > 0) {
      const field = token.slice(0, separator) as keyof Omit<SearchFields, "text">;
      const value = token.slice(separator + 1);
      if (["path", "key", "value", "env", "state"].includes(field)) {
        return searchable(fields[field]).includes(value);
      }
    }
    return text.includes(token);
  });
};
