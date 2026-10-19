/** Kendi yazı işaretimiz: "LECHUZA" ve yanında küçük "Türkiye". Dış logo dosyası kullanılmaz. */
export function LechuzaWordmark({
  size = 'md',
  stacked = false,
}: {
  size?: 'md' | 'lg';
  stacked?: boolean;
}) {
  const main = size === 'lg' ? 'text-[34px]' : 'text-[26px]';
  return (
    <span
      className={`inline-flex ${stacked ? 'flex-col items-center gap-1' : 'items-baseline gap-2'} leading-none`}
    >
      <span
        className={`${main} font-semibold uppercase tracking-[0.12em] text-lechuza-ink`}
      >
        LECHUZA
      </span>
      <span className="text-[13px] font-medium tracking-[0.04em] text-lechuza-muted">
        Türkiye
      </span>
    </span>
  );
}
