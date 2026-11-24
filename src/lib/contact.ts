export const CONTACT = {
  whatsapp: "5531992415081",
  email: "consultoriodrweslleydemorais@gmail.com",
  instagram: "https://www.instagram.com/weslley_demorais/",
};

export const waLink = (msg: string) =>
  `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(msg)}`;

export const WA_AGENDAR = waLink(
  "Olá! Vim pelo site do Dr. Weslley Demorais e gostaria de agendar uma consulta.",
);
