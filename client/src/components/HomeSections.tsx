import type { ReactNode } from "react";
import {
CalendarCheck,
Clock,
GraduationCap,
Layers,
PencilRuler,
ShieldCheck,
} from "lucide-react";
import {
CLIENTS,
DIFFERENTIALS,
INSTAGRAM_URL,
LINKEDIN_URL,
MAP_EMBED_URL,
SERVICES,
aboutLogo,
waLink,
type Differential,
} from "../data";
import { Fan } from "./Fan";

export type GoFn = (hash: string) => void;

function Anchor({
  go,
  hash,
  className,
  children,
  ariaLabel,
}: {
  go: GoFn;
  hash: string;
  className?: string;
  children: ReactNode;
  ariaLabel?: string;
}) {
  return (
    <a
      href={hash}
      className={className}
      aria-label={ariaLabel}
      onClick={(e) => {
        e.preventDefault();
        go(hash);
      }}
    >
      {children}
    </a>
  );
}

const DIF_ICONS: Record<Differential["icon"], ReactNode> = {
  clock: <Clock size={24} strokeWidth={1.9} />,
  calendar: <CalendarCheck size={24} strokeWidth={1.9} />,
  cap: <GraduationCap size={24} strokeWidth={1.9} />,
  pencil: <PencilRuler size={24} strokeWidth={1.9} />,
  shield: <ShieldCheck size={24} strokeWidth={1.9} />,
  layers: <Layers size={24} strokeWidth={1.9} />,
};

function WhatsAppGlyph() {
  return (
    <svg width="19" height="19" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.2 14.2c-.3.8-1.7 1.6-2.4 1.6-.6.1-1.4.1-2.3-.1a19 19 0 0 1-2.1-.8c-3.7-1.6-6.1-5.3-6.3-5.6-.2-.2-1.5-2-1.5-3.8s.9-2.7 1.3-3c.3-.4.7-.5.9-.5h.7c.2 0 .5 0 .8.6l1 2.4c.1.2.1.4 0 .6l-.5.7-.5.6c-.2.2-.3.4-.1.7.2.3.9 1.5 2 2.4 1.4 1.2 2.5 1.6 2.9 1.7.3.2.5.1.7-.1l1-1.2c.2-.3.4-.2.7-.1l2.4 1.1c.3.2.5.3.6.4 0 .1 0 .7-.2 1.3Z" />
    </svg>
  );
}

const STEPS_ORDER = [
  { b: "Consulta e medidas", s: "Você conta a aplicação, as medidas e o prazo. Se precisar, trabalhamos a partir de desenho ou amostra." },
  { b: "Projeto", s: "A peça é desenhada e conferida: liga do inox (304 ou 316), espessura, fixação e acabamento." },
  { b: "Fabricação", s: "Corte, dobra, solda e montagem na nossa fábrica, com conferência dimensional." },
  { b: "Acabamento", s: "Polimento ou escovado, limpeza das soldas e inspeção final da peça." },
  { b: "Entrega e instalação", s: "Entrega combinada e, quando o serviço pede, instalação e ajustes no local." },
];

const STEPS_PROJECT = [
  { b: "Medição no local", s: "Nossa equipe vai até a sua empresa e tira as medidas do espaço e da aplicação." },
  { b: "Desenho técnico aprovado", s: "O projeto é desenhado e você aprova o desenho técnico antes da fabricação." },
  { b: "Fabricação sob medida", s: "Produção em aço inox exatamente nas medidas e especificações do projeto aprovado." },
];

function Steps({ items }: { items: { b: string; s: string }[] }) {
  return (
    <ol className="list-none m-0 p-0">
      {items.map((st, i) => (
        <li
          key={st.b}
          className="flex gap-[14px] py-[13px] border-t border-[var(--border)] first:border-t-0"
        >
          <span className="shrink-0 w-9 h-9 rounded-full bg-[rgba(0,132,255,.14)] text-[var(--accent)] font-bold text-[17px] grid place-items-center">
            {i + 1}
          </span>
          <div>
            <b className="block text-[16.5px]">{st.b}</b>
            <span className="text-[var(--ink2)] text-[14.5px] leading-normal font-light">
              {st.s}
            </span>
          </div>
        </li>
      ))}
    </ol>
  );
}

export function HomeSections({ go }: { go: GoFn }) {
  return (
    <>
      {/* ===== Hero ===== */}
      <div id="home" className="min-h-[calc(118vh-var(--header-h))] flex items-center py-24 max-[640px]:min-h-[calc(108vh-var(--header-h))] max-[640px]:py-[72px]">
        <div className="wrap-x w-full">
          <div className="fade-in max-w-[980px]">
            <h1 className="text-[clamp(44px,7.2vw,80px)] max-[640px]:text-[clamp(38px,10.5vw,52px)] font-black leading-[1.08] uppercase mb-[26px]">
              Qualidade, inovação e{" "}
              <em className="not-italic text-[var(--accent)]">soluções em inox</em>
            </h1>
            <p className="text-[clamp(18px,2.4vw,23px)] max-[640px]:text-[18.5px] font-light leading-[1.8] text-[var(--hero-text)] mb-9 max-w-[860px]">
              Empresa comprometida com a conformidade de seus processos e atividades, atendendo aos mais rigorosos padrões de gestão da qualidade e às normas de certificação. Contamos com uma equipe altamente engajada e determinante, unida na busca contínua pela excelência e pelo alcance dos nossos objetivos.
            </p>
            <div className="flex gap-3 flex-wrap">
              <Anchor go={go} hash="#servicos" className="btn-marbe">
                Encontre a melhor solução
              </Anchor>
              <Anchor go={go} hash="#catalogo" className="btn-marbe btn-ghost-marbe">
                Ver o catálogo
              </Anchor>
            </div>
          </div>
        </div>
      </div>

      {/* ===== Quem Nós Somos ===== */}
      <section className="blk" id="sobre">
        <div className="wrap-x">
          <h2 className="sec-title">
            Quem <span>Nós Somos</span>
          </h2>
          <div className="flex max-[820px]:flex-col bg-transparent border border-[var(--about-border)] rounded-[var(--radius)] overflow-hidden items-stretch">
            <div className="flex-[0_0_42%] max-[820px]:flex-none flex items-center justify-center p-4">
              <img
                src={aboutLogo}
                alt="Logo MB da Marbe Solutions — engrenagem prata com fundo transparente"
                loading="lazy"
                className="about-logo-img max-h-[340px] w-auto object-contain"
              />
            </div>
            <div className="relative px-8 py-[30px] max-[820px]:px-5 max-[820px]:py-6 flex flex-col justify-center gap-[6px] before:content-[''] before:absolute before:left-0 before:top-[18px] before:bottom-[18px] before:w-[3px] before:bg-[var(--divider)] before:rounded-full max-[820px]:before:left-5 max-[820px]:before:right-5 max-[820px]:before:top-0 max-[820px]:before:bottom-auto max-[820px]:before:w-auto max-[820px]:before:h-[3px]">
              <h3 className="text-[27px] font-bold mb-2">MARBE SOLUTIONS</h3>
              <p className="text-[16.5px] text-[var(--ink2)] leading-[1.75] py-[5px] font-light">
                Fundada em 2014, a Marbe Solutions é uma empresa especializada em soluções para a indústria farmacêutica, atuando na fabricação de peças personalizadas, montagem de equipamentos e manutenção industrial.
              </p>
              <p className="text-[16.5px] text-[var(--ink2)] leading-[1.75] py-[5px] font-light">
                Ao longo de sua trajetória, ampliou sua área de atuação e passou a desenvolver projetos e soluções sob medida, em conformidade com as normas e regulamentações brasileiras. Esse compromisso garante qualidade, segurança e excelência em cada entrega.
              </p>
              <Anchor go={go} hash="#servicos" className="btn-marbe self-start mt-[14px]">
                Saiba mais
              </Anchor>
            </div>
          </div>
        </div>
      </section>

      {/* ===== Diferenciais ===== */}
      <section className="blk" id="diferenciais">
        <div className="wrap-x">
          <h2 className="sec-title">
            Nossos <span>Diferenciais</span>
          </h2>
          <p className="sec-sub">
            Na Marbe Solutions, cada projeto é conduzido com excelência, responsabilidade e foco em resultados. Nossos diferenciais refletem o compromisso em entregar soluções de manutenção industrial que atendem aos mais altos padrões do setor farmacêutico.
          </p>
          <div className="grid grid-cols-3 max-[920px]:grid-cols-2 max-[560px]:grid-cols-1 gap-4">
            {DIFFERENTIALS.map((d) => (
              <div
                key={d.t}
                className="bg-[var(--card-bg)] border border-[var(--border)] rounded-[var(--radius)] p-6"
              >
                <span className="text-[var(--accent)] block mb-3">{DIF_ICONS[d.icon]}</span>
                <h3 className="text-[18px] font-bold mb-[6px]">{d.t}</h3>
                <p className="text-[var(--dim)] text-[14.5px] leading-[1.55] font-light">{d.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== Serviços ===== */}
      <section className="blk" id="servicos">
        <div className="wrap-x">
          <h2 className="sec-title">
            Nossos <span>Serviços</span>
          </h2>
          <p className="sec-sub">
            Frentes de trabalho em aço inox — toque em “Solicitar Orçamento” para pedir o seu pelo WhatsApp.
          </p>
          <div className="flex flex-wrap justify-center gap-4 max-[640px]:gap-3">
            {SERVICES.map((s) => (
              <article
                key={s.id}
                className="group service-card flex-[0_1_calc(25%-12px)] max-[920px]:flex-[0_1_calc(50%-8px)] max-[640px]:flex-[0_1_calc(50%-6px)] text-center border border-[var(--border)] rounded-[var(--radius)] px-[18px] pt-[26px] pb-[22px] max-[640px]:px-[10px] max-[640px]:pt-4 max-[640px]:pb-[14px] bg-[var(--card-bg)] hover:bg-[var(--service-hover-bg)] transition-colors flex flex-col items-center gap-[6px] max-[640px]:gap-1"
              >
                <img src={s.icon} alt="" loading="lazy" className="service-icon w-[150px] h-[150px] max-[640px]:w-full max-[640px]:h-[88px] object-contain" />
                <h3 className="text-[19px] max-[640px]:text-[13.5px] text-[var(--text)] group-hover:text-[#0a1220] font-bold uppercase leading-[1.3] max-[640px]:leading-[1.25] min-h-[50px] max-[640px]:min-h-[36px] flex items-center">
                  {s.name}
                </h3>
                <p className="text-[14.5px] max-[640px]:text-[12.5px] text-[var(--dim)] group-hover:text-[#3c4a5c] leading-[1.55] max-[640px]:leading-[1.45] font-light">
                  {s.short}
                </p>
                <div className="mt-auto pt-3 max-[640px]:pt-2 max-[640px]:w-full">
                  <a
                    className="btn-marbe service-btn"
                    href={waLink(`Olá! Gostaria de solicitar um orçamento para o serviço de ${s.name}.`)}
                    target="_blank"
                    rel="noopener"
                  >
                    Solicitar Orçamento
                  </a>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ===== Catálogo (leque) ===== */}
      <section className="blk" id="catalogo">
        <div className="wrap-x">
          <h2 className="sec-title">
            Catálogo de <span>Produtos</span>
          </h2>
        </div>
        <Fan />
      </section>

      {/* ===== Como Trabalhamos ===== */}
      <section className="blk" id="processo">
        <div className="wrap-x">
          <h2 className="sec-title">
            Como <span>Trabalhamos</span>
          </h2>
          <p className="sec-sub">Do primeiro contato à entrega, cada peça passa pelo mesmo cuidado.</p>
          <div className="grid grid-cols-2 max-[860px]:grid-cols-1 gap-4 items-stretch">
            <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-[var(--radius)] p-6 h-full flex flex-col">
              <h3 className="text-2xl uppercase m-0 mb-[6px] font-bold">Do pedido à entrega</h3>
              <p className="text-[var(--ink2)] m-0 mb-[14px] leading-[1.6] font-light">
                Você pode partir de um produto do catálogo ou de uma ideia — a gente transforma em peça pronta.
              </p>
              <Steps items={STEPS_ORDER} />
            </div>
            <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-[var(--radius)] p-6 h-full flex flex-col">
              <h3 className="text-2xl uppercase m-0 mb-[6px] font-bold">Inox 304 ou 316?</h3>
              <p className="text-[var(--ink2)] m-0 mb-[14px] leading-[1.6] font-light">
                Os dois são aço inoxidável austenítico. A diferença está na resistência à corrosão:
              </p>
              <div className="flex gap-3 max-[480px]:flex-col">
                <div className="flex-1 bg-[var(--surface-alt)] border border-[var(--border)] rounded-xl p-4">
                  <b className="text-[32px] block leading-none font-black">304</b>
                  <span className="font-bold text-[13px] tracking-[.08em] uppercase text-[var(--accent)] block my-[5px] mb-2">O mais usado</span>
                  <p className="m-0 text-sm text-[var(--ink2)] leading-[1.55] font-light">
                    Ideal para cozinhas, bancadas, expositores e uso geral. Ótimo custo-benefício e fácil de limpar.
                  </p>
                </div>
                <div className="flex-1 bg-[var(--surface-alt)] border border-[var(--border)] rounded-xl p-4">
                  <b className="text-[32px] block leading-none font-black">316</b>
                  <span className="font-bold text-[13px] tracking-[.08em] uppercase text-[var(--accent)] block my-[5px] mb-2">Mais resistente</span>
                  <p className="m-0 text-sm text-[var(--ink2)] leading-[1.55] font-light">
                    Com molibdênio na liga, aguenta melhor ambientes agressivos, químicos e maresia. Indicado para indústria e laboratório.
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2 mt-4">
                {["Cozinhas industriais", "Açougues e supermercados", "Restaurantes", "Indústria farmacêutica", "Laboratórios", "Indústria alimentícia", "Hospitais e clínicas"].map(
                  (seg) => (
                    <span
                      key={seg}
                      className="bg-[var(--surface-alt)] border border-[var(--border)] rounded-full px-[13px] py-2 text-sm font-medium text-[var(--ink2)]"
                    >
                      {seg}
                    </span>
                  ),
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== Projetos Personalizados ===== */}
      <section className="blk" id="projetos">
        <div className="wrap-x">
          <h2 className="sec-title">
            Projetos <span>Personalizados</span>
          </h2>
          <p className="sec-sub">Cada projeto desenhado do zero — soluções em aço inox 304 para a indústria farmacêutica.</p>
          <div className="max-w-[640px] w-full mx-auto flex flex-col items-start">
            <Steps items={STEPS_PROJECT} />
            <a
              className="btn-marbe self-center mt-4"
              href={waLink("Olá! Quero um orçamento de projeto personalizado em aço inox.")}
              target="_blank"
              rel="noopener"
            >
              <WhatsAppGlyph />
              Orçamento pelo WhatsApp
            </a>
          </div>
        </div>
      </section>

      {/* ===== Clientes ===== */}
      <section className="blk" id="clientes">
        <div className="wrap-x">
          <h2 className="sec-title">
            Nossos <span>Clientes</span>
          </h2>
          <p className="sec-sub">Empresas que confiam nas soluções em inox da MARBE.</p>
          <div className="grid grid-cols-4 max-[920px]:grid-cols-3 max-[560px]:grid-cols-2 gap-4 items-center">
            {CLIENTS.map((c) => (
              <div
                key={c.name}
                className="bg-[var(--card-bg)] border border-[var(--border)] rounded-[var(--radius)] p-5 grid place-items-center min-h-[110px]"
              >
                <img src={c.img} alt={c.name} loading="lazy" className="max-h-[64px] w-auto object-contain" />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== Redes Sociais ===== */}
      <section className="blk" id="instagram">
        <div className="wrap-x">
          <h2 className="sec-title">
            Nossas <span>Redes Sociais</span>
          </h2>
          <p className="sec-sub">
            Acompanhe a Marbe nas redes sociais e fique por dentro dos nossos projetos, bastidores e novidades em aço inox.
          </p>
          <div className="flex justify-center">
            <div className="flex gap-4 flex-wrap justify-center max-w-[720px]">
              <a
                className="flex items-center gap-4 bg-[var(--card-bg)] border border-[var(--border)] rounded-[var(--radius)] px-6 py-5 no-underline hover:border-[var(--accent)] transition-colors min-h-[44px]"
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener"
                aria-label="Instagram da Marbe Solutions — @marbe_solutions"
              >
                <span className="text-[var(--accent)]">
                  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                    <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" />
                    <circle cx="12" cy="12" r="4.2" />
                    <circle cx="17.6" cy="6.4" r="1.15" fill="currentColor" stroke="none" />
                  </svg>
                </span>
                <span>
                  <span className="block text-[13px] uppercase tracking-[.06em] text-[var(--dim)]">Instagram</span>
                  <span className="block text-[17px] font-bold whitespace-nowrap">@marbe_solutions</span>
                  <span className="block text-sm text-[var(--accent)]">Visitar o perfil →</span>
                </span>
              </a>
              <a
                className="flex items-center gap-4 bg-[var(--card-bg)] border border-[var(--border)] rounded-[var(--radius)] px-6 py-5 no-underline hover:border-[var(--accent)] transition-colors min-h-[44px]"
                href={LINKEDIN_URL}
                target="_blank"
                rel="noopener"
                aria-label="LinkedIn da Marbe Solutions — marbe-solutions"
              >
                <span className="text-[var(--accent)]">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M4.98 3.5C4.98 4.88 3.87 6 2.5 6S0 4.88 0 3.5 1.12 1 2.5 1s2.48 1.12 2.48 2.5zM.24 8.31h4.52V23H.24V8.31zM8.34 8.31h4.33v2h.06c.6-1.14 2.08-2.34 4.28-2.34 4.58 0 5.42 3.01 5.42 6.92V23h-4.52v-7.1c0-1.7-.03-3.88-2.37-3.88-2.37 0-2.73 1.85-2.73 3.76V23H8.34V8.31z" />
                  </svg>
                </span>
                <span>
                  <span className="block text-[13px] uppercase tracking-[.06em] text-[var(--dim)]">LinkedIn</span>
                  <span className="block text-[17px] font-bold whitespace-nowrap">marbe-solutions</span>
                  <span className="block text-sm text-[var(--accent)]">Visitar o perfil →</span>
                </span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ===== Localização ===== */}
      <section className="blk" id="endereco">
        <div className="wrap-x">
          <h2 className="sec-title">
            Nossa <span>Localização</span>
          </h2>
          <div className="flex gap-5 items-stretch max-[860px]:flex-col">
            <iframe
              className="flex-1 min-h-[340px] w-full rounded-[var(--radius)] border border-[var(--border)]"
              title="Mapa — Marbe Solutions, Rua Dom Aristides Porto, 55, Montes Claros MG"
              src={MAP_EMBED_URL}
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
            <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-[var(--radius)] p-6 flex flex-col justify-center min-w-[260px]">
              <b className="text-xl block mb-2">Marbe Solutions</b>
              <p className="text-[var(--ink2)] leading-[1.65] font-light m-0">
                Rua Dom Aristides Porto, 55 — Alto São João
                <br />
                Montes Claros — MG · CEP 39400-213
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ===== Contato ===== */}
      <section className="blk" id="contato">
        <div className="wrap-x">
          <h2 className="sec-title">
            Entre em <span>Contato</span>
          </h2>
          <p className="sec-sub">
            Estamos à disposição para atender sua empresa com soluções técnicas de excelência para o setor farmacêutico. Conte com a Marbe Solutions.
          </p>
          <div className="grid grid-cols-3 max-[920px]:grid-cols-1 gap-4">
            <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-[var(--radius)] p-6">
              <h3 className="text-[19px] font-bold uppercase mb-4">Telefones e WhatsApp</h3>
              <a className="block py-2 no-underline text-[17px] min-h-[44px]" href="tel:+5538988365865">
                (38) 9 8836-5865
                <small className="block text-[var(--dim)] text-[13px]">WhatsApp</small>
              </a>
              <a className="block py-2 no-underline text-[17px] min-h-[44px]" href="tel:+5538988331020">
                (38) 9 8833-1020
                <small className="block text-[var(--dim)] text-[13px]">WhatsApp</small>
              </a>
              <a className="block py-2 no-underline text-[17px] min-h-[44px]" href="tel:+553832166184">
                (38) 3216-6184
                <small className="block text-[var(--dim)] text-[13px]">Telefone fixo</small>
              </a>
            </div>
            <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-[var(--radius)] p-6">
              <h3 className="text-[19px] font-bold uppercase mb-4">E-mail</h3>
              <a className="block py-2 no-underline text-[17px] min-h-[44px] break-all" href="mailto:comercial1@grupombsolutions.com.br">
                comercial1@grupombsolutions.com.br
                <small className="block text-[var(--dim)] text-[13px]">Setor comercial</small>
              </a>
              <a
                className="block py-2 no-underline text-[17px] min-h-[44px]"
                href={waLink("Olá! Quero um orçamento com a Marbe Solutions.")}
                target="_blank"
                rel="noopener"
              >
                Pedir orçamento pelo WhatsApp
                <small className="block text-[var(--dim)] text-[13px]">Resposta no horário comercial</small>
              </a>
            </div>
            <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-[var(--radius)] p-6">
              <h3 className="text-[19px] font-bold uppercase mb-4">Endereço</h3>
              <p className="py-2 text-[17px] m-0 leading-[1.5]">
                Rua Dom Aristides Porto, 55 — Alto São João
                <small className="block text-[var(--dim)] text-[13px]">Montes Claros — MG · CEP 39400-213</small>
              </p>
              <Anchor go={go} hash="#endereco" className="block py-2 no-underline text-[17px] min-h-[44px]">
                Ver no mapa
                <small className="block text-[var(--dim)] text-[13px]">Nossa localização</small>
              </Anchor>
            </div>
          </div>
          <div className="grid grid-cols-3 max-[920px]:grid-cols-1 gap-4 mt-4">
            <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-[var(--radius)] p-6">
              <h3 className="text-[21px] font-black uppercase mb-2">
                Nossa <span className="text-[var(--accent)]">Missão</span>
              </h3>
              <p className="text-[var(--ink2)] leading-[1.65] font-light m-0">
                Entregar soluções em aço inox com qualidade, segurança e precisão, atendendo às exigências da indústria farmacêutica.
              </p>
            </div>
            <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-[var(--radius)] p-6">
              <h3 className="text-[21px] font-black uppercase mb-2">
                Nossa <span className="text-[var(--accent)]">Visão</span>
              </h3>
              <p className="text-[var(--ink2)] leading-[1.65] font-light m-0">
                Ser reconhecida como referência em soluções em aço inox para a indústria, pela confiança, excelência e compromisso com a qualidade.
              </p>
            </div>
            <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-[var(--radius)] p-6">
              <h3 className="text-[21px] font-black uppercase mb-2">
                Nossos <span className="text-[var(--accent)]">Valores</span>
              </h3>
              <ul className="text-[var(--ink2)] leading-[1.9] font-light m-0 pl-[18px]">
                <li>Ética e transparência</li>
                <li>Qualidade em cada detalhe</li>
                <li>Segurança em todos os processos</li>
                <li>Compromisso com clientes e prazos</li>
                <li>Busca constante pela excelência</li>
              </ul>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
