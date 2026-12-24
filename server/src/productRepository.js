import { randomUUID } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';

export function createProductRepository(filePath) {
  async function readProducts() {
    try {
      return JSON.parse(await readFile(filePath, 'utf8'));
    } catch (error) {
      if (error.code === 'ENOENT') return [];
      throw error;
    }
  }

  async function writeProducts(products) {
    await mkdir(dirname(filePath), { recursive: true });
    await writeFile(filePath, `${JSON.stringify(products, null, 2)}\n`, 'utf8');
  }

  function assertUniqueSku(products, sku, exceptId) {
    if (products.some((product) => product.sku.toLowerCase() === sku.toLowerCase() && product.id !== exceptId)) {
      const error = new Error('รหัสสินค้านี้มีอยู่แล้ว');
      error.status = 409;
      throw error;
    }
  }

  return {
    async list() {
      return readProducts();
    },
    async create(input) {
      const products = await readProducts();
      assertUniqueSku(products, input.sku, null);
      const product = { id: randomUUID(), ...input };
      products.push(product);
      await writeProducts(products);
      return product;
    },
    async update(id, input) {
      const products = await readProducts();
      const index = products.findIndex((product) => product.id === id);
      if (index === -1) return null;
      assertUniqueSku(products, input.sku, id);
      products[index] = { id, ...input };
      await writeProducts(products);
      return products[index];
    },
    async remove(id) {
      const products = await readProducts();
      const remaining = products.filter((product) => product.id !== id);
      if (remaining.length === products.length) return false;
      await writeProducts(remaining);
      return true;
    },
  };
}
