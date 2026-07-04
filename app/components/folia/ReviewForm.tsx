import {useRef, useState} from 'react';
import {Link, useFetcher} from 'react-router';

type ReviewActionResult = {ok: true} | {ok: false; error: string};

/**
 * Review form rendered under a delivered order line. Posts to the order
 * route's action; the server re-verifies session, ownership, product match
 * and delivery before writing the pending metaobject.
 */
export function ReviewForm({
  productId,
  defaultName = '',
}: {
  productId: string;
  defaultName?: string;
}) {
  const fetcher = useFetcher<ReviewActionResult>();
  const [rating, setRating] = useState(0);
  const starRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const result = fetcher.data;
  const sending = fetcher.state !== 'idle';

  const handleStarKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    const next =
      e.key === 'ArrowRight'
        ? Math.min(5, rating + 1)
        : Math.max(1, rating - 1);
    setRating(next);
    starRefs.current[next - 1]?.focus();
  };

  if (result?.ok) {
    return (
      <p
        role="status"
        className="mt-3 font-sans text-[14px] text-folia-teal"
      >
        Yorumun alındı 🌱 Onaydan sonra yayınlanacak.
      </p>
    );
  }

  return (
    <fetcher.Form method="post" className="mt-4 grid max-w-[480px] gap-3">
      <input type="hidden" name="productId" value={productId} />
      <input type="hidden" name="rating" value={rating} />
      {/* Honeypot — gerçek kullanıcı görmez; dolduran bot'a sessiz başarı */}
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="hidden"
      />
      <div
        className="flex items-center gap-1"
        role="radiogroup"
        aria-label="Puanın"
      >
        {[1, 2, 3, 4, 5].map((v) => (
          <button
            key={v}
            ref={(el) => {
              starRefs.current[v - 1] = el;
            }}
            type="button"
            role="radio"
            aria-checked={rating === v}
            aria-label={`${v} yıldız`}
            tabIndex={v === Math.max(1, rating) ? 0 : -1}
            className={`text-[24px] transition ${
              v <= rating
                ? 'text-folia-gold'
                : 'text-neutral-300 hover:text-folia-gold/60'
            }`}
            onClick={() => setRating(v)}
            onKeyDown={handleStarKeyDown}
          >
            ★
          </button>
        ))}
      </div>
      <input
        name="title"
        aria-label="Başlık"
        placeholder="Başlık (isteğe bağlı)"
        className="border border-neutral-300 px-3 py-2 font-sans text-[14px]"
      />
      <textarea
        name="body"
        aria-label="Yorumun"
        required
        rows={3}
        placeholder="Yorumun"
        className="border border-neutral-300 px-3 py-2 font-sans text-[14px]"
      />
      <input
        name="authorName"
        aria-label="Yayınlanacak adın"
        required
        defaultValue={defaultName}
        placeholder="Yayınlanacak adın"
        className="border border-neutral-300 px-3 py-2 font-sans text-[14px]"
      />
      <label className="flex items-start gap-2 font-sans text-[13px] text-folia-mist">
        <input type="checkbox" name="consent" required className="mt-1" />
        <span>
          Adımın yorumla birlikte yayınlanmasını kabul ediyorum.{' '}
          <Link
            to="/gizlilik-politikasi"
            className="underline underline-offset-4"
          >
            Gizlilik Politikası
          </Link>
        </span>
      </label>
      {result && !result.ok && (
        <p role="status" className="font-sans text-[13px] text-folia-terracotta">
          {result.error}
        </p>
      )}
      <button
        type="submit"
        disabled={sending || rating === 0}
        className="folia-shine justify-self-start bg-folia-teal px-8 py-3 font-sans text-[12px] font-semibold tracking-[0.15em] text-white disabled:cursor-not-allowed disabled:opacity-50"
      >
        {sending ? 'Gönderiliyor…' : 'Gönder'}
      </button>
    </fetcher.Form>
  );
}
