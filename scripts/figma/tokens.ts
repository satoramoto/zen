// Every pack's CSS variables in both modes, as JSON: what the Figma variables are made from and what
// reduce-capture.py resolves captured colours against.
//   npx tsx scripts/figma/tokens.ts > tokens.json
import { packs } from '../../src/library/foundation/themes/packs';
import { toCssVars } from '../../src/library/contract';
const out: Record<string, { light: Record<string, string>; dark: Record<string, string> }> = {};
for (const p of packs) out[p.id] = { light: toCssVars(p.facets, 'light'), dark: toCssVars(p.facets, 'dark') };
console.log(JSON.stringify(out));
