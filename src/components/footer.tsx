import Wordmark from "./wordmark";

export default function Footer() {
  return (
    <footer className="mt-16 bg-brand text-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-8 sm:flex-row sm:items-center sm:justify-between">
        <Wordmark light />
        <p className="text-sm text-white/85">
          Student concept project for the UTech AI in Business Symposium. JamWendy Burgers is a fictional brand.
        </p>
      </div>
    </footer>
  );
}
