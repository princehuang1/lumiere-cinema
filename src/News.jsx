import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import { newsItems } from "./news";
import { asset } from "./data";

export default function News() {
  const trackRef = useRef(null);
  const [position, setPosition] = useState({
    index: 0,
    start: true,
    end: false,
  });
  function updatePosition() {
    const track = trackRef.current;
    if (!track) return;
    const step =
      (track.firstElementChild?.getBoundingClientRect().width || 0) +
      parseFloat(getComputedStyle(track).gap || 0);
    setPosition({
      index: step ? Math.round(track.scrollLeft / step) : 0,
      start: track.scrollLeft <= 2,
      end: track.scrollLeft + track.clientWidth >= track.scrollWidth - 2,
    });
  }
  useEffect(() => {
    const observer = new ResizeObserver(updatePosition);
    observer.observe(trackRef.current);
    updatePosition();
    return () => observer.disconnect();
  }, []);
  function slide(direction) {
    const track = trackRef.current;
    const step =
      track.firstElementChild.getBoundingClientRect().width +
      parseFloat(getComputedStyle(track).gap);
    track.scrollBy({
      left: direction * step,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  }
  return (
    <section className="news-section" aria-labelledby="news-title">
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
          disabled={position.start}
          onClick={() => slide(-1)}
        >
          <ChevronLeft size={23} />
        </button>
        <div
          className="news-track"
          id="news-track"
          ref={trackRef}
          onScroll={updatePosition}
          tabIndex={0}
          aria-label="最新消息，可左右滑動"
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
              e.preventDefault();
              slide(e.key === "ArrowRight" ? 1 : -1);
            }
          }}
        >
          {newsItems.map((item) => (
            <article className="news-card" key={item.id}>
              <a
                className="news-image"
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                tabIndex={-1}
                aria-hidden="true"
              >
                <img src={asset(item.image)} alt="" loading="lazy" />
              </a>
              <div className="news-card-body">
                <div className="news-meta">
                  <span>{item.category}</span>
                  <span>{item.source}</span>
                </div>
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
          ))}
        </div>
        <button
          className="news-arrow next"
          aria-label="下一則消息"
          aria-controls="news-track"
          disabled={position.end}
          onClick={() => slide(1)}
        >
          <ChevronRight size={23} />
        </button>
      </div>
      <div className="news-bottom">
        <span>遊戲與電影，精彩持續發生。</span>
        <span>
          {String(position.index + 1).padStart(2, "0")}
          <i /> {String(newsItems.length).padStart(2, "0")}
        </span>
      </div>
    </section>
  );
}
