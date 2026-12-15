import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowUpRight,
  ArrowRight,
  ChevronRight,
  ChevronLeft,
  X,
  Search,
  Ticket,
  MapPin,
  Clock3,
  Star,
  Check,
  Minus,
  Plus,
  Menu,
  Film,
  CalendarDays,
  CheckCircle2,
  Armchair,
  Info,
} from "lucide-react";
import { movies, venues, times, asset } from "./data";
import {
  STORAGE_KEY,
  seatRows,
  seatNumbers,
  showKey,
  occupiedSeats,
  ticketTotal,
  validateBooking,
  readOrders,
  upcomingDates,
} from "./booking";
import "./styles.css";

const money = (n) => `NT$ ${n.toLocaleString("zh-TW")}`;
function App() {
  const [tab, setTab] = useState("now");
  const [genre, setGenre] = useState("全部類型");
  const [query, setQuery] = useState("");
  const [hero, setHero] = useState(0);
  const [modal, setModal] = useState(null);
  const [activeMovie, setActiveMovie] = useState(movies[0]);
  const [quickMovie, setQuickMovie] = useState(movies[0].id);
  const [venue, setVenue] = useState(venues[0]);
  const [date, setDate] = useState(upcomingDates()[0].value);
  const [time, setTime] = useState(times[1]);
  const [orders, setOrders] = useState([]);
  const [notice, setNotice] = useState("");
  const [mobileMenu, setMobileMenu] = useState(false);
  const [confirmed, setConfirmed] = useState(null);
  const dates = upcomingDates();
  const feature = movies[hero];
  useEffect(() => {
    try {
      setOrders(readOrders());
    } catch {
      setNotice("無法讀取本機訂單，請確認瀏覽器儲存權限或資料格式。");
    }
    function sync(event) {
      if (event.key === STORAGE_KEY) {
        try {
          setOrders(readOrders());
        } catch {
          setNotice("訂單同步失敗，請重新整理頁面。");
        }
      }
    }
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);
  useEffect(() => {
    if (!notice) return;
    const id = setTimeout(() => setNotice(""), 6000);
    return () => clearTimeout(id);
  }, [notice]);
  const openMovie = (movie) => {
    setActiveMovie(movie);
    setModal("detail");
  };
  const book = (movie) => {
    setActiveMovie(movie);
    setTime(times[1]);
    setModal("booking");
  };
  const jump = (newTab = "now") => {
    setTab(newTab);
    setMobileMenu(false);
    document.getElementById("movies").scrollIntoView({ behavior: "smooth" });
  };
  const filtered = movies.filter(
    (m) =>
      m.status === tab &&
      (genre === "全部類型" || m.genre === genre) &&
      `${m.title} ${m.english}`.toLowerCase().includes(query.toLowerCase()),
  );
  return (
    <>
      <header className="header">
        <a className="brand" href="#" aria-label="Lumiere Cinema 首頁">
          <span className="brand-icon">
            l<span>✦</span>
          </span>
          <span>
            LUMIÈRE<small>C I N E M A</small>
          </span>
        </a>
        <nav className={mobileMenu ? "nav open" : "nav"} aria-label="主選單">
          <button
            className={tab === "now" ? "nav-active" : ""}
            onClick={() => jump("now")}
          >
            探索電影
          </button>
          <button onClick={() => jump("soon")}>即將上映</button>
          <button
            onClick={() => {
              document
                .getElementById("experience")
                .scrollIntoView({ behavior: "smooth" });
              setMobileMenu(false);
            }}
          >
            影城體驗
          </button>
        </nav>
        <div className="header-actions">
          <button className="orders-button" onClick={() => setModal("orders")}>
            <Ticket size={17} />
            我的票券
            {orders.length > 0 && (
              <span className="count">{orders.length}</span>
            )}
          </button>
          <span className="header-divider" />
          <button
            className="location-button"
            onClick={() => {
              document
                .getElementById("quick-book")
                .scrollIntoView({ behavior: "smooth", block: "center" });
              document
                .getElementById("quick-venue")
                .focus({ preventScroll: true });
            }}
          >
            <MapPin size={15} />
            <span>{venue.split("・")[0]}</span>
          </button>
          <button
            className="mobile-toggle icon-button"
            aria-label="切換選單"
            aria-expanded={mobileMenu}
            onClick={() => setMobileMenu(!mobileMenu)}
          >
            <Menu />
          </button>
        </div>
      </header>
      <main>
        <section className={`hero hero-${hero}`} aria-label="本週精選電影">
          <div
            className="hero-art"
            style={
              hero > 0
                ? { backgroundImage: `url(${asset(feature.poster)})` }
                : {}
            }
          />
          <div className="hero-shade" />
          <div className="hero-inner">
            <div className="eyebrow">
              <span /> THE SPOTLIGHT <i /> 本週精選
            </div>
            <div className="hero-tags">
              <span>
                {feature.format === "IMAX" ? "IMAX 特別放映" : "LUMIÈRE 精選"}
              </span>
              <span>經典重映</span>
            </div>
            <h1 className={hero === 0 ? "dune-title" : "feature-title"}>
              {hero === 0 ? (
                <>
                  DUNE<span>PART TWO</span>
                </>
              ) : (
                feature.english
              )}
            </h1>
            <h2>{feature.title}</h2>
            <p className="hero-tagline">
              {feature.tagline}
              <br />
              {hero === 0
                ? "走進厄拉科斯，感受超越想像的銀幕震撼。"
                : "讓故事在大銀幕，再一次觸動你的心。"}
            </p>
            <div className="movie-meta">
              <span className="rating-star">
                <Star size={14} fill="currentColor" />
                {feature.score}
              </span>
              <span>{feature.genre}</span>
              <span>{feature.duration} 分鐘</span>
              <span className="age">{feature.rating}</span>
            </div>
            <div className="hero-actions">
              <button className="button gold" onClick={() => book(feature)}>
                <Ticket size={18} />
                立即訂票
                <ArrowUpRight size={18} />
              </button>
              <button
                className="button outline"
                onClick={() => openMovie(feature)}
              >
                電影介紹
                <ArrowRight size={17} />
              </button>
            </div>
          </div>
          <div className="hero-bottom">
            <span className="hero-caption">好故事，值得在大銀幕相遇。</span>
            <div className="hero-pagination">
              <span className="slide-number">
                0{hero + 1}
                <small> / 03</small>
              </span>
              {[0, 1, 2].map((i) => (
                <button
                  key={i}
                  className={`slide-line ${hero === i ? "active" : ""}`}
                  aria-label={`切換精選電影 ${i + 1}`}
                  aria-pressed={hero === i}
                  onClick={() => setHero(i)}
                />
              ))}
              <button
                className="icon-button"
                aria-label="上一部精選"
                onClick={() => setHero((hero + 2) % 3)}
              >
                <ChevronLeft size={18} />
              </button>
              <button
                className="icon-button"
                aria-label="下一部精選"
                onClick={() => setHero((hero + 1) % 3)}
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        </section>
        <div className="content-wrap">
          <section className="quick-book" id="quick-book" aria-label="快速訂票">
            <div className="quick-heading">
              <Ticket size={23} />
              <div>
                快速訂票<small>YOUR NEXT MOVIE</small>
              </div>
            </div>
            <label>
              <span>選擇影城</span>
              <select
                id="quick-venue"
                value={venue}
                onChange={(e) => setVenue(e.target.value)}
              >
                {venues.map((v) => (
                  <option key={v}>{v}</option>
                ))}
              </select>
            </label>
            <label>
              <span>選擇電影</span>
              <select
                value={quickMovie}
                onChange={(e) => setQuickMovie(e.target.value)}
              >
                {movies
                  .filter((m) => m.status === "now")
                  .map((m) => (
                    <option value={m.id} key={m.id}>
                      {m.title}
                    </option>
                  ))}
              </select>
            </label>
            <label>
              <span>觀影日期</span>
              <select value={date} onChange={(e) => setDate(e.target.value)}>
                {dates.map((d) => (
                  <option value={d.value} key={d.value}>
                    {d.label}（{d.day}）
                  </option>
                ))}
              </select>
            </label>
            <button
              className="button gold"
              onClick={() => book(movies.find((m) => m.id === quickMovie))}
            >
              尋找場次
              <ArrowRight size={18} />
            </button>
          </section>
          <section className="movies-section" id="movies">
            <div className="section-heading">
              <div>
                <div className="eyebrow muted">THE MOVIE COLLECTION</div>
                <h2>
                  下一場，<span>心動。</span>
                </h2>
              </div>
              <p>留一點時間，給一個好故事。</p>
            </div>
            <div className="movie-toolbar">
              <div className="tabs" role="tablist" aria-label="上映狀態">
                <button
                  role="tab"
                  aria-selected={tab === "now"}
                  className={tab === "now" ? "active" : ""}
                  onClick={() => setTab("now")}
                >
                  現正熱映<span>05</span>
                </button>
                <button
                  role="tab"
                  aria-selected={tab === "soon"}
                  className={tab === "soon" ? "active" : ""}
                  onClick={() => setTab("soon")}
                >
                  即將上映<span>01</span>
                </button>
              </div>
              <div className="filters">
                <label className="search-field">
                  <Search size={16} />
                  <input
                    aria-label="搜尋電影"
                    placeholder="搜尋電影…"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                  />
                  {query && (
                    <button
                      className="icon-button"
                      aria-label="清除搜尋"
                      onClick={() => setQuery("")}
                    >
                      <X size={13} />
                    </button>
                  )}
                </label>
                <select
                  aria-label="電影類型"
                  value={genre}
                  onChange={(e) => setGenre(e.target.value)}
                >
                  {["全部類型", "科幻", "奇幻", "劇情", "愛情", "動畫"].map(
                    (g) => (
                      <option key={g}>{g}</option>
                    ),
                  )}
                </select>
              </div>
            </div>
            <div className="movie-grid">
              {filtered.map((movie, i) => (
                <article
                  className="movie-card"
                  key={movie.id}
                  style={{ animationDelay: `${i * 60}ms` }}
                >
                  <button
                    className="poster-button"
                    onClick={() => openMovie(movie)}
                    aria-label={`查看${movie.title}`}
                  >
                    <img
                      src={asset(movie.poster)}
                      alt={`${movie.title}電影海報`}
                      loading="lazy"
                    />
                    <span className="poster-format">{movie.format}</span>
                    <span className="poster-rating">
                      <Star size={12} fill="currentColor" />
                      {movie.score}
                    </span>
                    <span className="poster-hover">
                      探索故事
                      <ArrowUpRight size={20} />
                    </span>
                  </button>
                  <div className="card-title">
                    <h3>
                      <button onClick={() => openMovie(movie)}>
                        {movie.title}
                      </button>
                    </h3>
                    <span>{movie.rating}</span>
                  </div>
                  <p className="english-title">{movie.english}</p>
                  <div className="card-bottom">
                    <span>
                      {movie.genre}
                      <i /> {movie.duration} 分鐘
                    </span>
                    <button
                      aria-label={`${movie.status === "soon" ? "查看" : "訂購"}${movie.title}`}
                      onClick={() =>
                        movie.status === "soon" ? openMovie(movie) : book(movie)
                      }
                    >
                      {movie.status === "soon" ? "電影介紹" : "立即訂票"}
                      <ArrowUpRight size={15} />
                    </button>
                  </div>
                </article>
              ))}
            </div>
            {filtered.length === 0 && (
              <div className="empty-state">
                <Search size={28} />
                <h3>還沒找到你的電影</h3>
                <p>試試其他片名，或切換電影類型。</p>
                <button
                  className="button outline"
                  onClick={() => {
                    setQuery("");
                    setGenre("全部類型");
                  }}
                >
                  清除篩選
                </button>
              </div>
            )}
            <div className="collection-note">
              <span className="live-dot" /> 精選經典・期間限定重映
              <span>每一次重看，都有新的感受。</span>
            </div>
          </section>
          <section id="experience" className="experience">
            <div className="experience-photo">
              <div className="experience-label">THE LUMIÈRE EXPERIENCE</div>
              <span className="experience-big">
                不只是看電影。
                <br />
                <em>是走進故事裡。</em>
              </span>
            </div>
            <div className="experience-copy">
              <div className="eyebrow muted">MADE FOR MOVIE LOVERS</div>
              <h2>把日常留在門外。</h2>
              <p>
                燈光漸暗，銀幕亮起。
                <br />
                從第一個畫面到最後一行字幕，
                <br />
                讓我們為你保留一段，專屬於電影的時間。
              </p>
              <div className="experience-features">
                <span>
                  <Film size={20} />
                  沉浸大銀幕<small>每個細節，都值得看見</small>
                </span>
                <span>
                  <Armchair size={20} />
                  舒適觀影空間<small>找到你的最佳座位</small>
                </span>
              </div>
              <button
                className="text-link"
                onClick={() =>
                  document
                    .getElementById("quick-book")
                    .scrollIntoView({ behavior: "smooth", block: "center" })
                }
              >
                開始你的光影旅程
                <ArrowUpRight size={17} />
              </button>
            </div>
          </section>
          <section className="closing">
            <span className="closing-mark">✦</span>
            <p>
              生活需要一點光，<span>還有一場電影。</span>
            </p>
            <button className="button outline" onClick={() => jump("now")}>
              尋找下一部電影
              <ArrowRight size={17} />
            </button>
          </section>
        </div>
      </main>
      <footer>
        <a className="brand footer-brand" href="#">
          <span className="brand-icon">
            l<span>✦</span>
          </span>
          <span>
            LUMIÈRE<small>C I N E M A</small>
          </span>
        </a>
        <div>
          <p>© {new Date().getFullYear()} LUMIERE CINEMA</p>
          <small>課堂專題展示 · 模擬購票，無實際付款與出票</small>
        </div>
        <button className="text-link" onClick={() => setModal("about")}>
          關於本專題
          <ArrowUpRight size={15} />
        </button>
      </footer>
      {notice && (
        <div className="toast" role="status">
          <Info size={18} />
          {notice}
          <button
            className="icon-button"
            aria-label="關閉通知"
            onClick={() => setNotice("")}
          >
            <X size={15} />
          </button>
        </div>
      )}
      {modal && (
        <Modal
          title={
            modal === "booking"
              ? "預訂你的電影時光"
              : modal === "orders"
                ? "我的票券"
                : modal === "success"
                  ? "訂票完成"
                  : modal === "about"
                    ? "關於 LUMIERE CINEMA"
                    : activeMovie.title
          }
          onClose={() => setModal(null)}
          wide={modal === "booking"}
        >
          {modal === "detail" && (
            <div className="movie-detail">
              <img
                src={asset(activeMovie.poster)}
                alt={`${activeMovie.title}海報`}
              />
              <div>
                <div className="eyebrow muted">
                  {activeMovie.year} · {activeMovie.format}
                </div>
                <h2>{activeMovie.title}</h2>
                <p className="english-title">{activeMovie.english}</p>
                <div className="movie-meta">
                  <span className="rating-star">
                    <Star size={14} fill="currentColor" />
                    {activeMovie.score}
                  </span>
                  <span>{activeMovie.duration} 分鐘</span>
                  <span className="age">{activeMovie.rating}</span>
                </div>
                <h3>{activeMovie.tagline}</h3>
                <p className="synopsis">{activeMovie.description}</p>
                <dl>
                  <dt>導演</dt>
                  <dd>{activeMovie.director}</dd>
                  <dt>演員</dt>
                  <dd>{activeMovie.cast}</dd>
                </dl>
                {activeMovie.status === "soon" ? (
                  <div className="info-box">
                    即將上映 · 場次尚未開放，敬請期待。
                  </div>
                ) : (
                  <button
                    className="button gold"
                    onClick={() => book(activeMovie)}
                  >
                    選擇場次與座位
                    <ArrowRight size={17} />
                  </button>
                )}
              </div>
            </div>
          )}
          {modal === "booking" && (
            <Booking
              movie={activeMovie}
              venue={venue}
              setVenue={setVenue}
              date={date}
              setDate={setDate}
              time={time}
              setTime={setTime}
              dates={dates}
              orders={orders}
              onSave={(order) => {
                setOrders((previous) => [...previous, order]);
                setConfirmed(order);
                setModal("success");
              }}
            />
          )}
          {modal === "success" && confirmed && (
            <>
              <div className="success-heading">
                <CheckCircle2 size={42} />
                <h2>你的電影時光，已經留好。</h2>
                <p>訂單已儲存於此瀏覽器，可至「我的票券」查看。</p>
              </div>
              <TicketCard order={confirmed} />
              <p className="demo-note">
                模擬訂票完成，未進行扣款、寄送郵件或發出有效入場券。
              </p>
              <button
                className="button gold full-width"
                onClick={() => setModal("orders")}
              >
                查看我的票券
                <Ticket size={17} />
              </button>
            </>
          )}
          {modal === "orders" && (
            <>
              <p className="modal-intro">
                你的下一場好故事，都在這裡。
                <br />
                <small>票券僅保存於目前瀏覽器，清除網站資料後將移除。</small>
              </p>
              {orders.length ? (
                <div className="ticket-list">
                  {[...orders].reverse().map((order) => (
                    <TicketCard key={order.id} order={order} />
                  ))}
                </div>
              ) : (
                <div className="empty-state">
                  <Ticket size={40} />
                  <h3>還沒有預訂的電影</h3>
                  <p>從一部讓你心動的電影開始吧。</p>
                  <button
                    className="button gold"
                    onClick={() => {
                      setModal(null);
                      jump("now");
                    }}
                  >
                    探索電影
                    <ArrowRight size={17} />
                  </button>
                </div>
              )}
            </>
          )}
          {modal === "about" && (
            <div className="about-content">
              <span className="eyebrow muted">A LOVE LETTER TO CINEMA</span>
              <h2>讓好故事，在大銀幕發生。</h2>
              <p>
                LUMIERE CINEMA 是以電影購票為主題的期末專題，使用 React
                開發，提供電影探索、場次選擇、互動選位、票價計算與本機訂單保存。
              </p>
              <p>
                電影排片、影城、評分與售出座位均為示範資料。本網站沒有實際付款、電子郵件寄送或跨裝置座位同步。
              </p>
              <p>海報與劇照來源：TMDB。電影相關素材權利歸各自權利人所有。</p>
              <p>
                UI 靈感參考：
                <a
                  href="https://dribbble.com/shots/26732796-Movie-Ticket-Booking-App-UI-Dark-Mode"
                  target="_blank"
                  rel="noreferrer"
                >
                  Mohan 的 Dark Mode 電影購票設計
                </a>
                、
                <a
                  href="https://dribbble.com/shots/26996572-Movie-Discovery-Ticket-App-UI-Premium-Cinema"
                  target="_blank"
                  rel="noreferrer"
                >
                  Terabit 的 Premium Cinema 設計
                </a>
                。本專題版面與程式為獨立實作。
              </p>
            </div>
          )}
        </Modal>
      )}
    </>
  );
}

function Modal({ title, onClose, wide, children }) {
  const ref = useRef();
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  useEffect(() => {
    const previous = document.activeElement;
    const oldOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    ref.current.focus();
    const handle = (e) => {
      if (e.key === "Escape") closeRef.current();
      if (e.key === "Tab") {
        const els = [
          ...ref.current.querySelectorAll(
            'button, a[href], input, select, [tabindex="0"]',
          ),
        ].filter((el) => !el.disabled && el.getClientRects().length);
        const first = els[0],
          last = els.at(-1);
        if (
          e.shiftKey &&
          (document.activeElement === first ||
            document.activeElement === ref.current)
        ) {
          e.preventDefault();
          last?.focus();
        } else if (
          !e.shiftKey &&
          (document.activeElement === last ||
            document.activeElement === ref.current)
        ) {
          e.preventDefault();
          first?.focus();
        }
      }
    };
    document.addEventListener("keydown", handle);
    return () => {
      document.body.style.overflow = oldOverflow;
      document.removeEventListener("keydown", handle);
      previous?.focus();
    };
  }, []);
  return (
    <div
      className="modal-backdrop"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <section
        className={`modal ${wide ? "wide" : ""}`}
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
      >
        <div className="modal-header">
          <span>{title}</span>
          <button
            className="icon-button"
            aria-label="關閉視窗"
            onClick={onClose}
          >
            <X size={21} />
          </button>
        </div>
        {children}
      </section>
    </div>
  );
}

function Booking({
  movie,
  venue,
  setVenue,
  date,
  setDate,
  time,
  setTime,
  dates,
  orders,
  onSave,
}) {
  const [step, setStep] = useState(0);
  const [seats, setSeats] = useState([]);
  const [students, setStudents] = useState(0);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [currentOrders, setCurrentOrders] = useState(orders);
  const saveLock = useRef(false);
  const key = showKey(movie.id, venue, date, time);
  const occupied = occupiedSeats(currentOrders, key);
  const adults = seats.length - students;
  const total = ticketTotal(adults, students);
  useEffect(() => {
    setSeats([]);
    setStudents(0);
    setError("");
  }, [key]);
  useEffect(() => {
    setCurrentOrders(orders);
  }, [orders]);
  function toggleSeat(seat) {
    setError("");
    if (seats.includes(seat)) {
      setSeats(seats.filter((s) => s !== seat));
      setStudents((n) => Math.min(n, seats.length - 1));
    } else if (seats.length < 6) setSeats([...seats, seat]);
    else setError("每筆訂單最多可選 6 個座位。");
  }
  function submit(e) {
    e.preventDefault();
    if (saveLock.current) return;
    let latest;
    try {
      latest = readOrders();
    } catch {
      setError("無法讀取訂單，請確認瀏覽器允許網站儲存資料後重試。");
      return;
    }
    const conflict = seats.some((s) => occupiedSeats(latest, key).includes(s));
    const validation = validateBooking(
      { seats, adults, students, name, email },
      occupiedSeats(latest, key),
    );
    if (validation) {
      setError(validation);
      if (conflict) {
        setCurrentOrders(latest);
        setSeats(seats.filter((s) => !occupiedSeats(latest, key).includes(s)));
        setStudents(0);
        setStep(0);
      }
      return;
    }
    saveLock.current = true;
    setSaving(true);
    const order = {
      id: `LM-${Date.now().toString(36).toUpperCase()}-${crypto.randomUUID().slice(0, 4).toUpperCase()}`,
      movieId: movie.id,
      venue,
      date,
      time,
      seats: [...seats].sort(),
      adults,
      students,
      total,
      name: name.trim(),
      email: email.trim(),
      showKey: key,
      createdAt: new Date().toISOString(),
    };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify([...latest, order]));
      onSave(order);
    } catch {
      saveLock.current = false;
      setSaving(false);
      setError("訂單儲存失敗，請確認瀏覽器儲存空間與權限後重試。");
    }
  }
  return (
    <div className="booking">
      <div className="booking-steps">
        <span className={step === 0 ? "active" : "complete"}>
          <b>{step > 0 ? <Check size={13} /> : "01"}</b>場次與選位
        </span>
        <i />
        <span className={step === 1 ? "active" : ""}>
          <b>02</b>確認訂票
        </span>
      </div>
      <div className="booking-layout">
        <div className="booking-main">
          {step === 0 ? (
            <>
              <div className="booking-selects">
                <label className="field-label">
                  觀影影城
                  <select
                    value={venue}
                    onChange={(e) => setVenue(e.target.value)}
                  >
                    {venues.map((v) => (
                      <option key={v}>{v}</option>
                    ))}
                  </select>
                </label>
              </div>
              <h3 className="field-heading">
                <CalendarDays size={17} />
                選擇日期
              </h3>
              <div className="date-options">
                {dates.map((d) => (
                  <button
                    key={d.value}
                    className={date === d.value ? "selected" : ""}
                    onClick={() => setDate(d.value)}
                  >
                    <small>{d.day}</small>
                    {d.label}
                  </button>
                ))}
              </div>
              <h3 className="field-heading">
                <Clock3 size={17} />
                選擇場次 <small>{movie.format} · 示範場次</small>
              </h3>
              <div className="time-options">
                {times.map((t) => (
                  <button
                    key={t}
                    className={time === t ? "selected" : ""}
                    onClick={() => setTime(t)}
                  >
                    {t}
                  </button>
                ))}
              </div>
              <div className="seat-heading">
                <h3 className="field-heading">
                  <Armchair size={17} />
                  挑一個好位子
                </h3>
                <small>每筆最多 6 席</small>
              </div>
              <div className="seat-map">
                <div className="screen">
                  <span>SCREEN · 銀幕方向</span>
                </div>
                <div className="seat-grid">
                  {seatRows.map((row) => (
                    <div className="seat-row" key={row}>
                      <span className="row-label">{row}</span>
                      {seatNumbers.map((n) => {
                        const seat = `${row}${n}`;
                        return (
                          <button
                            key={seat}
                            className={`seat ${n === 6 ? "aisle" : ""} ${seats.includes(seat) ? "selected" : ""}`}
                            disabled={occupied.includes(seat)}
                            aria-label={`${seat}${occupied.includes(seat) ? " 已售出" : " 座位"}`}
                            aria-pressed={seats.includes(seat)}
                            onClick={() => toggleSeat(seat)}
                          >
                            {seats.includes(seat) ? <Check size={12} /> : n}
                          </button>
                        );
                      })}
                      <span className="row-label">{row}</span>
                    </div>
                  ))}
                </div>
                <div className="seat-legend">
                  <span>
                    <i />
                    可選座位
                  </span>
                  <span>
                    <i className="gold-seat" />
                    已選座位
                  </span>
                  <span>
                    <i className="sold-seat" />
                    已售出
                  </span>
                </div>
              </div>
            </>
          ) : (
            <form id="checkout" onSubmit={submit} noValidate>
              <h2 className="checkout-title">再一步，好故事即將開始。</h2>
              <p className="modal-intro">確認票種，留下訂票資訊。</p>
              <div className="ticket-type">
                <div>
                  <strong>全票</strong>
                  <small>NT$ 350 / 張</small>
                </div>
                <span>{adults} 張</span>
              </div>
              <div className="ticket-type">
                <div>
                  <strong>學生票</strong>
                  <small>NT$ 300 / 張 · 示範優惠票種</small>
                </div>
                <div className="counter">
                  <button
                    type="button"
                    aria-label="減少學生票"
                    disabled={!students}
                    onClick={() => setStudents(students - 1)}
                  >
                    <Minus size={15} />
                  </button>
                  <span>{students}</span>
                  <button
                    type="button"
                    aria-label="增加學生票"
                    disabled={students >= seats.length}
                    onClick={() => setStudents(students + 1)}
                  >
                    <Plus size={15} />
                  </button>
                </div>
              </div>
              <p className="help-text">
                每增加一張學生票，會自動替換一張全票。
              </p>
              <label className="field-label">
                訂票人姓名
                <input
                  autoComplete="name"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="請輸入姓名"
                  maxLength={60}
                />
              </label>
              <label className="field-label">
                電子郵件
                <input
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your@email.com"
                  maxLength={150}
                />
              </label>
              <div className="info-box">
                <Info size={17} />
                <span>
                  此為課堂展示，無實際付款或寄信。訂單僅儲存於目前瀏覽器，建議使用測試資料。
                </span>
              </div>
            </form>
          )}
          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}
        </div>
        <aside className="booking-summary">
          <div className="summary-film">
            <img src={asset(movie.poster)} alt="" />
            <div>
              <span className="eyebrow muted">YOUR MOVIE</span>
              <h3>{movie.title}</h3>
              <small>
                {movie.format} · {movie.duration} 分鐘
              </small>
              <span className="age">{movie.rating}</span>
            </div>
          </div>
          <dl>
            <dt>影城</dt>
            <dd>{venue}</dd>
            <dt>日期</dt>
            <dd>{date}</dd>
            <dt>場次</dt>
            <dd>{time}</dd>
            <dt>座位</dt>
            <dd className="selected-seats">
              {seats.length ? [...seats].sort().join("、") : "尚未選擇"}
            </dd>
            <dt>票券</dt>
            <dd>
              {adults} 張全票{students > 0 && ` + ${students} 張學生票`}
            </dd>
          </dl>
          <div className="summary-total">
            <span>
              合計金額<small>共 {seats.length} 張票券</small>
            </span>
            <strong>{money(total)}</strong>
          </div>
          {step === 0 ? (
            <button
              className="button gold full-width"
              disabled={!seats.length}
              onClick={() => {
                setError("");
                setStep(1);
              }}
            >
              下一步：確認訂票
              <ArrowRight size={16} />
            </button>
          ) : (
            <>
              <button
                className="button gold full-width"
                type="submit"
                form="checkout"
                disabled={saving}
              >
                {saving ? "儲存中…" : "確認模擬訂票"}
                <Check size={16} />
              </button>
              <button
                className="back-button"
                onClick={() => {
                  setError("");
                  setStep(0);
                }}
              >
                <ChevronLeft size={15} />
                返回修改座位
              </button>
            </>
          )}
          <p className="demo-note">展示專用 · 無實際付款</p>
        </aside>
      </div>
    </div>
  );
}

function TicketCard({ order }) {
  const movie = movies.find((m) => m.id === order.movieId);
  if (!movie) return null;
  return (
    <article className="ticket-card">
      <div className="ticket-top">
        <span>
          <span className="live-dot" />
          模擬訂票完成
        </span>
        <small>{order.id}</small>
      </div>
      <div className="ticket-body">
        <img src={asset(movie.poster)} alt="" />
        <div>
          <h3>{movie.title}</h3>
          <p>{order.venue}</p>
          <strong>
            {order.date} · {order.time}
          </strong>
          <p>座位 {order.seats.join("、")}</p>
          <small>
            {order.adults} 張全票
            {order.students ? ` + ${order.students} 張學生票` : ""} ·{" "}
            {money(order.total)}
          </small>
        </div>
      </div>
      <div className="ticket-bottom">
        <span>{order.name}</span>
        <span>DEMO TICKET · 非有效入場券</span>
      </div>
    </article>
  );
}

createRoot(document.getElementById("root")).render(<App />);
