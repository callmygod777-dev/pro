import cors from 'cors';
import express from 'express';

function validateProduct(body) {
  const name = typeof body?.name === 'string' ? body.name.trim() : '';
  const sku = typeof body?.sku === 'string' ? body.sku.trim() : '';
  const { quantity, price } = body ?? {};

  if (!name || name.length > 120) {
    return 'กรุณาระบุชื่อสินค้าไม่เกิน 120 ตัวอักษร';
  }
  if (!sku || sku.length > 40) {
    return 'กรุณาระบุรหัสสินค้าไม่เกิน 40 ตัวอักษร';
  }
  if (!Number.isSafeInteger(quantity) || quantity < 0) {
    return 'จำนวนสินค้าต้องเป็นจำนวนเต็มตั้งแต่ 0 ขึ้นไป';
  }
  if (typeof price !== 'number' || !Number.isFinite(price) || price < 0) {
    return 'ราคาต้องเป็นตัวเลขตั้งแต่ 0 ขึ้นไป';
  }
  return null;
}

export function createApp(repository) {
  const app = express();
  app.use(cors({ origin: 'http://127.0.0.1:5173' }));
  app.use(express.json({ limit: '20kb' }));

  app.get('/api/health', (_request, response) => {
    response.json({ status: 'ok' });
  });

  app.get('/api/products', async (_request, response) => {
    response.json(await repository.list());
  });

  app.post('/api/products', async (request, response) => {
    const validationError = validateProduct(request.body);
    if (validationError) return response.status(400).json({ error: validationError });
    const product = await repository.create({
      name: request.body.name.trim(),
      sku: request.body.sku.trim(),
      quantity: request.body.quantity,
      price: request.body.price,
    });
    response.status(201).json(product);
  });

  app.put('/api/products/:id', async (request, response) => {
    const validationError = validateProduct(request.body);
    if (validationError) return response.status(400).json({ error: validationError });
    const product = await repository.update(request.params.id, {
      name: request.body.name.trim(),
      sku: request.body.sku.trim(),
      quantity: request.body.quantity,
      price: request.body.price,
    });
    if (!product) return response.status(404).json({ error: 'ไม่พบสินค้า' });
    response.json(product);
  });

  app.delete('/api/products/:id', async (request, response) => {
    const deleted = await repository.remove(request.params.id);
    if (!deleted) return response.status(404).json({ error: 'ไม่พบสินค้า' });
    response.status(204).end();
  });

  app.use((error, _request, response, _next) => {
    if (response.headersSent) return;
    const status = error.status || (error instanceof SyntaxError ? 400 : 500);
    if (status >= 500) console.error(error);
    response.status(status).json({
      error: status === 500 ? 'เกิดข้อผิดพลาดภายในเซิร์ฟเวอร์' : error.message,
    });
  });

  return app;
}
