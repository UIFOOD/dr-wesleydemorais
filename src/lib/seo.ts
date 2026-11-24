import { CONTACT } from "./contact";

export const SITE_URL = "https://drweslleydemorais.com.br";
export const SITE_NAME = "Dr. Weslley Demorais";

export const pages = [
  { path: "/", label: "Início", priority: "1.0", changefreq: "weekly" },
  { path: "/sobre", label: "Sobre", priority: "0.8", changefreq: "monthly" },
  { path: "/cursos", label: "Cursos", priority: "0.8", changefreq: "monthly" },
  { path: "/blog", label: "Blog", priority: "0.9", changefreq: "weekly" },
  { path: "/newsletter", label: "Newsletter", priority: "0.6", changefreq: "monthly" },
  { path: "/contato", label: "Contato", priority: "0.7", changefreq: "monthly" },
] as const;

const PERSON_ID = `${SITE_URL}/#weslley-demorais`;
const PRACTICE_ID = `${SITE_URL}/#consultorio`;

export const jsonLd = (data: Record<string, unknown>) => ({
  type: "application/ld+json",
  children: JSON.stringify({ "@context": "https://schema.org", ...data }),
});

export const siteSchema = jsonLd({
  "@graph": [
    {
      "@type": "Person",
      "@id": PERSON_ID,
      name: "Weslley Demorais",
      honorificPrefix: "Dr.",
      jobTitle: "Psicoterapeuta",
      description:
        "Psicoterapeuta, Doutor em Neurociências e Genética e PhD em Psiquiatria e Saúde Mental, com formação internacional pela UCLA e pela Universidade de Paris.",
      url: `${SITE_URL}/sobre`,
      sameAs: [CONTACT.instagram],
      knowsAbout: ["Saúde mental", "Autismo", "TDAH", "Neurociências", "Psicoterapia"],
      alumniOf: [
        { "@type": "CollegeOrUniversity", name: "UCLA" },
        { "@type": "CollegeOrUniversity", name: "Universidade de Paris" },
      ],
      worksFor: { "@id": PRACTICE_ID },
    },
    {
      "@type": "MedicalBusiness",
      "@id": PRACTICE_ID,
      name: `Consultório ${SITE_NAME}`,
      url: `${SITE_URL}/`,
      description:
        "Psicoterapia e saúde mental com consultas presenciais em Belo Horizonte e teleconsulta. Atendimento a crianças e adultos, incluindo autismo e TDAH.",
      telephone: `+${CONTACT.whatsapp}`,
      email: CONTACT.email,
      address: {
        "@type": "PostalAddress",
        streetAddress: "R. Rio Grande do Norte, 23 - Santa Efigênia",
        addressLocality: "Belo Horizonte",
        addressRegion: "MG",
        postalCode: "30130-130",
        addressCountry: "BR",
      },
      areaServed: [
        { "@type": "City", name: "Belo Horizonte" },
        { "@type": "Country", name: "Brasil" },
      ],
      founder: { "@id": PERSON_ID },
      sameAs: [CONTACT.instagram],
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#site`,
      url: `${SITE_URL}/`,
      name: SITE_NAME,
      inLanguage: "pt-BR",
      publisher: { "@id": PERSON_ID },
    },
  ],
});

export const authorRef = { "@id": PERSON_ID };

type Crumb = { name: string; path: string };

export const breadcrumb = (crumbs: Crumb[]) =>
  jsonLd({
    "@type": "BreadcrumbList",
    itemListElement: [{ name: "Início", path: "/" }, ...crumbs].map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.name,
      item: `${SITE_URL}${c.path}`,
    })),
  });

type PageSeo = {
  path: string;
  title: string;
  description: string;
  image?: string;
  type?: "website" | "article";
};

export function seoMeta({ path, title, description, image, type = "website" }: PageSeo) {
  const url = `${SITE_URL}${path}`;
  return {
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:type", content: type },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:url", content: url },
      ...(image
        ? [
            { property: "og:image", content: image },
            { name: "twitter:image", content: image },
          ]
        : []),
      { name: "twitter:title", content: title },
      { name: "twitter:description", content: description },
    ],
    links: [{ rel: "canonical", href: url }],
  };
}

export function pageHead(page: Omit<PageSeo, "path"> & { path: (typeof pages)[number]["path"] }) {
  const label = pages.find((p) => p.path === page.path)?.label ?? page.title;
  return {
    ...seoMeta(page),
    scripts: page.path === "/" ? [] : [breadcrumb([{ name: label, path: page.path }])],
  };
}

export const noIndexHead = (title: string) => ({
  meta: [{ title }, { name: "robots", content: "noindex, nofollow" }],
});
