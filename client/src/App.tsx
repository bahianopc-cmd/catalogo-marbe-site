import {
useCallback,
useEffect,
useRef,
useState,
type CSSProperties,
} from "react";
import { useQuery } from "@tanstack/react-query";
import { ChevronDown, ChevronUp, Lock, Menu, Moon, Search, Sun, X } from "lucide-react";
import { api } from "./api";
import { logoWide } from "./data";
import bgImg from "./assets/bg.jpg";
import { HomeSections, type GoFn } from "./components/HomeSections";
import { ProductsPage } from "./components/ProductsPage";
import { AdminPanel } from "./components/AdminPanel";

type View = "home" | "produtos" | "admin";
type Theme = "dark" | "light";

const THEME_KEY = "marbe-theme";

function storedTheme(): Theme {
  try {
    return localStorage.getItem(THEME_KEY) === "light" ? "light" : "dark";
  } catch {
    return "dark";
  }
}

const SITE_TITLE = "Marbe Solutions — Soluções em Aço Inox | Montes Claros - MG";
const SECTION_IDS = [
  "home",
  "sobre",
  "diferenciais",
  "servicos",
  "catalogo",
  "processo",
  "projetos",
  "clientes",
  "instagram",
  "endereco",
  "contato",
];

function instantScrollTo(y: number) {
  const root = document.documentElement;
  const prev = root.style.scrollBehavior;
  root.style.scrollBehavior = "auto";
  window.scrollTo(0, Math.max(0, y));
  const scroller = document.querySelector("[data-hatch-space-root]");
  if (scroller) scroller.scrollTop = Math.max(0, y);
  root.style.scrollBehavior = prev;
}

function jumpToElement(el: HTMLElement) {
  // scrollIntoView alcança a caixa de rolagem de verdade mesmo quando a
  // janela em si não é quem rola (página embutida em webview/iframe);
  // as seções têm scroll-margin-top para não ficar sob o cabeçalho fixo.
  const root = document.documentElement;
  const prev = root.style.scrollBehavior;
  root.style.scrollBehavior = "auto";
  el.scrollIntoView({ block: "start" });
  root.style.scrollBehavior = prev;
}

export function App() {
  const [theme, setTheme] = useState<Theme>(() => storedTheme());

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      /* tema vale só nesta visita */
    }
  }, [theme]);

  const [view, setView] = useState<View>("home");
  const [menuOpen, setMenuOpen] = useState(false);
  const [toast, setToast] = useState("");
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const mainRef = useRef<HTMLElement | null>(null);
  const pendingSection = useRef<string | null>(null);
  const appliedHash = useRef<string>("");

  const catalog = useQuery({
    queryKey: ["catalog"],
    queryFn: () => api.getCatalog({}),
  });

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(""), 2800);
  }, []);

  /* ---------- Busca na página ---------- */
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchCount, setSearchCount] = useState("");
  const [searchNoResults, setSearchNoResults] = useState(false);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const marksRef = useRef<HTMLElement[]>([]);
  const activeMark = useRef(-1);
  const searchDebounce = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearMarks = useCallback(() => {
    for (const m of marksRef.current) {
      const parent = m.parentNode;
      if (parent) {
        parent.replaceChild(document.createTextNode(m.textContent ?? ""), m);
        parent.normalize();
      }
    }
    marksRef.current = [];
    activeMark.current = -1;
    setSearchCount("");
    setSearchNoResults(false);
  }, []);

  const updateCounter = useCallback(() => {
    const total = marksRef.current.length;
    const q = searchInputRef.current?.value.trim() ?? "";
    if (total === 0) {
      if (q) {
        setSearchCount("Nenhum resultado");
        setSearchNoResults(true);
      } else {
        setSearchCount("");
        setSearchNoResults(false);
      }
    } else {
      setSearchCount(`${activeMark.current + 1}/${total}`);
      setSearchNoResults(false);
    }
  }, []);

  const performSearch = useCallback(() => {
    clearMarks();
    const input = searchInputRef.current;
    const main = mainRef.current;
    if (!input || !main) return;
    const query = input.value.trim();
    if (!query) {
      updateCounter();
      return;
    }
    const regex = new RegExp(
      query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
      "gi",
    );
    const walker = document.createTreeWalker(main, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        const parent = node.parentElement;
        if (!parent) return NodeFilter.FILTER_REJECT;
        const tag = parent.tagName;
        if (tag === "SCRIPT" || tag === "STYLE" || tag === "MARK")
          return NodeFilter.FILTER_REJECT;
        if (parent.closest("header") || parent.closest("[data-search-ui]"))
          return NodeFilter.FILTER_REJECT;
        return node.textContent && regex.test(node.textContent)
          ? NodeFilter.FILTER_ACCEPT
          : NodeFilter.FILTER_REJECT;
      },
    });
    const textNodes: Text[] = [];
    let n: Node | null;
    while ((n = walker.nextNode())) textNodes.push(n as Text);
    const marks: HTMLElement[] = [];
    for (const textNode of textNodes) {
      const text = textNode.textContent ?? "";
      regex.lastIndex = 0;
      const frag = document.createDocumentFragment();
      let last = 0;
      let match: RegExpExecArray | null;
      let any = false;
      while ((match = regex.exec(text))) {
        any = true;
        frag.appendChild(document.createTextNode(text.slice(last, match.index)));
        const mark = document.createElement("mark");
        mark.className = "search-highlight";
        mark.textContent = match[0];
        frag.appendChild(mark);
        marks.push(mark);
        last = match.index + match[0].length;
        if (match[0].length === 0) regex.lastIndex++;
      }
      if (any) {
        frag.appendChild(document.createTextNode(text.slice(last)));
        textNode.parentNode?.replaceChild(frag, textNode);
      }
    }
    marksRef.current = marks;
    activeMark.current = marks.length > 0 ? 0 : -1;
    if (marks.length > 0) {
      const first = marks[0];
      if (first) {
        first.classList.add("search-highlight-active");
        first.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }
    updateCounter();
  }, [clearMarks, updateCounter]);

  const navigateResult = useCallback(
    (dir: "next" | "prev") => {
      const marks = marksRef.current;
      if (marks.length === 0) return;
      const prev = marks[activeMark.current];
      if (prev) prev.classList.remove("search-highlight-active");
      activeMark.current =
        dir === "next"
          ? (activeMark.current + 1) % marks.length
          : (activeMark.current - 1 + marks.length) % marks.length;
      const active = marks[activeMark.current];
      if (active) {
        active.classList.add("search-highlight-active");
        active.scrollIntoView({ behavior: "smooth", block: "center" });
      }
      updateCounter();
    },
    [updateCounter],
  );

  const toggleSearch = useCallback(() => {
    setSearchOpen((open) => {
      if (open) clearMarks();
      return !open;
    });
  }, [clearMarks]);

  useEffect(() => {
    if (searchOpen) searchInputRef.current?.focus();
  }, [searchOpen]);

  /* ---------- Navegação ---------- */
  const applyRoute = useCallback(
    (hash: string, instant: boolean) => {
      const h = hash || "#home";
      appliedHash.current = h;
      setMenuOpen(false);
      // Marcas da busca pertencem à página anterior: limpa ao trocar de
      // página para o contador nunca apontar para um conteúdo que saiu.
      if (marksRef.current.length > 0) clearMarks();
      if (h === "#produtos") {
        setView("produtos");
        document.title = "Nossos Produtos — Marbe Solutions";
        instantScrollTo(0);
        return;
      }
      if (h === "#admin") {
        setView("admin");
        document.title = "Área administrativa — Marbe Solutions";
        instantScrollTo(0);
        return;
      }
      document.title = SITE_TITLE;
      const id = h.replace(/^#/, "");
      if (SECTION_IDS.includes(id)) {
        if (view !== "home") {
          pendingSection.current = id === "home" ? null : id;
          setView("home");
          if (id === "home") instantScrollTo(0);
          return;
        }
        if (id === "home") {
          instantScrollTo(0);
          return;
        }
        const el = document.getElementById(id);
        if (el) jumpToElement(el);
        return;
      }
      if (view !== "home") setView("home");
      if (instant) instantScrollTo(0);
    },
    [view, clearMarks],
  );

  useEffect(() => {
    if (view === "home" && pendingSection.current) {
      const id = pendingSection.current;
      pendingSection.current = null;
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          const el = document.getElementById(id);
          if (el) jumpToElement(el);
        });
      });
    }
  }, [view]);

  const go: GoFn = useCallback(
    (hash: string) => {
      applyRoute(hash, true);
      if (window.location.hash !== hash) {
        try {
          history.pushState(null, "", hash);
          appliedHash.current = hash;
        } catch {
          appliedHash.current = "";
          window.location.hash = hash;
        }
      }
    },
    [applyRoute],
  );

  useEffect(() => {
    applyRoute(window.location.hash || "#home", false);
    function onHashChange() {
      if (window.location.hash === appliedHash.current) return;
      applyRoute(window.location.hash || "#home", false);
    }
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape" && searchOpen) toggleSearch();
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [searchOpen, toggleSearch]);

  const NAV: { label: string; hash: string }[] = [
    { label: "Home", hash: "#home" },
    { label: "Serviços", hash: "#servicos" },
    { label: "Catálogo", hash: "#catalogo" },
    { label: "Nossos Produtos", hash: "#produtos" },
    { label: "Localização", hash: "#endereco" },
    { label: "Contato", hash: "#contato" },
  ];

  return (
    <div
      className="min-h-screen"
      style={{ paddingTop: "var(--header-h)" }}
    >
      <div
        className="marbe-bg"
        style={
          {
            backgroundImage:
              theme === "light"
                ? `linear-gradient(rgba(242,245,249,.93), rgba(242,245,249,.97)), url(${bgImg})`
                : `linear-gradient(rgba(3,5,10,.90), rgba(3,5,10,.95)), url(${bgImg})`,
            backgroundPosition: "center",
            backgroundSize: "cover",
            backgroundRepeat: "no-repeat",
          } as CSSProperties
        }
        aria-hidden="true"
      />

      {/* ===== Header ===== */}
      <header className="fixed top-0 left-0 right-0 z-[200] bg-[var(--header-bg)] backdrop-blur-[10px] border-b border-[var(--border)]">
        <div className="flex items-center gap-5 h-[var(--header-h)] w-full px-6 max-[640px]:px-4">
          <a
            href="#home"
            className="shrink-0 flex items-center"
            aria-label="Marbe Solutions — início"
            onClick={(e) => {
              e.preventDefault();
              go("#home");
            }}
          >
            <img src={logoWide} alt="MARBE — Soluções em Aço Inox" className="header-logo h-[46px] max-[1240px]:h-[38px] w-auto" />
          </a>
          <nav
            className={
              "ml-auto flex gap-[2px] items-center max-[1240px]:gap-0 " +
              (menuOpen
                ? "max-[1240px]:flex max-[1240px]:absolute max-[1240px]:top-[var(--header-h)] max-[1240px]:left-0 max-[1240px]:right-0 max-[1240px]:bg-[var(--menu-bg)] max-[1240px]:border-b max-[1240px]:border-[var(--border)] max-[1240px]:flex-col max-[1240px]:items-stretch max-[1240px]:px-4 max-[1240px]:pt-[10px] max-[1240px]:pb-[14px] max-[1240px]:ml-0"
                : "max-[1240px]:hidden")
            }
            aria-label="Navegação principal"
          >
            {NAV.map((item) => (
              <a
                key={item.hash}
                href={item.hash}
                className="no-underline text-[14.5px] font-medium px-[7px] py-[9px] rounded-[7px] text-[var(--nav-text)] whitespace-nowrap hover:text-[var(--accent)] max-[1240px]:px-[10px] max-[1240px]:py-3 max-[1240px]:text-[17px] max-[1240px]:border-b max-[1240px]:border-[var(--border)] max-[1240px]:last:border-b-0 min-h-[44px] flex items-center"
                onClick={(e) => {
                  e.preventDefault();
                  go(item.hash);
                }}
              >
                {item.label}
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-[6px] ml-[6px] max-[1240px]:ml-auto">
            <button
              type="button"
              className="relative bg-[var(--header-btn-bg)] border border-[var(--border)] text-[var(--header-icon-text)] w-11 h-11 rounded-[9px] grid place-items-center cursor-pointer hover:border-[var(--accent)] hover:text-[var(--accent)]"
              aria-label={theme === "dark" ? "Mudar para tema claro" : "Mudar para tema escuro"}
              title={theme === "dark" ? "Tema claro" : "Tema escuro"}
              aria-pressed={theme === "light"}
              onClick={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}
            >
              {theme === "dark" ? <Sun size={21} /> : <Moon size={21} />}
            </button>
            <button
              type="button"
              className="relative bg-[var(--header-btn-bg)] border border-[var(--border)] text-[var(--header-icon-text)] w-11 h-11 rounded-[9px] grid place-items-center cursor-pointer hover:border-[var(--accent)] hover:text-[var(--accent)]"
              aria-label="Pesquisar na página"
              title="Pesquisar na página"
              onClick={toggleSearch}
            >
              <Search size={21} />
            </button>
            <button
              type="button"
              className="relative bg-[var(--header-btn-bg)] border border-[var(--border)] text-[var(--header-icon-text)] w-11 h-11 rounded-[9px] place-items-center cursor-pointer hover:border-[var(--accent)] hover:text-[var(--accent)] hidden max-[1240px]:grid"
              aria-label={menuOpen ? "Fechar menu" : "Abrir menu"}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((o) => !o)}
            >
              {menuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </header>

      {/* ===== Barra de pesquisa ===== */}
      {searchOpen && (
        <div
          data-search-ui
          className="fixed left-0 right-0 z-[190] px-5 py-[10px] bg-[var(--search-bg)] border-b-2 border-[var(--accent)] shadow-[0_8px_24px_rgba(0,0,0,.5)] max-[640px]:px-3"
          style={{ top: "var(--header-h)" }}
          role="search"
        >
          <div className="max-w-[1200px] mx-auto w-full flex items-center gap-2">
            <Search size={18} className="shrink-0 opacity-70" />
            <input
              ref={searchInputRef}
              type="text"
              placeholder="Pesquisar na página..."
              autoComplete="off"
              aria-label="Pesquisar na página"
              className="flex-1 min-w-0 px-[14px] py-[10px] bg-[var(--search-input-bg)] border border-[var(--search-input-border)] rounded-[7px] text-[var(--text)] text-base outline-none placeholder:text-[var(--placeholder)] focus:border-[var(--accent)] min-h-[44px]"
              onChange={() => {
                if (searchDebounce.current) clearTimeout(searchDebounce.current);
                searchDebounce.current = setTimeout(performSearch, 250);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  navigateResult(e.shiftKey ? "prev" : "next");
                }
              }}
            />
            <span
              className={
                "shrink-0 text-sm whitespace-nowrap min-w-[86px] max-[640px]:min-w-[56px] max-[640px]:text-[12.5px] text-center " +
                (searchNoResults ? "text-[var(--error-text)]" : "text-[var(--dim)]")
              }
              aria-live="polite"
            >
              {searchCount}
            </span>
            <button
              type="button"
              className="shrink-0 grid place-items-center w-[38px] h-[38px] bg-[var(--search-btn-bg)] border border-[var(--border)] rounded-[7px] cursor-pointer text-[var(--text)] hover:bg-[var(--accent)] hover:text-white"
              title="Resultado anterior"
              aria-label="Resultado anterior"
              onClick={() => navigateResult("prev")}
            >
              <ChevronUp size={16} />
            </button>
            <button
              type="button"
              className="shrink-0 grid place-items-center w-[38px] h-[38px] bg-[var(--search-btn-bg)] border border-[var(--border)] rounded-[7px] cursor-pointer text-[var(--text)] hover:bg-[var(--accent)] hover:text-white"
              title="Próximo resultado"
              aria-label="Próximo resultado"
              onClick={() => navigateResult("next")}
            >
              <ChevronDown size={16} />
            </button>
            <button
              type="button"
              className="shrink-0 grid place-items-center w-[38px] h-[38px] bg-[var(--search-btn-bg)] border border-[var(--border)] rounded-[7px] cursor-pointer text-[var(--text)] hover:bg-[var(--accent)] hover:text-white"
              title="Fechar pesquisa"
              aria-label="Fechar pesquisa"
              onClick={toggleSearch}
            >
              <X size={17} />
            </button>
          </div>
        </div>
      )}

      <main ref={mainRef}>
        {view === "home" && <HomeSections go={go} />}
        {view === "produtos" && <ProductsPage catalog={catalog.data} />}
        {view === "admin" && (
          <AdminPanel catalog={catalog.data} showToast={showToast} />
        )}

        {view !== "admin" && (
          <div className="wrap-x pb-10 pt-2 flex justify-center">
            <a
              href="#admin"
              onClick={(e) => {
                e.preventDefault();
                go("#admin");
              }}
              className="inline-flex items-center gap-2 text-[13px] text-[var(--dim)] hover:text-[var(--accent)] no-underline py-3 px-4 min-h-[44px]"
              aria-label="Acesso à área administrativa"
            >
              <Lock size={13} />
              Área administrativa
            </a>
          </div>
        )}
      </main>

      <div className={`toast-marbe ${toast ? "show" : ""}`} role="status">
        {toast}
      </div>
    </div>
  );
}
