import PresenterNotes from "@/components/demo/presenter-notes";

export const metadata = { title: "Presenter notes" };

// Opened by Presenter mode in its own window. Keep it off the shared screen.
export default function PresenterNotesPage() {
  return <PresenterNotes />;
}
