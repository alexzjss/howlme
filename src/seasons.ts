export const seasons = ["Primavera", "Verão", "Outono", "Inverno"];
export function seasonIndex(date: Date) {
  const days = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  const fraction = (date.getHours() * 60 + date.getMinutes()) / 1440;
  return Math.floor((4 * (date.getDate() - 1 + fraction)) / days);
}
export function atmosphere(
  date: Date,
  options: { weather: string; light: string; season: string },
) {
  const season =
    options.season === "Auto"
      ? seasonIndex(date)
      : seasons.indexOf(options.season);
  const hour = date.getHours() + date.getMinutes() / 60;
  const distance = Math.abs(hour - 12.5);
  const sunset = [6, 6.7, 5.7, 5][season];
  const night =
    options.light === "Noite"
      ? 1
      : options.light === "Auto"
        ? Math.min(1, Math.max(0, (distance - sunset + 1) / 2))
        : 0;
  const gold =
    options.light === "Entardecer"
      ? 1
      : options.light === "Auto"
        ? Math.max(0, 1 - Math.abs(distance - sunset + 0.45))
        : 0;
  const slot =
    date.getFullYear() * 12000 +
    date.getMonth() * 1000 +
    date.getDate() * 24 +
    Math.floor(hour / 2) * 2;
  const seed = Math.sin(slot * 17.31) * 4567;
  const wet = seed - Math.floor(seed) < [0.32, 0.18, 0.27, 0.44][season];
  const weather =
    options.weather === "Auto"
      ? wet
        ? season === 3
          ? "Neve"
          : "Chuva"
        : "Sol"
      : options.weather;
  return { season, night, gold, weather };
}
