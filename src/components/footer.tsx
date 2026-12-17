import Wordmark from "./wordmark";
import PresenterButton from "./demo/presenter-button";

export default function Footer() {
  return (
    <footer className="mt-16 bg-brand text-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-8 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col items-start gap-3">
          <Wordmark light />
          <PresenterButton />
        </div>
        <p className="text-sm text-white/85">
          Student concept project for the UTech AI in Business Symposium. Wellburger is a fictional brand.
        </p>
      </div>
    </footer>
  );
}
