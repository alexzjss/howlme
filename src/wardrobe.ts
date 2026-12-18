export const colors = {
  skin: [
    "#ffd49c",
    "#d99764",
    "#a76546",
    "#6d3e32",
    "#ffdfc4",
    "#e9a489",
    "#bd8161",
    "#824630",
  ],
  hair: [
    "#553137",
    "#cf6939",
    "#ffcd62",
    "#514675",
    "#292841",
    "#aebed3",
    "#cf699b",
    "#368082",
  ],
  coat: [
    "#35938a",
    "#da5541",
    "#5770bf",
    "#aa68a1",
    "#edac36",
    "#43445b",
    "#eeeece",
    "#87ad4c",
  ],
  eyes: ["#549c91", "#588ed5", "#a06646", "#674981", "#384359", "#e4ac3a"],
  accent: ["#ffb536", "#ff625c", "#67dfca", "#bb99ff", "#fff2da", "#46527a"],
  pants: ["#374366", "#78475a", "#437168", "#96805f", "#362d48", "#97a6bf"],
};
export const cuts = {
  style: ["Repicado", "Coque", "Duas caudas", "Chanel", "Ondulado", "Longo"],
  hat: ["Fones", "Boné", "Gorro", "Faixa", "Sem acessório"],
  top: ["Moletom", "Jaqueta", "Jardineira", "Camiseta"],
  detail: ["Sem detalhe", "Óculos", "Sardas", "Curativo"],
  bag: ["Mochila", "Bolsa transversal", "Sem bolsa"],
};
export const appearance = {
  skin: 0,
  hair: 4,
  coat: 0,
  style: 0,
  eyes: 0,
  accent: 0,
  pants: 0,
  hat: 0,
  top: 0,
  detail: 0,
  bag: 0,
};
export type Appearance = typeof appearance;
export const features = Object.keys(appearance) as (keyof Appearance)[];
const options = { ...colors, ...cuts };
export function validAppearance(a: Appearance) {
  return features.every(
    (k) => Number.isInteger(a[k]) && a[k] >= 0 && a[k] < options[k].length,
  );
}
