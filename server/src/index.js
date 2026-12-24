import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { createApp } from './app.js';
import { createProductRepository } from './productRepository.js';

const dataFile = resolve(
  fileURLToPath(new URL('../data/products.json', import.meta.url)),
);
const port = Number(process.env.PORT) || 3001;
const app = createApp(createProductRepository(dataFile));

app.listen(port, '127.0.0.1', () => {
  console.log(`Inventory API running at http://127.0.0.1:${port}`);
});
