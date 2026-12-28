/** The web searches one run may still make. Shared by everything in the run, so side-by-side agents can't overspend. */
export type SearchBudget = {
  /** Searches left when it was made or since: zero means don't offer search at all. */
  left: () => number;
  used: () => number;
  /** Takes one search. False when there are none left, for this person or for everyone. */
  take: () => Promise<boolean>;
};

/** A budget of `limit` searches, each also taken from a shared allowance by `takeShared`. */
export function searchBudget(limit: number, takeShared: () => Promise<boolean> = async () => true): SearchBudget {
  let left = Math.max(0, limit);
  let used = 0;
  return {
    left: () => left,
    used: () => used,
    take: async () => {
      if (left <= 0) return false;
      // Counted before waiting, so searches made at the same moment each take their own.
      left -= 1;
      if (!(await takeShared())) {
        left = 0;
        return false;
      }
      used += 1;
      return true;
    },
  };
}
