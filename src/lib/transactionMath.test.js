// Plain-Node unit test for the pure transactionMath helper. No jest required:
//   node src/lib/transactionMath.test.js
// transactionMath.js is ESM, so we transpile it to CommonJS in-memory using the
// @babel plugin that ships with the toolchain, then exercise it with assert.

const fs = require('fs');
const path = require('path');
const Module = require('module');
const assert = require('assert');
const babel = require('@babel/core');

function loadEsm(file) {
  const src = fs.readFileSync(file, 'utf8');
  const { code } = babel.transformSync(src, {
    plugins: ['@babel/plugin-transform-modules-commonjs'],
    babelrc: false,
    configFile: false,
  });
  // Compile in the current realm (not a fresh vm context) so returned objects
  // share Object.prototype and work with assert.deepStrictEqual.
  const mod = new Module(file, module);
  mod.filename = file;
  mod.paths = Module._nodeModulePaths(path.dirname(file));
  mod._compile(code, file);
  return mod.exports;
}

const { buildTransactionItems, computeTotals } = loadEsm(
  path.join(__dirname, 'transactionMath.js')
);

let passed = 0;
function check(label, fn) {
  fn();
  passed += 1;
  console.log('  ok  ' + label);
}

const card = (over = {}) => ({
  cardName: 'Charizard',
  cardType: 'single',
  condition: 'NM',
  grade: '',
  price: '10',
  ...over,
});

// --- computeTotals -------------------------------------------------------
check('buy total = sum of in prices', () => {
  const t = computeTotals({ type: 'buy', inCards: [card({ price: '10' }), card({ price: '5.50' })] });
  assert.strictEqual(t.totalCost, 15.5);
});

check('sell total = sum of out prices', () => {
  const t = computeTotals({ type: 'sell', outCards: [card({ price: '20' }), card({ price: '30' })] });
  assert.strictEqual(t.saleTotal, 50);
});

check('trade received/given/net fold in cash', () => {
  const t = computeTotals({
    type: 'trade',
    inCards: [card({ price: '40' })],
    outCards: [card({ price: '25' })],
    cashReceived: '5',
    cashPaid: '2',
  });
  assert.strictEqual(t.totalReceived, 45); // 40 + 5
  assert.strictEqual(t.totalGiven, 27);    // 25 + 2
  assert.strictEqual(t.net, 18);           // 45 - 27
});

check('realized P&L uses cost basis when present', () => {
  const t = computeTotals({
    type: 'sell',
    outCards: [card({ price: '20', costBasis: 12 }), card({ price: '8', costBasis: 10 })],
  });
  assert.strictEqual(t.realizedPnl, 6); // (20-12) + (8-10)
});

check('loss warning fires only below cost basis', () => {
  const t = computeTotals({
    type: 'sell',
    outCards: [
      card({ cardName: 'A', price: '8', costBasis: 10 }),  // loss
      card({ cardName: 'B', price: '15', costBasis: 10 }), // gain
      card({ cardName: 'C', price: '5' }),                 // no basis -> ignored
    ],
  });
  assert.strictEqual(t.lossWarnings.length, 1);
  assert.deepStrictEqual(t.lossWarnings[0], { cardName: 'A', costBasis: 10, salePrice: 8 });
});

check('blank/garbage prices coerce to 0, not NaN', () => {
  const t = computeTotals({ type: 'buy', inCards: [card({ price: '' }), card({ price: undefined })] });
  assert.strictEqual(t.totalCost, 0);
});

// --- buildTransactionItems ----------------------------------------------
check('items map camelCase -> snake_case with correct directions', () => {
  const items = buildTransactionItems({
    inCards: [card({ cardName: 'In', price: '10' })],
    outCards: [card({ cardName: 'Out', price: '7' })],
  });
  assert.strictEqual(items.length, 2);
  assert.strictEqual(items[0].direction, 'in');
  assert.strictEqual(items[0].card_name, 'In');
  assert.strictEqual(items[0].card_type, 'single');
  assert.strictEqual(items[0].price, 10);
  assert.strictEqual(items[1].direction, 'out');
  assert.strictEqual(items[1].card_name, 'Out');
});

check('cash sits on first item of each leg with correct sign', () => {
  const items = buildTransactionItems({
    inCards: [card({ price: '1' }), card({ price: '2' })],
    outCards: [card({ price: '3' }), card({ price: '4' })],
    cashReceived: '5',
    cashPaid: '6',
  });
  assert.strictEqual(items[0].cash_amount, 5);   // first in = +received
  assert.strictEqual(items[1].cash_amount, 0);   // second in
  assert.strictEqual(items[2].cash_amount, -6);  // first out = -paid
  assert.strictEqual(items[3].cash_amount, 0);   // second out
});

check('empty condition/grade become null', () => {
  const items = buildTransactionItems({ inCards: [card({ condition: '', grade: '' })] });
  assert.strictEqual(items[0].condition, null);
  assert.strictEqual(items[0].grade, null);
});

console.log('\n' + passed + ' checks passed.');
