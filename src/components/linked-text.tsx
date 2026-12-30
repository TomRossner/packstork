/** Text people or Storbert wrote, with its web addresses made into links. */
export function LinkedText({ children }: { children: string }) {
  return children.split(/(https?:\/\/[^\s<>"]*[^\s<>".,;:!?)\]])/g).map((part, index) =>
    // The odd parts are the addresses the pattern caught.
    index % 2 === 1 ? (
      <a key={index} href={part} target="_blank" rel="noopener noreferrer" className="text-primary [overflow-wrap:anywhere] hover:underline">
        <bdi>{part.replace(/^https?:\/\/(www\.)?/, "")}</bdi>
      </a>
    ) : (
      part
    ),
  );
}
