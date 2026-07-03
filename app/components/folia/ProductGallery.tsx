import {useEffect, useMemo, useRef, useState} from 'react';
import {createPortal} from 'react-dom';
import {Image} from '@shopify/hydrogen';

type GalleryImage = {
  id?: string | null;
  url: string;
  altText?: string | null;
  width?: number | null;
  height?: number | null;
};

/**
 * PDP media gallery: big image + clickable thumbnail strip + fullscreen
 * lightbox (arrows, ←/→, ESC, backdrop click). The selected variant's image
 * is prepended when it isn't in the product's media list, and selecting a
 * variant jumps the gallery to its image.
 */
export function ProductGallery({
  images,
  variantImage,
}: {
  images: GalleryImage[];
  variantImage?: GalleryImage | null;
}) {
  const all = useMemo(() => {
    if (!variantImage?.url) return images;
    return images.some((img) => img.id === variantImage.id)
      ? images
      : [variantImage, ...images];
  }, [images, variantImage]);

  const [active, setActive] = useState(() => {
    if (!variantImage?.id) return 0;
    const idx = all.findIndex((img) => img.id === variantImage.id);
    return idx >= 0 ? idx : 0;
  });
  const [lightbox, setLightbox] = useState(false);
  const lastSyncedVariantImageId = useRef(variantImage?.id ?? null);

  // Variant change → show that variant's image. Guarded by the last-synced
  // id so loader revalidations (new array identity, same variant) don't
  // yank the user off a thumbnail they picked.
  useEffect(() => {
    if (!variantImage?.id || variantImage.id === lastSyncedVariantImageId.current)
      return;
    lastSyncedVariantImageId.current = variantImage.id;
    const idx = all.findIndex((img) => img.id === variantImage.id);
    if (idx >= 0) setActive(idx);
  }, [variantImage?.id, all]);

  // Lightbox: keyboard nav + body scroll lock.
  useEffect(() => {
    if (!lightbox) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightbox(false);
      if (e.key === 'ArrowRight') setActive((i) => (i + 1) % all.length);
      if (e.key === 'ArrowLeft')
        setActive((i) => (i - 1 + all.length) % all.length);
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [lightbox, all.length]);

  const current = all[Math.min(active, all.length - 1)];
  if (!current) {
    return <div className="aspect-square rounded-2xl bg-neutral-100" />;
  }

  return (
    <div data-testid="gallery-main">
      <button
        type="button"
        aria-label="Görseli büyüt"
        className="block w-full cursor-zoom-in overflow-hidden rounded-2xl bg-neutral-50"
        onClick={() => setLightbox(true)}
      >
        <Image
          alt={current.altText || 'Ürün görseli'}
          aspectRatio="1/1"
          data={current}
          key={current.id ?? current.url}
          sizes="(min-width: 45em) 50vw, 100vw"
        />
      </button>

      {all.length > 1 && (
        <div className="mt-3 flex gap-3 overflow-x-auto">
          {all.map((img, i) => (
            <button
              key={img.id ?? img.url}
              type="button"
              data-testid="gallery-thumb"
              aria-label={`Görsel ${i + 1}`}
              aria-current={i === active}
              className={`h-20 w-20 shrink-0 overflow-hidden rounded-lg border transition ${
                i === active
                  ? 'border-folia-ink'
                  : 'border-transparent opacity-70 hover:opacity-100'
              }`}
              onClick={() => setActive(i)}
            >
              <Image
                alt={img.altText || `Ürün görseli ${i + 1}`}
                aspectRatio="1/1"
                data={img}
                sizes="80px"
              />
            </button>
          ))}
        </div>
      )}

      {lightbox &&
        createPortal(
          <div
            className="fixed inset-0 z-[60] flex items-center justify-center bg-folia-ink/90 p-6"
            role="dialog"
            aria-modal="true"
            aria-label="Ürün görseli"
          >
            <button
              type="button"
              aria-hidden="true"
              tabIndex={-1}
              className="absolute inset-0 cursor-default"
              onClick={() => setLightbox(false)}
            />
            {all.length > 1 && (
              <button
                type="button"
                aria-label="Önceki görsel"
                className="absolute left-4 top-1/2 -translate-y-1/2 p-3 text-3xl text-white/80 transition hover:text-white"
                onClick={() =>
                  setActive((i) => (i - 1 + all.length) % all.length)
                }
              >
                ‹
              </button>
            )}
            <img
              src={`${current.url}${current.url.includes('?') ? '&' : '?'}width=1600`}
              alt={current.altText || 'Ürün görseli'}
              className="relative max-h-full max-w-full object-contain"
            />
            {all.length > 1 && (
              <button
                type="button"
                aria-label="Sonraki görsel"
                className="absolute right-4 top-1/2 -translate-y-1/2 p-3 text-3xl text-white/80 transition hover:text-white"
                onClick={() => setActive((i) => (i + 1) % all.length)}
              >
                ›
              </button>
            )}
            <button
              type="button"
              aria-label="Kapat"
              className="absolute right-4 top-4 p-3 text-2xl text-white/80 transition hover:text-white"
              onClick={() => setLightbox(false)}
            >
              ✕
            </button>
          </div>,
          document.body,
        )}
    </div>
  );
}
