import { cn } from "@/lib/utils";

/**
 * What Storbert is doing. "idle" breathes and blinks, "thinking" looks up with thought dots, "searching" sweeps a
 * magnifier, "found" perks up with sparkles, "celebrating" flaps under confetti, "lost" droops with a question mark.
 */
export type StorbertMood = "idle" | "thinking" | "searching" | "found" | "celebrating" | "lost";

/** His face as an icon, for menus and tabs: still, until his link is pointed at. */
export function StorbertIcon({ className }: { className?: string; strokeWidth?: number }) {
  return <Storbert face className={cn("storbert-still", className)} />;
}

const CONFETTI = [
  { x: 40, y: 60, color: "#f9a62f" },
  { x: 110, y: 20, color: "#63c04e" },
  { x: 330, y: 30, color: "#5aa5dc" },
  { x: 400, y: 70, color: "#f36f2a" },
  { x: 300, y: 10, color: "#ee4423" },
  { x: 60, y: 130, color: "#5aa5dc" },
  { x: 420, y: 170, color: "#63c04e" },
  { x: 350, y: 190, color: "#f9a62f" },
];

/**
 * Storbert, the stork from the Packstork logo, drawn in parts so he can move (the motion is in globals.css, under
 * "Storbert"). `face` crops to his head on the logo's blue tile; without it he stands full length.
 * He is decoration: whatever he is doing must also be said in words next to him.
 */
export function Storbert({ mood = "idle", face = false, className }: { mood?: StorbertMood; face?: boolean; className?: string }) {
  return (
    <svg
      viewBox={face ? "142 -14 318 318" : "-14 -34 490 604"}
      className={cn("storbert shrink-0", face && "rounded-[23%] bg-[#c4e2f6]", className)}
      data-mood={mood}
      aria-hidden
      focusable="false"
    >
      {face ? (
        <path transform="translate(292 236) scale(1.75)" d="M0 40A20 20 0 0 1 12 4A30 30 0 0 1 66 -6A24 24 0 0 1 104 14A16 16 0 0 1 104 40Z" fill="#ffffff" />
      ) : (
        <g fill="none" stroke="#ee4423" strokeWidth="9.5" strokeLinejoin="round" strokeLinecap="round">
          <path d="M142 366L132 560H164" />
          <path d="M184 358L240 420L214 520L246 530" />
        </g>
      )}
      <g className="storbert-body">
        <path d="M12 326C66 322 122 300 160 270C194 242 212 212 212 176V84H250V184C250 208 264 226 263 250C250 330 180 366 70 359C48 350 30 339 12 326Z" fill="#1d3f70" />
        <path d="M263 249C272 326 214 375 148 375C116 375 88 368 64 357C150 362 236 336 263 249Z" fill="#dcebf8" />
        <g className="storbert-wing">
          <path d="M58 344C110 340 166 312 204 282C214 318 200 344 168 354C130 366 90 362 58 344Z" fill="#24538f" />
          <path d="M38 334C96 330 154 304 200 270C206 306 192 330 162 340C120 352 74 350 38 334Z" fill="#2c65a8" />
          <path d="M18 324C80 324 142 298 194 256C200 288 186 312 156 322C112 334 58 336 18 324Z" fill="#5aa5dc" />
        </g>
        <g className="storbert-head">
          <g className="storbert-tuft">
            <path d="M206 54L172 22L198 74Z" fill="#f36f2a" />
            <path d="M198 70L150 56L196 90Z" fill="#63c04e" />
          </g>
          <circle cx="234" cy="80" r="42" fill="#1d3f70" />
          <path d="M274 62.5L448 128Q452 132 446 132L272 105.6Z" fill="#ee4423" />
          <path d="M430 126L296 92Q277 87 276 72" fill="none" stroke="#b92c12" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M195 66Q214 62 242 74" fill="none" stroke="#63c04e" strokeWidth="11" />
          <circle cx="250" cy="74" r="27" fill="#63c04e" />
          <circle cx="250" cy="74" r="19.5" fill="#ffffff" />
          <g className="storbert-gaze">
            <g className="storbert-pupil">
              <circle cx="255" cy="76" r="10" fill="#1d3f71" />
              <circle cx="258.5" cy="72.5" r="3" fill="#ffffff" />
            </g>
          </g>
          <circle className="storbert-lid" cx="250" cy="74" r="20" fill="#24538f" />
        </g>
        {/* The scarf sits over the neck's joint, so the head can turn without a seam. */}
        <path className="storbert-scarf" d="M212 168C168 172 148 142 106 146C78 149 62 162 34 154L48 179L28 198C70 206 92 186 118 188C154 192 174 212 214 202Z" fill="#f9a62f" />
        <path d="M205 162Q231 176 257 160V199Q231 214 205 202Z" fill="#f9a62f" />
        <path d="M205 184Q231 198 257 181V199Q231 214 205 202Z" fill="#dd8410" />
      </g>
      {mood === "thinking" ? (
        <g fill="#2c65a8">
          <circle className="storbert-dot" cx="318" cy="40" r="9" />
          <circle className="storbert-dot" cx="354" cy="26" r="12" />
          <circle className="storbert-dot" cx="400" cy="22" r="16" />
        </g>
      ) : null}
      {mood === "searching" ? (
        <g className="storbert-glass">
          <path d="M378 226L410 262" stroke="#dd8410" strokeWidth="16" strokeLinecap="round" />
          <circle cx="350" cy="194" r="38" fill="#ffffff" fillOpacity="0.75" stroke="#24538f" strokeWidth="11" />
          <path d="M328 184Q334 170 350 168" fill="none" stroke="#5aa5dc" strokeWidth="6" strokeLinecap="round" />
        </g>
      ) : null}
      {mood === "found" ? (
        <g fill="#f9a62f">
          <path className="storbert-spark" d="M340 6L348 30L372 38L348 46L340 70L332 46L308 38L332 30Z" />
          <path className="storbert-spark" d="M414 40L419 55L434 60L419 65L414 80L409 65L394 60L409 55Z" />
          <path className="storbert-spark" d="M372 168L378 185L395 191L378 197L372 214L366 197L349 191L366 185Z" />
        </g>
      ) : null}
      {mood === "celebrating"
        ? CONFETTI.map(({ x, y, color }, index) => (
            <rect key={index} className="storbert-confetti" style={{ "--i": index } as React.CSSProperties} x={x} y={y} width="14" height="20" rx="4" fill={color} />
          ))
        : null}
      {mood === "lost" ? (
        <g className="storbert-question">
          <path d="M340 26Q344 2 368 2Q394 4 394 28Q394 44 376 52Q368 56 368 70" fill="none" stroke="#2c65a8" strokeWidth="13" strokeLinecap="round" />
          <circle cx="368" cy="92" r="8.5" fill="#2c65a8" />
        </g>
      ) : null}
    </svg>
  );
}
