import assert from 'node:assert/strict';
import { once } from 'node:events';
import { after, before, test } from 'node:test';
import { app } from '../src/app.ts';

let server;
before(async () => {
  server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
});
after(() => server.close());

async function sale(overrides) {
  const response = await fetch(`http://127.0.0.1:${server.address().port}/sale`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ CT: 1, xpStanding: 40, listPrice: 20, ...overrides }),
  });
  assert.equal(response.status, 200);
  return response.json();
}

for (const [xpStanding, expected] of [[10, 5.075], [25, 10], [40, 10]]) {
  test(`half cap on a 20 ticket at XP ${xpStanding}`, async () => {
    const { spark, cash } = await sale({ xpStanding, H_cap: 0.5 });
    assert.deepEqual(spark, { L: 0.5, EP: expected, burned: true });
    assert.equal(cash, 20 - expected);
  });
}

for (const field of ['H_cap', 'S', 'kappa', 'CT', 'beta']) {
  test(`explicit zero ${field} leaves the full ticket due`, async () => {
    for (const zero of [0, '0']) {
      const { spark, cash } = await sale({ [field]: zero });
      assert.deepEqual(spark, { L: 0, EP: 0, burned: true });
      assert.equal(cash, 20);
    }
  });
}

test('omitted factors use defaults, invalid or missing prices give no adjustment', async () => {
  assert.equal((await sale({})).cash, 10);
  for (const listPrice of [undefined, 0, -10, 'Infinity']) {
    const { spark, cash } = await sale({ listPrice });
    assert.equal(spark.EP, 0);
    assert.equal(cash, 0);
  }
});
