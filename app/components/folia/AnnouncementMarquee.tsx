// Shown when the `announcement` metaobject type is undefined or empty.
const ANNOUNCEMENTS_FALLBACK = [
  'TÜM SİPARİŞLERDE ÜCRETSİZ KARGO',
  '4.97 / 5 PUAN',
  '3–5 İŞ GÜNÜ İÇİNDE TESLİMAT',
];

export function AnnouncementMarquee({
  announcements,
}: {
  announcements?: string[];
}) {
  const messages = announcements?.length
    ? announcements
    : ANNOUNCEMENTS_FALLBACK;
  // The marquee animates translateX(0 → -50%), so the track must be two
  // identical halves and each half must be wider than the viewport. Repeat the
  // messages enough times that one half stays wide regardless of how many
  // messages the merchant entered (2 short messages would otherwise leave a gap).
  // Each half must be wider than the widest viewport so the loop never shows a
  // gap on the right (which looked like a reset). ~24 short items per half.
  const perHalf = Math.max(8, Math.ceil(24 / messages.length));
  const half = Array.from({length: perHalf}).flatMap((_, i) =>
    messages.map((msg, j) => ({msg, k: `${i}-${j}`})),
  );
  // Keep a constant pixels-per-second speed no matter how many messages the
  // merchant adds or how long they are. Estimate the half-track width from the
  // text (pure compute — no DOM measurement) so the speed is right on the very
  // first paint and every re-render.
  const APPROX_CHAR_PX = 7; // ~px per character at this font/size
  const ITEM_PADDING_PX = 80; // px-8 both sides + bullet/gap
  const MARQUEE_SPEED = 40; // px per second (lower = slower)
  const halfWidthPx = half.reduce(
    (w, {msg}) => w + msg.length * APPROX_CHAR_PX + ITEM_PADDING_PX,
    0,
  );
  const marqueeDuration = `${Math.round(halfWidthPx / MARQUEE_SPEED)}s`;

  return (
    <div className="overflow-hidden bg-[#181818] text-white/90">
      <div
        className="flex w-max animate-[folia-marquee_34s_linear_infinite] whitespace-nowrap py-2.5 font-sans text-[10px] tracking-[0.16em] md:py-3 md:text-[12px]"
        style={{animationDuration: marqueeDuration}}
      >
        {['a', 'b'].flatMap((side) =>
          half.map(({msg, k}) => (
            <span key={`${side}-${k}`} className="flex items-center">
              <span className="px-8">{msg}</span>
              <span className="opacity-45">•</span>
            </span>
          )),
        )}
      </div>
    </div>
  );
}
