export default {
  render({ signal }) {
    const seen = (globalThis.afm ??= {}).signal = [typeof signal];
    signal?.addEventListener("abort", () => seen.push("aborted"));
  }
};
