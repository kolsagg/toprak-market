import {REFERENCES} from '~/lib/references';

export const meta = () => [
  {title: 'Toprak Market | Referanslar'},
  {
    name: 'description',
    content:
      'Oteller, alışveriş merkezleri, belediyeler, peyzaj firmaları ve kurumsal projelerden oluşan referans listemiz.',
  },
];

type Group = {letter: string; names: string[]};

/** Liste kaynakta alfabetik; ardışık aynı baş harfler tek gruba toplanır,
 * rakamla başlayanlar "0-9" altında birleşir. */
function groupByInitial(names: readonly string[]): Group[] {
  return names.reduce<Group[]>((groups, name) => {
    const letter = /^\d/.test(name) ? '0-9' : name[0];
    const last = groups.at(-1);
    return last?.letter === letter
      ? [...groups.slice(0, -1), {letter, names: [...last.names, name]}]
      : [...groups, {letter, names: [name]}];
  }, []);
}

const GROUPS = groupByInitial(REFERENCES);

export default function Referanslar() {
  return (
    <div className="mx-auto max-w-[1320px] px-6 pt-10 pb-20 md:px-12 md:pt-14">
      <header className="max-w-[720px]">
        <p className="mb-4 font-sans text-[13px] font-medium tracking-[0.3em] text-folia-terracotta">
          {REFERENCES.length} REFERANS
        </p>
        <h1 className="m-0 font-display text-[clamp(30px,4.5vw,52px)] font-semibold leading-[1.1] text-folia-ink">
          Referanslar
        </h1>
        <p className="mt-5 font-sans text-[16px] leading-loose text-folia-mist">
          Oteller, alışveriş merkezleri, belediyeler, peyzaj firmaları ve
          kurumsal yönetim binaları: ürünlerimizin tercih edildiği kurum ve
          projelerden bazıları.
        </p>
      </header>

      <nav
        aria-label="Harfe git"
        className="mt-10 flex flex-wrap gap-x-1 gap-y-1 border-y border-folia-ink/10 py-3"
      >
        {GROUPS.map((group) => (
          <a
            key={group.letter}
            href={`#harf-${group.letter}`}
            className="flex h-9 min-w-9 items-center justify-center px-2 font-display text-[15px] font-semibold text-folia-ink transition-colors hover:text-folia-teal"
          >
            {group.letter}
          </a>
        ))}
      </nav>

      <div className="mt-4">
        {GROUPS.map((group) => (
          <section
            key={group.letter}
            id={`harf-${group.letter}`}
            aria-labelledby={`harf-baslik-${group.letter}`}
            className="grid scroll-mt-[128px] gap-x-10 gap-y-4 border-b border-folia-ink/10 py-8 md:grid-cols-[80px_1fr]"
          >
            <h2
              id={`harf-baslik-${group.letter}`}
              className="m-0 font-display text-[28px] font-semibold leading-none text-folia-teal"
            >
              {group.letter}
            </h2>
            <ul className="m-0 list-none columns-1 gap-x-10 p-0 sm:columns-2 lg:columns-3">
              {group.names.map((name, index) => (
                <li
                  // Kaynakta aynı ad iki kez geçebildiği için sıra da anahtara girer.
                  // eslint-disable-next-line react/no-array-index-key
                  key={`${name}-${index}`}
                  className="mb-2 break-inside-avoid font-sans text-[15px] leading-snug text-folia-ink"
                >
                  {name}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
