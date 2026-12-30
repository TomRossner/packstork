import { ExternalLink } from "lucide-react";

/** Text people or Storbert wrote, with its web addresses made into links. */
export function LinkedText({ children }: { children: string }) {
  return children.split(/(https?:\/\/[^\s<>"]*[^\s<>".,;:!?)\]])/g).map((part, index) =>
    // The odd parts are the addresses the pattern caught.
    index % 2 === 1 ? (
      <a key={index} href={part} target="_blank" rel="noopener noreferrer" className="text-primary [overflow-wrap:anywhere] hover:underline">
        <bdi dir="ltr">
          {part.slice(0, -1)}
          {/* The last letter holds on to the icon, so it never wraps to a line of its own. */}
          <span className="whitespace-nowrap">
            {part.slice(-1)}
            <ExternalLink className="ms-1 inline size-3.5 align-[-0.125em]" aria-hidden />
          </span>
        </bdi>
      </a>
    ) : (
      part
    ),
  );
}
