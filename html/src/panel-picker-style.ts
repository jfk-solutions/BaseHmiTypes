// Document styles do not cross a component's shadow boundary. In a scaled
// frame use an anchored in-document picker, leaving listboxes and browsers
// without customizable selects on their native rendering path.
const dropdown = 'select:where(:not([multiple]):is(:not([size]), [size="0"], [size="1"]))';

export const panelPickerStyle = `
  @supports (appearance: base-select) and selector(select::picker(select)) {
    ${dropdown}, ${dropdown}::picker(select) {
      appearance: base-select;
      box-sizing: border-box;
      border-radius: 0;
    }
    ${dropdown} {
      align-items: center;
      padding: 0 3px;
      min-inline-size: 0;
      overflow: hidden;
      white-space: nowrap;
    }
    ${dropdown}::picker(select) {
      inline-size: anchor-size(width);
      position-try-order: normal;
      min-inline-size: 0;
      max-block-size: min(45vh, 18em);
      overflow: auto;
      font: inherit;
      margin: 0;
      padding: 0;
      color: CanvasText;
      background: Canvas;
      border: 1px solid GrayText;
    }
    ${dropdown} option {
      padding: .2em .4em;
      overflow-wrap: anywhere;
    }
    ${dropdown} option:is(:hover, :focus-visible):enabled {
      background-color: Highlight !important;
      color: HighlightText !important;
    }
  }`;
