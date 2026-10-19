/** Lechuza Türkiye logosu: orijinal Lechuza el yazısı, altında "TÜRKİYE".
 * Dosyalar public/ altında; koyu zemin için beyaz sürüm. */
export function LechuzaWordmark({
  size = 'md',
  variant = 'dark',
}: {
  size?: 'md' | 'lg';
  variant?: 'dark' | 'light';
}) {
  const height = size === 'lg' ? 'h-14 md:h-16' : 'h-11 md:h-[56px]';
  const src =
    variant === 'light'
      ? '/lechuza-turkiye-logo-white.webp'
      : '/lechuza-turkiye-logo.webp';
  return (
    <img
      src={src}
      alt="Lechuza Türkiye"
      width={1200}
      height={278}
      className={`${height} w-auto`}
      decoding="async"
    />
  );
}
