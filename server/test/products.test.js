import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { createApp } from '../src/app.js';

const products = [];
const repository = {
  async list() {
    return [...products];
  },
  async create(product) {
    const created = { id: String(products.length + 1), ...product };
    products.push(created);
    return created;
  },
  async update(id, product) {
    const index = products.findIndex((item) => item.id === id);
    if (index === -1) return null;
    products[index] = { id, ...product };
    return products[index];
  },
  async remove(id) {
    const index = products.findIndex((item) => item.id === id);
    if (index === -1) return false;
    products.splice(index, 1);
    return true;
  },
};

const server = createApp(repository).listen(0, '127.0.0.1');
let baseUrl;

before(async () => {
  await new Promise((resolve) => server.once('listening', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  await new Promise((resolve, reject) =>
    server.close((error) => (error ? reject(error) : resolve())),
  );
});

test('creates, lists, updates, and deletes a product', async () => {
  const input = { name: 'หูฟัง', sku: 'ACC-1', quantity: 3, price: 499 };
  const createdResponse = await fetch(`${baseUrl}/api/products`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  assert.equal(createdResponse.status, 201);
  const created = await createdResponse.json();
  assert.equal(created.name, input.name);

  const listResponse = await fetch(`${baseUrl}/api/products`);
  assert.deepEqual(await listResponse.json(), [created]);

  const updateResponse = await fetch(`${baseUrl}/api/products/${created.id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...input, quantity: 6 }),
  });
  assert.equal(updateResponse.status, 200);
  assert.equal((await updateResponse.json()).quantity, 6);

  const deleteResponse = await fetch(`${baseUrl}/api/products/${created.id}`, {
    method: 'DELETE',
  });
  assert.equal(deleteResponse.status, 204);
  assert.deepEqual(await (await fetch(`${baseUrl}/api/products`)).json(), []);
});

test('rejects invalid product data and reports missing products', async () => {
  const invalidResponse = await fetch(`${baseUrl}/api/products`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'สินค้า', sku: 'BAD', quantity: -1, price: 10 }),
  });
  assert.equal(invalidResponse.status, 400);

  const missingResponse = await fetch(`${baseUrl}/api/products/unknown`, {
    method: 'DELETE',
  });
  assert.equal(missingResponse.status, 404);
});
