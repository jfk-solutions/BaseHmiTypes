class HmiFitText extends HTMLElement {
  private fittedSize = "";
  private readonly size = new ResizeObserver(() => this.fit());
  private readonly content = new MutationObserver(records => {
    if (this.style.fontSize !== this.fittedSize
      || records.some(record => record.type !== "attributes" || record.target !== this)) this.fit();
  });

  connectedCallback(): void {
    this.content.observe(this, {childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: ["style"]});
    if (this.parentElement) {
      this.size.observe(this.parentElement, {box: "border-box"});
      this.content.observe(this.parentElement, {attributes: true, attributeFilter: ["style"]});
    }
    void document.fonts.ready.then(() => { if (this.isConnected) this.fit(); });
    this.fit();
  }

  disconnectedCallback(): void {
    this.size.disconnect();
    this.content.disconnect();
  }

  private fit(): void {
    // Measure both widths at the inherited font size. The fitted text can be narrower than its field.
    this.style.removeProperty("font-size");
    const available = this.clientWidth;
    const required = this.scrollWidth;
    if (available > 0 && required > available) {
      const fontSize = Number.parseFloat(getComputedStyle(this).fontSize);
      this.style.fontSize = `${fontSize * (available - 0.5) / required}px`;
    }
    this.fittedSize = this.style.fontSize;
  }
}

if (!customElements.get("hmi-fit-text")) customElements.define("hmi-fit-text", HmiFitText);
