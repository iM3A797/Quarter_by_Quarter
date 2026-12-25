// Builds public/js/vendor/litert.js: Google's LiteRT.js in one plain script for the background listener.
// One change is made to it: a model can also be handed over in pieces that go straight into the runtime's memory
// ({ byteLength, into(write) }), so that a phone never holds the 120 MB model twice.
//   node tools/build_litert.mjs            (needs npm, and network access to the npm registry)
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const VERSION = '2.6.0', out = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'js', 'vendor', 'litert.js');
const dir = mkdtempSync(join(tmpdir(), 'litert-')); writeFileSync(join(dir, 'package.json'), '{"private":true}');
execFileSync('npm', ['install', '--ignore-scripts', '--no-audit', '--no-fund', `@litertjs/core@${VERSION}`, `@litertjs/wasm-utils@${VERSION}`, 'esbuild@0.25.12'], { cwd: dir, stdio: 'inherit' });
const file = join(dir, 'node_modules/@litertjs/core/dist/index.js'); let s = readFileSync(file, 'utf8');
const change = (a, b) => { if (s.split(a).length !== 2) throw new Error('the runtime has changed; review this build: ' + a.slice(0, 60)); s = s.replace(a, () => b); };
change('    } else if (model instanceof Uint8Array) {\n      modelData = model;\n', "    } else if (model instanceof Uint8Array || typeof model.into === \"function\") {\n      modelData = model;\n");
change('    this.liteRtWasm.HEAPU8.set(modelData, ptr);\n    const wasmModel = this.liteRtWasm.loadModel(\n      filledCompileOptions', '    if (modelData.into) await modelData.into((piece, at) => this.liteRtWasm.HEAPU8.set(piece, ptr + at));\n    else this.liteRtWasm.HEAPU8.set(modelData, ptr);\n    const wasmModel = this.liteRtWasm.loadModel(\n      filledCompileOptions');
writeFileSync(file, s);
writeFileSync(join(dir, 'in.js'), "export { loadLiteRt, loadAndCompile, Tensor, supportsFeature } from '@litertjs/core';");
mkdirSync(dirname(out), { recursive: true });
execFileSync(join(dir, 'node_modules/.bin/esbuild'), ['in.js', '--bundle', '--format=iife', '--global-name=LiteRt', '--minify', '--target=es2020', '--legal-comments=none',
  `--banner:js=/* LiteRT.js ${VERSION} (@litertjs/core, @litertjs/wasm-utils), bundled with esbuild and changed in one place: a model can be loaded in pieces (tools/build_litert.mjs). Copyright Google LLC. Apache License 2.0: https://www.apache.org/licenses/LICENSE-2.0 */`, `--outfile=${out}`], { cwd: dir, stdio: 'inherit' });
