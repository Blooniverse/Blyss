let seen;
export default {
  initialize() {
    seen = (globalThis.afm ??= {}).exports = [];
    return { value: () => 3 };
  },
  render(props) { seen.push("render", "exports" in props); }
};
