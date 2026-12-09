import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { CATEGORIES, waLink, type Category } from "../data";
import type { ApiResponse } from "../api";
import type { api } from "../api";

export type CatalogData = ApiResponse<typeof api, "getCatalog">;
export type AddedProduct = CatalogData["products"][number];

export interface CarouselItem {
  img: string;
  label: string;
  alt: string;
}

export function categoryItems(
  cat: Category,
  catalog: CatalogData | undefined,
): CarouselItem[] {
  const hidden = new Set(catalog?.hiddenPhotoKeys ?? []);
  const builtins = cat.photos
    .filter((p) => !hidden.has(p.key))
    .map((p) => ({ img: p.img, label: p.label, alt: p.alt }));
  const added = (catalog?.products ?? [])
    .filter((p) => p.categoryId === cat.id)
    .map((p) => ({ img: p.imageUrl, label: p.name, alt: p.name }));
  return [...builtins, ...added];
}

function quoteMessage(cat: Category, item: CarouselItem): string {
  return item.label === cat.name
    ? `Olá! Gostaria de solicitar um orçamento para: ${cat.name}.`
    : `Olá! Gostaria de solicitar um orçamento para: ${item.label} (${cat.name}).`;
}

function CategoryCarousel({ cat, items }: { cat: Category; items: CarouselItem[] }) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    function sync() {
      const t = track!;
      const max = t.scrollWidth - t.clientWidth - 2;
      setCanPrev(t.scrollLeft > 2);
      setCanNext(t.scrollLeft < max);
    }
    sync();
    track.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync);
    let dragging = false;
    let startX = 0;
    let startScroll = 0;
    function onPointerDown(e: PointerEvent) {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      dragging = true;
      startX = e.clientX;
      startScroll = track!.scrollLeft;
      track!.classList.add("dragging");
      track!.setPointerCapture(e.pointerId);
    }
    function onPointerMove(e: PointerEvent) {
      if (!dragging) return;
      track!.scrollLeft = startScroll - (e.clientX - startX);
    }
    function endDrag() {
      dragging = false;
      track!.classList.remove("dragging");
    }
    track.addEventListener("pointerdown", onPointerDown);
    track.addEventListener("pointermove", onPointerMove);
    track.addEventListener("pointerup", endDrag);
    track.addEventListener("pointercancel", endDrag);
    const t = setTimeout(sync, 300);
    return () => {
      clearTimeout(t);
      track.removeEventListener("scroll", sync);
      window.removeEventListener("resize", sync);
      track.removeEventListener("pointerdown", onPointerDown);
      track.removeEventListener("pointermove", onPointerMove);
      track.removeEventListener("pointerup", endDrag);
      track.removeEventListener("pointercancel", endDrag);
    };
  }, [items.length]);

  function scrollByStep(dir: number) {
    const track = trackRef.current;
    if (!track) return;
    const card = track.querySelector<HTMLElement>(".prod-item");
    const step = card ? card.offsetWidth + 14 : 286;
    track.scrollBy({ left: dir * step, behavior: "smooth" });
  }

  if (items.length === 0) return null;

  return (
    <section aria-label={cat.name} className="mb-[54px]">
      <div>
        <h3 className="text-[clamp(21px,3vw,28px)] font-black uppercase tracking-[.01em] m-0">
          {cat.name}
        </h3>
      </div>
      <p className="text-[var(--dim)] font-light leading-[1.6] mt-2 mb-4 max-w-[720px]">{cat.desc}</p>
      <div className="relative prod-carousel">
        <div
          className="prod-track"
          ref={trackRef}
          tabIndex={0}
          role="region"
          aria-label={`Fotos de ${cat.name} — use as setas ou arraste para o lado`}
        >
          {items.map((item, i) => (
            <figure className="prod-item" key={`${item.label}-${i}`}>
              <span className="ph">
                <img src={item.img} alt={item.alt} loading="lazy" draggable={false} />
              </span>
              <a
                className="btn-marbe w-full"
                href={waLink(quoteMessage(cat, item))}
                target="_blank"
                rel="noopener"
                aria-label={`Pedir orçamento pelo WhatsApp: ${item.label}`}
              >
                Orçamento
              </a>
            </figure>
          ))}
        </div>
        {items.length > 1 && (
          <>
            <button
              type="button"
              className="prod-arrow prod-prev"
              aria-label={`Fotos anteriores de ${cat.name}`}
              disabled={!canPrev}
              onClick={() => scrollByStep(-1)}
            >
              <ChevronLeft size={20} />
            </button>
            <button
              type="button"
              className="prod-arrow right-2"
              aria-label={`Próximas fotos de ${cat.name}`}
              disabled={!canNext}
              onClick={() => scrollByStep(1)}
            >
              <ChevronRight size={20} />
            </button>
          </>
        )}
      </div>
    </section>
  );
}

export function ProductsPage({ catalog }: { catalog: CatalogData | undefined }) {
  return (
    <div className="wrap-x">
      <section className="blk" style={{ paddingTop: 48 }}>
        <h2 className="sec-title">
          Nossos <span>Produtos</span>
        </h2>
        <p className="sec-sub">
          As linhas de produtos em aço inox da MARBE, fabricadas sob medida para a sua empresa. Use as setas para ver as fotos de cada categoria e toque em ORÇAMENTO na foto que você quer orçar — a mensagem já vai preenchida para o WhatsApp.
        </p>
        <div>
          {CATEGORIES.map((cat) => (
            <CategoryCarousel key={cat.id} cat={cat} items={categoryItems(cat, catalog)} />
          ))}
        </div>
      </section>
    </div>
  );
}
