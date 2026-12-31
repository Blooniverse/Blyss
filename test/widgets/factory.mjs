export default async () => {
  const seen = (globalThis.afm ??= {}).factory = [];
  return { render() { seen.push("render"); } };
};
