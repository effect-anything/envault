import { Data } from "effect";
import type { EditDraft } from "./types.ts";

export type Modal = Data.TaggedEnum<{
  None: {};
  Edit: { draft: EditDraft };
  CreateFile: { path: string };
  ConfirmDelete: { path: string; key: string };
  CommandPalette: { query: string; index: number };
  Help: {};
}>;

export const Modal = Data.taggedEnum<Modal>();

export const isModalOpen = (modal: Modal): boolean => modal._tag !== "None";
