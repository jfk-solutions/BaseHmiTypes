import {readFile, writeFile} from 'node:fs/promises';
const css = await readFile(new URL('../../../src/BaseHmiTypes/Converters/Html/FontAwesome.css', import.meta.url), 'utf8');
await writeFile(new URL('../src/converters/html/IconFont.g.ts', import.meta.url),
  'export const iconFont: string = ' + JSON.stringify(css) + ';\n');
