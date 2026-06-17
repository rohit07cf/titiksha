import { ButtonLink } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center px-5 py-32 text-center">
      <span className="text-5xl animate-breathe">🌙</span>
      <h1 className="mt-7 text-balance text-4xl">This page wandered off.</h1>
      <p className="mt-4 text-pretty text-lg leading-relaxed text-brown-soft">
        No harm done. Let&apos;s walk you back somewhere warm and familiar.
      </p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <ButtonLink href="/" variant="primary" size="lg">
          Back home
        </ButtonLink>
        <ButtonLink href="/blog" variant="soft" size="lg">
          To the library
        </ButtonLink>
      </div>
    </div>
  );
}
