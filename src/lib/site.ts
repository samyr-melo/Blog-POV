export const SITE = {
  nome: "Pontos de Vista",
  inicial: "P",
  slogan: "Ideias pessoais, ditas em voz alta.",
  descricao: "Um espaço pessoal para pensar em público: opiniões, reflexões e argumentos sobre o mundo, a tecnologia e a vida.",
  autor: "Odinalro Melo",
  url: process.env.SITE_URL ?? "http://localhost:3000",
  fusoHorario: "America/Manaus",
  heroTitulo: ["Reflexão.", "Opinião."],
  heroDestaque: "Diálogo.",
  redes: [
    { nome: "X", url: "https://x.com/" },
    { nome: "LinkedIn", url: "https://www.linkedin.com/" },
    { nome: "GitHub", url: "https://github.com/" },
  ],
} as const;

export const CATEGORIAS = [
  { slug: "sociedade", nome: "Sociedade" },
  { slug: "tecnologia", nome: "Tecnologia" },
  { slug: "cultura", nome: "Cultura" },
  { slug: "filosofia", nome: "Filosofia" },
  { slug: "economia", nome: "Economia" },
  { slug: "cotidiano", nome: "Cotidiano" },
] as const;

export type CategoriaSlug = (typeof CATEGORIAS)[number]["slug"];
export const SLUGS_CATEGORIAS = CATEGORIAS.map((categoria) => categoria.slug) as [
  CategoriaSlug, CategoriaSlug, CategoriaSlug, CategoriaSlug, CategoriaSlug, CategoriaSlug
];
export function nomeCategoria(slug: string): string {
  return CATEGORIAS.find((categoria) => categoria.slug === slug)?.nome ?? slug;
}
