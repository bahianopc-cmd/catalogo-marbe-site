// Conteúdo do site Catálogo MARBE — transcrito do site atual da MARBE
// (textos, serviços, categorias, fotos e clientes reais da empresa).

import logoWide from "./assets/logo-wide.png";
import aboutLogo from "./assets/about-logo.png";
import menu1 from "./assets/menu-1.png";
import menu2 from "./assets/menu-2.png";
import menu3 from "./assets/menu-3.png";
import menu4 from "./assets/menu-4.png";
import menu5 from "./assets/menu-5.png";
import menu6 from "./assets/menu-6.png";
import prodArmarios from "./assets/prod-armarios.jpg";
import prodBancadas from "./assets/prod-bancadas.jpg";
import prodBancos from "./assets/prod-bancos.jpg";
import prodCaixas from "./assets/prod-caixas.jpg";
import prodCarrinhos from "./assets/prod-carrinhos.jpg";
import prodCorrimao from "./assets/prod-corrimao.jpg";
import prodEstantes from "./assets/prod-estantes.jpg";
import prodInfra from "./assets/prod-infra.jpg";
import prodRalos from "./assets/prod-ralos.jpg";
import prodSolucoes from "./assets/prod-solucoes.jpg";
import prodTubulacao from "./assets/prod-tubulacao.jpg";
import cat01 from "./assets/cat-01.jpg";
import cat02 from "./assets/cat-02.jpg";
import cat03 from "./assets/cat-03.jpg";
import cat04 from "./assets/cat-04.jpg";
import cat05 from "./assets/cat-05.jpg";
import cat06 from "./assets/cat-06.jpg";
import cat07 from "./assets/cat-07.jpg";
import cat08 from "./assets/cat-08.jpg";
import cat09 from "./assets/cat-09.jpg";
import cat10 from "./assets/cat-10.jpg";
import cat11 from "./assets/cat-11.jpg";
import cat12 from "./assets/cat-12.jpg";
import cat13 from "./assets/cat-13.jpg";
import cat14 from "./assets/cat-14.jpg";
import cat15 from "./assets/cat-15.jpg";
import cat16 from "./assets/cat-16.jpg";
import cat17 from "./assets/cat-17.jpg";
import cat18 from "./assets/cat-18.jpg";
import cat19 from "./assets/cat-19.jpg";
import cat20 from "./assets/cat-20.jpg";
import cat21 from "./assets/cat-21.jpg";
import bancada from "./assets/bancada.webp";
import expositor from "./assets/expositor.webp";
import conexoes from "./assets/conexoes.webp";
import steel from "./assets/steel.jpg";
import cliente1 from "./assets/cliente-1.png";
import cliente2 from "./assets/cliente-2.png";
import cliente3 from "./assets/cliente-3.png";
import cliente4 from "./assets/cliente-4.png";
import cliente5 from "./assets/cliente-5.png";
import cliente6 from "./assets/cliente-6.png";
import cliente7 from "./assets/cliente-7.png";
import cliente8 from "./assets/cliente-8.png";
import cliente9 from "./assets/cliente-9.png";
import cliente10 from "./assets/cliente-10.png";
import cliente11 from "./assets/cliente-11.png";
import cliente12 from "./assets/cliente-12.png";

export { logoWide, aboutLogo };

export const WHATSAPP_NUMBER = "553897426008";

export function waLink(message: string): string {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export interface Service {
  id: string;
  name: string;
  icon: string;
  short: string;
}

export const SERVICES: Service[] = [
  { id: "frepec", name: "Fresagem de Peças", icon: menu1, short: "Rasgos, canais, furos e superfícies planas com precisão em peças de inox." },
  { id: "usipec", name: "Usinagem de Peças", icon: menu2, short: "Torneamento e usinagem CNC de eixos, buchas e componentes em inox." },
  { id: "solpec", name: "Soldagem de Peças", icon: menu3, short: "Solda TIG em aço inox 304: uniões precisas, resistentes e com ótimo acabamento." },
  { id: "perpec", name: "Peças Personalizadas", icon: menu4, short: "Peças sob desenho, amostra ou necessidade — do protótipo à produção." },
  { id: "acapec", name: "Acabamentos e Polimentos", icon: menu5, short: "Polimento espelhado ou escovado, remoção de rebarbas e limpeza de soldas." },
  { id: "livpec", name: "Corte e Gravação a Laser", icon: menu6, short: "Corte preciso e marcações permanentes e personalizadas em metais, com alta definição." },
  { id: "sollaser", name: "Soldagem a Laser", icon: menu3, short: "Uniões precisas com feixe de laser: cordões finos, limpos e com mínima deformação da peça." },
  { id: "hidro", name: "Teste Hidrostático", icon: menu6, short: "Ensaio de pressão com água para comprovar a vedação e a resistência de tubulações e conjuntos." },
];

export interface CategoryPhoto {
  key: string;
  img: string;
  label: string;
  alt: string;
}

export interface Category {
  id: string;
  name: string;
  desc: string;
  photos: CategoryPhoto[];
}

function photo(
  catId: string,
  img: string,
  label: string,
  alt: string,
): CategoryPhoto {
  return { key: `${catId}:${label}`, img, label, alt };
}

export const CATEGORIES: Category[] = [
  {
    id: "armarios",
    name: "Armários e Dispensers",
    desc: "Soluções de armazenamento organizado e distribuição de materiais, com foco em higiene, praticidade e fácil acesso.",
    photos: [
      photo("armarios", prodArmarios, "Armários e Dispensers", "Armário de aço inox polido com duas portas"),
      photo("armarios", cat08, "Armários de inox sob medida", "Armários e bancadas de aço inox instalados em laboratório"),
    ],
  },
  {
    id: "carrinhos",
    name: "Carrinhos",
    desc: "Estruturas móveis para transporte seguro e eficiente de cargas, otimizando a operação diária.",
    photos: [
      photo("carrinhos", prodCarrinhos, "Carrinhos", "Desenho de carrinho de aço inox com prateleiras e rodízios"),
      photo("carrinhos", cat04, "Carrinho plataforma em inox", "Carrinho plataforma de aço inox com alça e rodízios"),
      photo("carrinhos", cat12, "Carrinho com prateleiras em inox", "Carrinho de aço inox com duas prateleiras e rodízios"),
    ],
  },
  {
    id: "bancadas",
    name: "Bancadas e Mesas",
    desc: "Superfícies de trabalho robustas e sanitárias, projetadas para estabilidade e ergonomia em ambientes industriais.",
    photos: [
      photo("bancadas", prodBancadas, "Bancadas e Mesas", "Desenho de bancada de trabalho de aço inox"),
      photo("bancadas", bancada, "Bancada com Cuba", "Bancada de aço inox com cuba e torneira para cozinha industrial"),
      photo("bancadas", cat03, "Bancada com cuba em inox", "Bancada de aço inox com cuba e prateleira inferior"),
      photo("bancadas", cat07, "Bancada com cuba e gabinete", "Bancada de aço inox com cuba, gabinete e prateleira inferior"),
      photo("bancadas", cat11, "Bancada com cuba em inox", "Bancada de aço inox com cuba para laboratório"),
      photo("bancadas", cat16, "Mesa de trabalho em inox", "Mesa de trabalho de aço inox"),
      photo("bancadas", expositor, "Expositor de Carne", "Expositor refrigerado de carne em aço inox com vitrine de vidro curvo"),
    ],
  },
  {
    id: "corrimao",
    name: "Corrimão e Guarda-Corpo",
    desc: "Estruturas de segurança essenciais para proteção de perímetros, escadas e vãos.",
    photos: [
      photo("corrimao", prodCorrimao, "Corrimão e Guarda-Corpo", "Desenho de guarda-corpo de aço inox"),
      photo("corrimao", cat02, "Guarda-corpo industrial", "Guarda-corpo de proteção instalado em área industrial"),
    ],
  },
  {
    id: "bancos",
    name: "Bancos",
    desc: "Assentos resistentes e duráveis, ideais para vestiários, refeitórios e postos de trabalho.",
    photos: [
      photo("bancos", prodBancos, "Bancos", "Desenho de banco de aço inox para vestiário"),
    ],
  },
  {
    id: "estantes",
    name: "Estantes e Prateleiras",
    desc: "Sistemas modulares de organização vertical que otimizam espaço e agilizam o acesso.",
    photos: [
      photo("estantes", prodEstantes, "Estantes e Prateleiras", "Desenho de estante modular de aço inox"),
      photo("estantes", cat13, "Estante de inox com dois níveis", "Estante de aço inox com dois níveis"),
    ],
  },
  {
    id: "caixas",
    name: "Caixas e Cestos",
    desc: "Equipamentos versáteis para organização, transporte e armazenamento de materiais diversos.",
    photos: [
      photo("caixas", prodCaixas, "Caixas e Cestos", "Desenho de caixa de aço inox"),
      photo("caixas", cat20, "Cesto perfurado em inox", "Cesto perfurado de aço inox com alças"),
      photo("caixas", cat21, "Caixa perfurada em inox", "Caixa perfurada retangular de aço inox"),
      photo("caixas", cat17, "Bandeja perfurada em inox", "Bandeja perfurada de aço inox"),
      photo("caixas", cat18, "Bandeja em inox", "Bandeja lisa de aço inox"),
      photo("caixas", cat19, "Pá de inox", "Pá de aço inox com cabo tubular"),
    ],
  },
  {
    id: "infra",
    name: "Infraestrutura Elétrica",
    desc: "Componentes e suportes para organização e proteção de redes de cabeamento e instalações elétricas.",
    photos: [
      photo("infra", prodInfra, "Infraestrutura Elétrica", "Caixas e eletrodutos de infraestrutura elétrica em inox"),
    ],
  },
  {
    id: "ralos",
    name: "Ralos e Grelhas",
    desc: "Elementos de drenagem de alta performance, garantindo higiene e escoamento eficiente em áreas úmidas.",
    photos: [
      photo("ralos", prodRalos, "Ralos e Grelhas", "Grelha de drenagem de aço inox"),
      photo("ralos", cat01, "Grelha de drenagem em inox", "Grelha linear de drenagem de aço inox"),
    ],
  },
  {
    id: "solucoes",
    name: "Soluções Personalizadas",
    desc: "Projetos exclusivos desenvolvidos sob medida para atender às necessidades específicas de cada cliente.",
    photos: [
      photo("solucoes", prodSolucoes, "Soluções Personalizadas", "Engrenagem simbolizando soluções personalizadas em aço inox"),
      photo("solucoes", cat06, "Suporte tubular em inox", "Suporte tubular de aço inox sobre piso azul"),
      photo("solucoes", cat09, "Suporte para tubos de ensaio", "Suporte de aço inox para tubos de ensaio"),
      photo("solucoes", cat10, "Escada plataforma em inox", "Escada plataforma de quatro degraus em aço inox"),
      photo("solucoes", cat15, "Manopla em inox sob medida", "Manopla e fixação de aço inox polido conforme amostra"),
    ],
  },
  {
    id: "tubulacao",
    name: "Tubulação",
    desc: "Sistemas de condução de fluidos fabricados em materiais resistentes, garantindo a integridade da instalação.",
    photos: [
      photo("tubulacao", prodTubulacao, "Tubulação", "Desenho de tubulação de aço inox com curva e flange"),
      photo("tubulacao", conexoes, "Tubos, Tees e Flanges", "Coleção de tubos, tees, curvas e flanges de aço inox polido"),
      photo("tubulacao", cat05, "Cachimbo em inox polido", "Curva tipo cachimbo de aço inox polido instalada em tanque"),
      photo("tubulacao", cat14, "Conexões em inox polido", "Conexões cônicas de aço inox polido"),
      photo("tubulacao", steel, "Tubos e perfis em inox", "Tubos e perfis de aço inox"),
    ],
  },
];

export const FAN_PHOTOS: { img: string; alt: string }[] = [
  { img: cat01, alt: "Grelha linear de drenagem de aço inox" },
  { img: cat02, alt: "Guarda-corpo de proteção instalado em área industrial" },
  { img: cat03, alt: "Bancada de aço inox com cuba e prateleira inferior" },
  { img: cat04, alt: "Carrinho plataforma de aço inox com alça e rodízios" },
  { img: cat05, alt: "Curva tipo cachimbo de aço inox polido instalada em tanque" },
  { img: cat06, alt: "Suporte tubular de aço inox sobre piso azul" },
  { img: cat07, alt: "Bancada de aço inox com cuba, gabinete e prateleira inferior" },
  { img: cat08, alt: "Armários e bancadas de aço inox instalados em laboratório" },
  { img: cat09, alt: "Suporte de aço inox para tubos de ensaio" },
  { img: cat10, alt: "Escada plataforma de quatro degraus em aço inox" },
  { img: cat11, alt: "Bancada de aço inox com cuba para laboratório" },
  { img: cat12, alt: "Carrinho de aço inox com duas prateleiras e rodízios" },
  { img: cat13, alt: "Estante de aço inox com dois níveis" },
  { img: cat14, alt: "Conexões cônicas de aço inox polido" },
  { img: cat15, alt: "Manopla e fixação de aço inox polido conforme amostra" },
  { img: cat16, alt: "Mesa de trabalho de aço inox" },
  { img: cat17, alt: "Bandeja perfurada de aço inox" },
  { img: cat18, alt: "Bandeja lisa de aço inox" },
  { img: cat19, alt: "Pá de aço inox com cabo tubular" },
  { img: cat20, alt: "Cesto perfurado de aço inox com alças" },
  { img: cat21, alt: "Caixa perfurada retangular de aço inox" },
];

export interface Differential {
  t: string;
  d: string;
  icon: "clock" | "calendar" | "cap" | "pencil" | "shield" | "layers";
}

export const DIFFERENTIALS: Differential[] = [
  { t: "Anos fazendo a diferença", d: "Desde 2014 entregando soluções em aço inox para a indústria.", icon: "clock" },
  { t: "Cumprimento de prazos", d: "Compromisso com clientes e prazos em cada entrega.", icon: "calendar" },
  { t: "Equipe especializada", d: "Equipe qualificada e especializada em soluções em aço inox.", icon: "cap" },
  { t: "Projetos sob medida", d: "Soluções desenvolvidas sob medida para a necessidade de cada cliente.", icon: "pencil" },
  { t: "Qualidade garantida", d: "Qualidade em cada detalhe, do projeto ao acabamento final.", icon: "shield" },
  { t: "Materiais de alta durabilidade", d: "Aço inox resistente à corrosão, feito para durar em ambientes exigentes.", icon: "layers" },
];

export const CLIENTS: { img: string; name: string }[] = [
  { img: cliente1, name: "Novo Nordisk" },
  { img: cliente2, name: "Eurofarma" },
  { img: cliente3, name: "Acelen Agripark" },
  { img: cliente4, name: "Império do Açaí" },
  { img: cliente5, name: "Cristália" },
  { img: cliente6, name: "3F Ferramentas" },
  { img: cliente7, name: "Construtora Dakota" },
  { img: cliente8, name: "Engevision" },
  { img: cliente9, name: "Alumishow" },
  { img: cliente10, name: "Hipolabor" },
  { img: cliente11, name: "Nortetel" },
  { img: cliente12, name: "MB Suprimentos" },
];

export const MAP_EMBED_URL =
  "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d238.82807080603519!2d-43.85563239365474!3d-16.714416628141215!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x754ab4f9ca19cb3%3A0xe91f90b6326cacc0!2sR.%20Dom%20Arist%C3%ADdes%20Porto%2C%2055%20-%20Alto%20S%C3%A3o%20Jo%C3%A3o%2C%20Montes%20Claros%20-%20MG%2C%2039400-213!5e0!3m2!1spt-BR!2sbr!4v1779060715415!5m2!1spt-BR!2sbr";

export const INSTAGRAM_URL =
  "https://www.instagram.com/marbe_solutions?utm_source=ig_web_button_share_sheet&igsh=ZDNlZDc0MzIxNw==";
export const LINKEDIN_URL = "https://www.linkedin.com/company/marbe-solutions/about/";
