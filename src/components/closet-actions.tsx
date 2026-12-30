"use client";

import { Camera, ListChecks, Plus } from "lucide-react";
import { createContext, useContext, useState } from "react";
import { ClosetAddButton } from "@/components/closet-item";
import { ClosetSeveral, type AddWay, type OwnedItem } from "@/components/closet-several";
import { Button } from "@/components/ui/button";
import { useT } from "@/i18n/client";

const Several = createContext<{ photos: boolean; open: (way: AddWay) => void }>({ photos: false, open: () => {} });

/**
 * Holds the dialog for adding several items, for the buttons inside it to open. It sits around the whole
 * page because the empty closet's buttons go away as soon as the first items are saved.
 */
export function ClosetSeveralProvider({ photos, owned, children }: { photos: boolean; owned: OwnedItem[]; children: React.ReactNode }) {
  const [way, setWay] = useState<AddWay | null>(null);
  return (
    <Several.Provider value={{ photos, open: setWay }}>
      {children}
      <ClosetSeveral way={way} onWayChange={setWay} photos={photos} owned={owned} />
    </Several.Provider>
  );
}

/** The closet's buttons: one item with its own photo, or several at once. */
export function ClosetActions() {
  const t = useT("closet");
  const { photos, open } = useContext(Several);
  return (
    <>
      <ClosetAddButton />
      <Button type="button" variant="cta" className="w-full shrink-0 max-sm:order-first sm:w-fit" onClick={() => open(photos ? "photo" : "basics")}>
        <Plus />
        {t("several.button")}
      </Button>
    </>
  );
}

/** The two quick ways to fill an empty closet. */
export function ClosetStart() {
  const t = useT("closet");
  const { photos, open } = useContext(Several);
  return (
    <>
      {photos ? (
        <Button type="button" onClick={() => open("photo")}>
          <Camera />
          {t("several.photoTab")}
        </Button>
      ) : null}
      <Button type="button" variant={photos ? "outline" : "default"} onClick={() => open("basics")}>
        <ListChecks />
        {t("several.basicsTab")}
      </Button>
    </>
  );
}
