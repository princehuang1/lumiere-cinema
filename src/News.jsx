import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import { newsItems } from "./news";
import { asset } from "./data";

const wrap = (index) => (index + newsItems.length) % newsItems.length;
const slots = [-3, -2, -1, 0, 1, 2, 3];

export default function News() {
  const [center, setCenter] = useState(1);
  const [movement, setMovement] = useState(0);
  const [compact, setCompact] = useState(
    () => window.matchMedia("(max-width: 850px)").matches,
  );
  const busy = useRef(false);
  const pointer = useRef(null);
  const suppressClick = useRef(false);
  useEffect(() => {
    const media = window.matchMedia("(max-width: 850px)");
    const update = () => setCompact(media.matches);
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  useEffect(() => {
    if (!movement) return;
    const timer = setTimeout(() => {
      setCenter((index) => wrap(index + movement));
      setMovement(0);
      busy.current = false;
    }, 520);
    return () => clearTimeout(timer);
  }, [movement]);
  function slide(direction) {
    if (busy.current) return;
    busy.current = true;
    setMovement(direction);
  }
  function endSwipe(event) {
    const start = pointer.current;
    pointer.current = null;
    if (!start) return;
    const dx = event.clientX - start.x,
      dy = event.clientY - start.y;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
      suppressClick.current = true;
      setTimeout(() => {
        suppressClick.current = false;
      }, 350);
      slide(dx < 0 ? 1 : -1);
    }
  }
  return (
    <section
      className="news-section"
      aria-labelledby="news-title"
      aria-roledescription="輪播"
    >
      <div className="news-heading">
        <span className="news-heading-line" />
        <h2 id="news-title">最新消息</h2>
        <span className="news-heading-line" />
      </div>
      <div className="news-carousel">
        <button
          className="news-arrow previous"
          aria-label="上一則消息"
          aria-controls="news-track"
          disabled={!!movement}
          onClick={() => slide(-1)}
        >
          <ChevronLeft size={23} />
        </button>
        <div
          id="news-track"
          className={`news-stage ${movement ? "is-moving" : ""}`}
          data-center-id={newsItems[center].id}
          data-moving={movement}
          tabIndex={0}
          aria-label="最新消息，可左右循環滑動"
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
              e.preventDefault();
              slide(e.key === "ArrowRight" ? 1 : -1);
            }
          }}
          onPointerDown={(e) => {
            pointer.current = { x: e.clientX, y: e.clientY };
          }}
          onPointerUp={endSwipe}
          onPointerCancel={() => {
            pointer.current = null;
          }}
          onClickCapture={(e) => {
            if (suppressClick.current) {
              e.preventDefault();
              e.stopPropagation();
            }
          }}
        >
          {slots.map((offset) => {
            const item = newsItems[wrap(center + offset)];
            const preview = Math.abs(offset - movement) > (compact ? 0 : 1);
            return (
              <article
                key={item.id}
                className={`news-card ${preview ? "is-preview" : "is-active"}`}
                style={{ "--offset": offset - movement }}
                aria-hidden={preview || undefined}
                inert={preview || undefined}
              >
                <a
                  className="news-image"
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  tabIndex={-1}
                  aria-hidden="true"
                >
                  <img
                    src={asset(item.image)}
                    alt=""
                    loading="lazy"
                    style={{ objectPosition: item.imagePosition || "center" }}
                  />
                </a>
                <div className="news-card-body">
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                  <a
                    className="button gold news-more"
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`了解更多：${item.title}`}
                  >
                    了解更多
                    <ArrowUpRight size={15} />
                  </a>
                </div>
              </article>
            );
          })}
        </div>
        <button
          className="news-arrow next"
          aria-label="下一則消息"
          aria-controls="news-track"
          disabled={!!movement}
          onClick={() => slide(1)}
        >
          <ChevronRight size={23} />
        </button>
      </div>
      <span className="sr-only" aria-live="polite">
        {newsItems[center].title}
      </span>
    </section>
  );
}
