import { useEffect, useRef, useState } from "react";
import {
  CirclePlay,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Star,
  Ticket,
} from "lucide-react";
import { asset, featuredMovies, runtime, trailers } from "./data";

export default function Hero({ onBook, onDetails }) {
  const [index, setIndex] = useState(0);
  const [transition, setTransition] = useState(null);
  const moving = useRef(false);
  useEffect(() => {
    if (!transition) return;
    const timer = setTimeout(() => {
      setTransition(null);
      moving.current = false;
    }, 600);
    return () => clearTimeout(timer);
  }, [transition]);
  function goTo(next, direction) {
    if (next === index || moving.current) return;
    moving.current = true;
    setTransition({ previous: index, direction });
    setIndex(next);
  }
  return (
    <section className="hero" aria-label="主打電影">
      <div className="hero-slides">
        {transition && (
          <HeroSlide
            key={`previous-${transition.previous}`}
            movie={featuredMovies[transition.previous]}
            motion={`exit-${transition.direction}`}
            outgoing
          />
        )}
        <HeroSlide
          key={index}
          movie={featuredMovies[index]}
          motion={transition ? `enter-${transition.direction}` : ""}
          onBook={onBook}
          onDetails={onDetails}
        />
      </div>
      <div className="hero-bottom">
        <div className="hero-pagination">
          <span className="slide-number">
            0{index + 1}
            <small> / 03</small>
          </span>
          {featuredMovies.map((movie, i) => (
            <button
              key={movie.id}
              className={`slide-line ${index === i ? "active" : ""}`}
              aria-label={`切換精選電影 ${i + 1}`}
              aria-pressed={index === i}
              disabled={!!transition}
              onClick={() => goTo(i, i > index ? "next" : "previous")}
            />
          ))}
          <button
            className="icon-button"
            aria-label="上一部精選"
            disabled={!!transition}
            onClick={() => goTo((index + 2) % 3, "previous")}
          >
            <ChevronLeft size={18} />
          </button>
          <button
            className="icon-button"
            aria-label="下一部精選"
            disabled={!!transition}
            onClick={() => goTo((index + 1) % 3, "next")}
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>
      <span className="sr-only" aria-live="polite">
        {featuredMovies[index].title}，第 {index + 1} 部，共 3 部
      </span>
    </section>
  );
}

function HeroSlide({ movie, motion, outgoing, onBook, onDetails }) {
  return (
    <div
      className={`hero-slide hero-${movie.id} ${motion}`}
      aria-hidden={outgoing || undefined}
      inert={outgoing || undefined}
    >
      <div
        className="hero-art"
        style={{
          backgroundImage: `url(${asset(movie.backdrop || movie.poster)})`,
        }}
      />
      <div className="hero-shade" />
      <div className="hero-inner">
        <h1 className={movie.id === "dune" ? "dune-title" : "feature-title"}>
          {movie.id === "dune" ? (
            <>
              DUNE<span>PART TWO</span>
            </>
          ) : movie.id === "reze" ? (
            <>
              CHAINSAW MAN<span>THE MOVIE: REZE ARC</span>
            </>
          ) : (
            <>
              AVENGERS<span>DOOMSDAY</span>
            </>
          )}
        </h1>
        <h2>{movie.title}</h2>
        <p className="hero-tagline">
          {movie.tagline}
          {movie.id === "dune" && (
            <>
              <br />
              走進厄拉科斯，感受超越想像的銀幕震撼。
            </>
          )}
        </p>
        <div className="movie-meta">
          {movie.score && (
            <span className="rating-star">
              <Star size={14} fill="currentColor" />
              {movie.score}
            </span>
          )}
          <span>{movie.genre}</span>
          <span>{runtime(movie)}</span>
          <span className="age">{movie.rating}</span>
        </div>
        <div className="hero-actions">
          <button
            className="button gold"
            onClick={() =>
              movie.status === "soon" ? onDetails(movie) : onBook(movie)
            }
          >
            <Ticket size={18} />
            {movie.status === "soon" ? "即將上映" : "立即訂票"}
            <ArrowUpRight size={18} />
          </button>
          <a
            className="button outline"
            href={trailers[movie.id]}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${movie.title}觀看預告片（YouTube，另開分頁）`}
          >
            <CirclePlay size={17} />
            觀看預告片
          </a>
        </div>
      </div>
    </div>
  );
}
