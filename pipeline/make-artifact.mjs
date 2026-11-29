// Wrap the preview build into one page (styles and script inline) next to its content files.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
const dir = 'dist-artifact/assets';
const files = readdirSync(dir);
const css = files.filter((f) => f.endsWith('.css')).map((f) => readFileSync(`${dir}/${f}`, 'utf8')).join('\n');
const js = files.filter((f) => f.endsWith('.js')).map((f) => readFileSync(`${dir}/${f}`, 'utf8'));
if (js.length !== 1) throw new Error(`expected one script, found ${js.length}`);
const page = `<title>Daily Math</title>
<style>${css.replace(/<\/style/gi, '<\\/style')}</style>
<div id="root"></div>
<script type="module">${js[0].replace(/<\/script/gi, '<\\/script').replace(/\uFFFD/g, '\\uFFFD')}</script>
`;
writeFileSync('dist-artifact/daily-math.html', page);
console.log('page', (page.length / 1024).toFixed(0), 'KB');
