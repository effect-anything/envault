export type EnvVariable = {
  readonly key: string;
  readonly value: string;
  readonly rawValue: string;
  readonly encrypted: boolean;
};

export type EnvFileInfo = {
  readonly path: string;
  readonly absolutePath: string;
  readonly variables: ReadonlyArray<EnvVariable>;
  readonly encrypted: boolean;
  readonly hasKeys: boolean;
};

export type EnvScanOptions = {
  readonly root: string;
  readonly decrypt?: boolean | undefined;
  readonly maxDepth?: number | undefined;
};

export type EnvFileRequest = {
  readonly root: string;
  readonly path: string;
  readonly decrypt?: boolean | undefined;
};

export type SetEnvVariableRequest = {
  readonly root: string;
  readonly path: string;
  readonly key: string;
  readonly value: string;
  readonly decrypt?: boolean | undefined;
  readonly encrypt?: boolean | undefined;
};

export type CreateEnvFileRequest = {
  readonly root: string;
  readonly path: string;
  readonly decrypt?: boolean | undefined;
};

export type DeleteEnvVariableRequest = {
  readonly root: string;
  readonly path: string;
  readonly key: string;
  readonly decrypt?: boolean | undefined;
};

export type WorkspaceKind = "single" | "pnpm" | "npm" | "moon" | "nx";

export type WorkspaceInfo = {
  readonly root: string;
  readonly kind: WorkspaceKind;
  readonly packageDirectories: ReadonlyArray<string>;
};
