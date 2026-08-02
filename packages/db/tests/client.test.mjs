import assert from 'node:assert/strict';
import test from 'node:test';

import {
  createDatabaseClient,
  requireDatabaseUrl,
  resetDatabaseClient,
} from '../dist/index.js';

function marker(label) {
  return { label };
}

test('caches per connection string: the same URL returns the same instance', () => {
  const url = 'postgres://cache-a';

  const first = createDatabaseClient(() => marker('A1'), {
    connectionString: url,
  });
  const second = createDatabaseClient(() => marker('A2'), {
    connectionString: url,
  });

  assert.equal(second, first);
  assert.equal(second.label, 'A1');

  resetDatabaseClient({ connectionString: url });
});

test('caches per connection string: a different URL returns a different instance', () => {
  const urlB1 = 'postgres://cache-b1';
  const urlB2 = 'postgres://cache-b2';

  const b1 = createDatabaseClient(() => marker('B1'), {
    connectionString: urlB1,
  });
  const b2 = createDatabaseClient(() => marker('B2'), {
    connectionString: urlB2,
  });

  assert.notEqual(b1, b2);
  assert.equal(b1.label, 'B1');
  assert.equal(b2.label, 'B2');

  resetDatabaseClient({ connectionString: urlB1 });
  resetDatabaseClient({ connectionString: urlB2 });
});

test('cache: false bypasses both the read and the write', () => {
  const url = 'postgres://cache-c';

  // Seed a real cached entry first, mirroring the probe's actual sequence:
  // without a pre-existing entry, an ungated read has nothing wrong to
  // return and the assertion below would prove nothing about the read side.
  const seeded = createDatabaseClient(() => marker('SEEDED'), {
    connectionString: url,
  });

  const c1 = createDatabaseClient(() => marker('C1'), {
    connectionString: url,
    cache: false,
  });

  // Read bypass: must not hand back the pre-existing cached entry.
  assert.notEqual(c1, seeded);
  assert.equal(c1.label, 'C1');

  const c2 = createDatabaseClient(() => marker('C2'), {
    connectionString: url,
    cache: false,
  });

  assert.notEqual(c2, c1);
  assert.equal(c2.label, 'C2');

  // Write bypass: the cache:false calls above must not have overwritten
  // the seeded entry either — a normal cached call still gets it back.
  const c3 = createDatabaseClient(() => marker('C3'), {
    connectionString: url,
  });

  assert.equal(c3, seeded);
  assert.equal(c3.label, 'SEEDED');

  resetDatabaseClient({ connectionString: url });
});

test('a foreign value parked on an unrelated global key is not returned', () => {
  const url = 'postgres://cache-d';

  globalThis.prisma = marker('FOREIGN');

  const d = createDatabaseClient(() => marker('D'), {
    connectionString: url,
  });

  assert.equal(d.label, 'D');
  assert.notEqual(d, globalThis.prisma);

  delete globalThis.prisma;
  resetDatabaseClient({ connectionString: url });
});

test('resetDatabaseClient clears the cached entry so the next call rebuilds it', () => {
  const url = 'postgres://cache-e';

  const e1 = createDatabaseClient(() => marker('E1'), {
    connectionString: url,
  });

  resetDatabaseClient({ connectionString: url });

  const e2 = createDatabaseClient(() => marker('E2'), {
    connectionString: url,
  });

  assert.notEqual(e1, e2);
  assert.equal(e2.label, 'E2');

  resetDatabaseClient({ connectionString: url });
});

test('resetDatabaseClient supports a custom globalKey', () => {
  const key = Symbol('custom-key-test');
  const options = { connectionString: 'postgres://cache-f', globalKey: key };

  const f1 = createDatabaseClient(() => marker('F1'), options);

  resetDatabaseClient({ globalKey: key });

  const f2 = createDatabaseClient(() => marker('F2'), options);

  assert.notEqual(f1, f2);
  assert.equal(f2.label, 'F2');

  resetDatabaseClient({ globalKey: key });
});

test('requireDatabaseUrl treats an empty string as absent and falls back to DATABASE_URL', () => {
  const previous = process.env.DATABASE_URL;
  process.env.DATABASE_URL = 'postgres://from-env';

  try {
    assert.equal(requireDatabaseUrl(''), 'postgres://from-env');
  } finally {
    if (previous === undefined) {
      delete process.env.DATABASE_URL;
    } else {
      process.env.DATABASE_URL = previous;
    }
  }
});

test('requireDatabaseUrl throws a message naming the package and both remedies', () => {
  const previous = process.env.DATABASE_URL;
  delete process.env.DATABASE_URL;

  try {
    assert.throws(() => requireDatabaseUrl(), {
      message: /@jainparichay\/db.*options\.connectionString.*DATABASE_URL/,
    });
  } finally {
    if (previous !== undefined) {
      process.env.DATABASE_URL = previous;
    }
  }
});
