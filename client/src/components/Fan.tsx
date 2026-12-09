import { useEffect, useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { FAN_PHOTOS } from "../data";

/**
 * Leque de fotos do catálogo: faixa infinita (as fotos se repetem em
 * três conjuntos), três fotos centrais em tamanho cheio e as dos cantos
 * encolhendo e esmaecendo em degradê — mesmo comportamento do site atual.
 */
export function Fan() {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const tripled = [...FAN_PHOTOS, ...FAN_PHOTOS, ...FAN_PHOTOS];

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const total = FAN_PHOTOS.length;
    const allCards = Array.from(
      track.querySelectorAll<HTMLElement>(".fan-card"),
    );
    if (allCards.length === 0) return;

    function stride(): number {
      const first = allCards[0];
      const mid = allCards[total];
      if (!first || !mid) return 0;
      return mid.offsetLeft - first.offsetLeft;
    }
    function step(): number {
      const a = allCards[0];
      const b = allCards[1];
      if (a && b) return b.offsetLeft - a.offsetLeft;
      return 320;
    }
    function updateFanVisuals() {
      const viewW = track!.clientWidth;
      if (!viewW) return;
      const viewCenter = viewW / 2;
      const stepPx = step();
      const fullRadius = Math.min(stepPx * 1.5, viewW * 0.38);
      const fadeRange = stepPx * 1.15;
      const sl = track!.scrollLeft;
      for (const card of allCards) {
        const cCenter = card.offsetLeft - sl + card.offsetWidth / 2;
        const dist = Math.abs(cCenter - viewCenter);
        let t = (dist - fullRadius) / fadeRange;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const e = t * t * (3 - 2 * t);
        const scale = 1 - 0.24 * e;
        card.style.transform = scale < 0.999 ? `scale(${scale.toFixed(3)})` : "";
        card.style.opacity = e > 0.01 ? (1 - 0.68 * e).toFixed(3) : "";
        if (e > 0.03) {
          const stop = `${Math.round(15 + e * 55)}%`;
          const grad =
            cCenter < viewCenter
              ? `linear-gradient(to right, transparent 0, #000 ${stop})`
              : `linear-gradient(to left, transparent 0, #000 ${stop})`;
          card.style.webkitMaskImage = grad;
          card.style.maskImage = grad;
        } else {
          card.style.webkitMaskImage = "";
          card.style.maskImage = "";
        }
      }
    }
    let fanRaf = false;
    function requestFanVisuals() {
      if (fanRaf) return;
      fanRaf = true;
      requestAnimationFrame(() => {
        fanRaf = false;
        updateFanVisuals();
      });
    }
    function instantJump(left: number) {
      track!.style.scrollBehavior = "auto";
      track!.style.scrollSnapType = "none";
      track!.scrollLeft = left;
      void track!.offsetWidth;
      track!.style.scrollBehavior = "";
      track!.style.scrollSnapType = "";
      requestFanVisuals();
    }
    function normalize() {
      const s = stride();
      if (!s) return;
      const sl = track!.scrollLeft;
      if (sl < s || sl >= s * 2) {
        const target = s + (((sl - s) % s) + s) % s;
        instantJump(target);
      }
    }
    let dragging = false;
    let settleTimer: ReturnType<typeof setTimeout> | null = null;
    function scheduleNormalize() {
      if (dragging) return;
      if (settleTimer) clearTimeout(settleTimer);
      settleTimer = setTimeout(normalize, 160);
    }
    function onScroll() {
      scheduleNormalize();
      requestFanVisuals();
    }
    track.addEventListener("scroll", onScroll, { passive: true });
    track.addEventListener("scrollend", normalize);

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
      if (!dragging) return;
      dragging = false;
      track!.classList.remove("dragging");
      scheduleNormalize();
    }
    track.addEventListener("pointerdown", onPointerDown);
    track.addEventListener("pointermove", onPointerMove);
    track.addEventListener("pointerup", endDrag);
    track.addEventListener("pointercancel", endDrag);

    let lastStride = stride();
    let resizeTimer: ReturnType<typeof setTimeout> | null = null;
    function onResize() {
      if (resizeTimer) clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        const newStride = stride();
        if (!newStride) return;
        if (lastStride && newStride !== lastStride) {
          const offset =
            (((track!.scrollLeft - lastStride) % lastStride) + lastStride) %
            lastStride;
          lastStride = newStride;
          instantJump(newStride + offset);
        } else {
          lastStride = newStride;
          normalize();
        }
        updateFanVisuals();
      }, 120);
    }
    window.addEventListener("resize", onResize);
    window.addEventListener("load", updateFanVisuals);

    const initRaf = requestAnimationFrame(() => {
      instantJump(stride());
      updateFanVisuals();
    });

    return () => {
      cancelAnimationFrame(initRaf);
      if (settleTimer) clearTimeout(settleTimer);
      if (resizeTimer) clearTimeout(resizeTimer);
      track.removeEventListener("scroll", onScroll);
      track.removeEventListener("scrollend", normalize);
      track.removeEventListener("pointerdown", onPointerDown);
      track.removeEventListener("pointermove", onPointerMove);
      track.removeEventListener("pointerup", endDrag);
      track.removeEventListener("pointercancel", endDrag);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("load", updateFanVisuals);
    };
  }, []);

  function scrollByStep(dir: number) {
    const track = trackRef.current;
    if (!track) return;
    const cards = track.querySelectorAll<HTMLElement>(".fan-card");
    const a = cards[0];
    const b = cards[1];
    const step = a && b ? b.offsetLeft - a.offsetLeft : 320;
    track.scrollBy({ left: dir * step, behavior: "smooth" });
  }

  return (
    <div className="fan">
      <div
        className="fan-track"
        ref={trackRef}
        tabIndex={0}
        role="region"
        aria-label="Leque de fotos de produtos em aço inox — arraste para o lado para ver as próximas fotos"
      >
        {tripled.map((p, i) => (
          <figure
            className="fan-card"
            key={i}
            aria-hidden={i < FAN_PHOTOS.length || i >= FAN_PHOTOS.length * 2}
          >
            <img
              src={p.img}
              alt={i >= FAN_PHOTOS.length && i < FAN_PHOTOS.length * 2 ? p.alt : ""}
              draggable={false}
              loading={i === FAN_PHOTOS.length ? undefined : "lazy"}
            />
          </figure>
        ))}
      </div>
      <button
        type="button"
        className="fan-btn fan-prev"
        aria-label="Foto anterior"
        onClick={() => scrollByStep(-1)}
      >
        <ChevronLeft size={20} />
      </button>
      <button
        type="button"
        className="fan-btn fan-next"
        aria-label="Próxima foto"
        onClick={() => scrollByStep(1)}
      >
        <ChevronRight size={20} />
      </button>
    </div>
  );
}
