/** Shown instead of a page the signed-in person has no permission to use. The API refuses it too. */
export default function NoAccess({ what }: { what: string }) {
  return (
    <p role="alert" className="rounded-xl border border-line bg-surface p-4">
      You do not have permission to {what}. If you need it, ask the person who manages staff accounts.
    </p>
  );
}
