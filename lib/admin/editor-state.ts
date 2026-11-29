export interface EditorState {
  status: "idle" | "error";
  message?: string;
}

export const initialEditorState: EditorState = { status: "idle" };
