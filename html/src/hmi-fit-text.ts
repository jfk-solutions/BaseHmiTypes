class HmiFitText extends HTMLElement {
  private readonly size = new ResizeObserver(() => this.fit());
  private readonly content = new MutationObserver(() => this.fit());

  connectedCallback(): void {
    this.size.observe(this, {box: "border-box"});
    this.content.observe(this, {childList: true, characterData: true, subtree: true});
    if (this.parentElement) this.content.observe(this.parentElement, {attributes: true, attributeFilter: ["style"]});
    void document.fonts.ready.then(() => { if (this.isConnected) this.fit(); });
    this.fit();
  }

  disconnectedCallback(): void {
    this.size.disconnect();
    this.content.disconnect();
  }

  private fit(): void {
    const available = this.clientWidth;
    if (available === 0) return;
    this.style.removeProperty("font-size");
    const required = this.scrollWidth;
    if (required <= available) return;
    const fontSize = Number.parseFloat(getComputedStyle(this).fontSize);
    this.style.fontSize = `${fontSize * (available - 0.5) / required}px`;
  }
}

if (!customElements.get("hmi-fit-text")) customElements.define("hmi-fit-text", HmiFitText);
