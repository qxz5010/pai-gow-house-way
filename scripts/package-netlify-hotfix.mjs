// Preserve the newer manually deployed site, which is ahead of src/ in GitHub.
// Input: extracted Netlify deploy 6abde94cbc31441b4367882d (52 files).
import { cp, readFile, writeFile, readdir, rename } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import vm from 'node:vm';
import ts from 'typescript';
import { GOLDEN_RULE } from '../src/lib/paigow/engine.ts';

const baseline = resolve(process.argv[2] ?? '.release/baseline');
const output = resolve(process.argv[3] ?? '.release/netlify');
assert.notEqual(baseline, output);
const routeName = 'routes-rD4zdvfH.js';
const indexName = 'index-BoNnoT_J.js';
const original = await readFile(join(baseline, 'assets', routeName), 'utf8');
assert.equal(createHash('sha256').update(original).digest('hex'),
  '2380ae20f4c0aa42aa06b12886766fb2a02b28e6c904529a9200e6439cd51066',
  'Unexpected baseline: review the current deploy before applying this hotfix');
const ast = ts.createSourceFile(routeName, original, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS);

function replaceFunction(code, name, replacement) {
  const declaration = ast.statements.find(node => ts.isFunctionDeclaration(node) && node.name?.text === name);
  assert.ok(declaration, `Missing production function ${name}`);
  const old = declaration.getText(ast);
  assert.equal(code.split(old).length, 2, `Ambiguous function ${name}`);
  return code.replace(old, replacement);
}

let patched = replaceFunction(original, 'O', `function O(cards, minCategory) {
  let best = null;
  for (const [high, low] of te(cards)) {
    const highValue = T(high);
    if (highValue.cat < minCategory || !D(high, low)) continue;
    const lowValue = E(low);
    const lowDiff = best ? C(lowValue, best.l) : 1;
    if (!best || lowDiff > 0 || (lowDiff === 0 && C(highValue, best.h) > 0)) {
      best = { high, low, h: highValue, l: lowValue };
    }
  }
  return best;
}`);
patched = replaceFunction(patched, 'ie', `function ie(high, low, house) {
  const highValue = T(high), lowValue = E(low), legal = D(high, low);
  const ids = cards => cards.map(card => card.id).sort().join(',');
  return {
    same: legal && ids([...high, ...low]) === ids([...house.high, ...house.low]) &&
      C(lowValue, E(house.low)) === 0 && C(highValue, T(house.high)) >= 0,
    highValue, lowValue, legal
  };
}`);
const oldGolden = 'Whenever possible, play a pair in the Low Hand and a complete five-card hand in the High Hand.';
assert.ok(patched.includes(oldGolden));
patched = patched.replaceAll(oldGolden, GOLDEN_RULE)
  .replaceAll("Your split matches the casino's House Way exactly. Well played.", 'Your split meets the House Way with an equally strong or stronger high hand. Well played.')
  .replaceAll('Your split matches the House Way exactly.', 'Your split meets the House Way with an equally strong or stronger high hand.');

// Test the actual production engine, including its newer rules and test modes.
function engine(code) {
  const start = code.indexOf(',i={');
  const end = code.indexOf('var ae=');
  assert.ok(start > 0 && end > start);
  return vm.runInNewContext(`(()=>{var i=${code.slice(start + 3, end)};return {houseWay:N,compare:ie,evaluate5:T,evaluate2:E,deck:u,compareHands:C};})()`);
}
const before = engine(original), after = engine(patched);
const deck = after.deck();
const cards = (...ids) => ids.map(id => {
  const card = deck.find(c => c.id === id);
  assert.ok(card, id);
  return card;
});
const high = cards('14s','13s','12s','11s','10s');
const low = cards('13h','3c');
const dealt = [...high, ...low];
assert.equal(before.compare(high, low, before.houseWay(dealt)).same, false, 'Reproduce screenshot bug');
for (let i = 0; i < 7; i++) {
  const hand = [...dealt.slice(i), ...dealt.slice(0, i)];
  const house = after.houseWay(hand);
  assert.equal(after.evaluate5(house.high).cat, 8);
  assert.equal(after.compare(high, low, house).same, true);
  assert.equal(after.compare(cards('14s','13h','12s','11s','10s'), cards('13s','3c'), house).same, false);
}
const oldHouse = before.houseWay(dealt);
assert.equal(after.compare(high, low, oldHouse).same, true);
assert.equal(after.compare(high, cards('13d','3c'), oldHouse).same, false);
const equalDeal = cards('14s','14h','13s','12h','9d','7c','3c');
const equalHouse = after.houseWay(equalDeal);
const swap = list => list.map(card => card.id === '14s' ? cards('14h')[0] : card.id === '14h' ? cards('14s')[0] : card);
assert.equal(after.compare(swap(equalHouse.high), swap(equalHouse.low), equalHouse).same, true);
assert.equal(after.compare(cards('14s','13s','13h','12s','11s'), cards('10s','3c'), after.houseWay(dealt)).same, false);
for (const feature of ['100', '40', 'Accuracy', 'With Joker']) assert.ok(patched.includes(feature), `Preserve ${feature}`);

await cp(baseline, output, { recursive: true, errorOnExist: true, force: false });
await writeFile(join(output, 'assets', routeName), patched);
const tag = createHash('sha256').update(patched).digest('hex').slice(0, 10);
const names = new Map([[routeName, `routes-houseway-${tag}.js`], [indexName, `index-houseway-${tag}.js`]]);
async function updateReferences(dir) {
  for (const file of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, file.name);
    if (file.isDirectory()) await updateReferences(path);
    else if (/\.(js|html|json|css)$/.test(file.name)) {
      let text = await readFile(path, 'utf8');
      for (const [oldName, newName] of names) text = text.replaceAll(oldName, newName);
      await writeFile(path, text);
    }
  }
}
await updateReferences(output);
for (const [oldName, newName] of names) await rename(join(output, 'assets', oldName), join(output, 'assets', newName));
await writeFile(resolve('.release/verification.json'), JSON.stringify({
  baselineDeploy: '6abde94cbc31441b4367882d',
  baselineRouteSha256: createHash('sha256').update(original).digest('hex'),
  tag, route: names.get(routeName), verified: true,
  fixes: ['stronger high hand on equal low', 'compare values with original deck', 'Golden Rule'],
}, null, 2));
console.log(JSON.stringify({ output, tag, regressionChecks: 'passed', preservedProductionFeatures: true }));
