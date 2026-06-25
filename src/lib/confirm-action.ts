export type ConfirmActionOptions = {
  title: string;
  description?: string;
  confirmLabel?: string;
};

export function confirmDestructiveAction({
  title,
  description = "Это действие нельзя отменить.",
  confirmLabel = "Удалить",
}: ConfirmActionOptions) {
  if (typeof window === "undefined") return false;
  return window.confirm(`${title}\n\n${description}\n\n${confirmLabel}?`);
}
