export default {
  render({ model }) {
    const seen = (globalThis.afm ??= {}).send = [];
    model.on("msg:custom", () => seen.push("answer"));
    try { model.send({ type: "question" }); } catch { seen.push("throws"); }
    seen.push("sent");
  }
};
