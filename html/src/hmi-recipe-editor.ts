import { panelPickerStyle } from "./panel-picker-style.js";

interface RecipeData {
  recipes: string[];
  recipeLabels?: Record<string, string>;
  recordLabels?: Record<string, string>;
  parameterLabels?: Record<string, string>;
  showSaveButton?: boolean;
  records: string[];
  recipe?: string;
  record?: string;
  values: Record<string, string | boolean | number | null>;
  locale: number;
  dirty: boolean;
  readOnly: boolean;
}

export class HmiRecipeEditor extends HTMLElement {
  static get observedAttributes() { return ["runtime-data"]; }
  private readonly root = this.attachShadow({ mode: "open" });
  value = "";

  private send(action: string, value?: unknown, parameter?: string) {
    this.value = JSON.stringify({ action, value, parameter });
    this.dispatchEvent(new Event("change", { bubbles: true, composed: true }));
  }

  attributeChangedCallback(_name: string, previous: string | null, current: string | null) {
    if (previous === current) return;
    const data: RecipeData = JSON.parse(this.getAttribute("runtime-data") || "null");
    if (!data) return;
    const label = (en: string, de: string, zh: string) => data.locale === 1031 ? de : data.locale === 2052 ? zh : en;
    const scroll = this.root.querySelector("main")?.scrollTop ?? 0;
    this.root.innerHTML = `<style>
      :host{display:flex;flex-direction:column;overflow:hidden;height:100%;font:inherit}
      header,footer{display:flex;gap:4px;padding:4px;flex-wrap:wrap}
      select,input,button{box-sizing:border-box;font:inherit;min-width:0;padding:3px 6px}
      select{flex:1}
      main{overflow:auto;flex:1}
      label{display:grid;grid-template-columns:1fr 1fr;align-items:center;padding:3px 5px;gap:4px;overflow-wrap:anywhere}
      label:nth-child(odd){background:rgb(127 127 127 / 12%)}
      footer{justify-content:end}
      ${panelPickerStyle}
    </style><header></header><main></main><footer></footer>`;
    const header = this.root.querySelector("header")!;
    const display = (labels: Record<string, string> | undefined, key: string) =>
      labels && Object.prototype.hasOwnProperty.call(labels, key) && labels[key] || key;
    const select = (name: string, action: string, list: string[], current?: string, labels?: Record<string, string>) => {
      const field = header.appendChild(document.createElement("select"));
      field.setAttribute("aria-label", name);
      field.add(new Option(name, ""));
      field.options[0].disabled = true;
      for (const item of list) field.add(new Option(display(labels, item), item));
      field.value = current ?? "";
      field.disabled = !list.length;
      field.onchange = () => this.send(action, field.value);
    };
    select(label("Recipe","Rezeptur","配方"), "recipe", data.recipes, data.recipe, data.recipeLabels);
    select(label("Record","Datensatz","记录"), "record", data.records, data.record, data.recordLabels);
    const main = this.root.querySelector("main")!;
    for (const [parameter,value] of Object.entries(data.values)) {
      const row = main.appendChild(document.createElement("label"));
      row.textContent = display(data.parameterLabels, parameter);
      const field = row.appendChild(document.createElement("input"));
      field.type = typeof value === "boolean" ? "checkbox" : typeof value === "number" ? "number" : "text";
      if (typeof value === "number") field.step = "any";
      field.disabled = data.readOnly || value === null;
      field.value = String(value ?? "");
      field.checked = value === true;
      field.onchange = () => {
        if (typeof value === "number" && !Number.isFinite(field.valueAsNumber)) return;
        this.send("edit", typeof value === "boolean" ? field.checked : typeof value === "number" ? field.valueAsNumber : field.value, parameter);
      };
    }
    main.scrollTop = scroll;
    if (data.showSaveButton === false) {
      this.root.querySelector("footer")!.remove();
      return;
    }
    const save = this.root.querySelector("footer")!.appendChild(document.createElement("button"));
    save.textContent = label("Save","Speichern","保存");
    save.disabled = !data.dirty || data.readOnly;
    save.onclick = () => this.send("save");
  }
}

customElements.define("hmi-recipe-editor", HmiRecipeEditor);
