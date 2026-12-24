async function request(path, options = {}) {
  const response = await fetch(`/api/products${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });

  if (!response.ok) {
    const result = await response.json().catch(() => ({}));
    throw new Error(result.error || 'ไม่สามารถเชื่อมต่อกับเซิร์ฟเวอร์ได้');
  }

  if (response.status === 204) return null;
  return response.json();
}

export const productsApi = {
  list: () => request(''),
  create: (product) =>
    request('', { method: 'POST', body: JSON.stringify(product) }),
  update: (id, product) =>
    request(`/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(product),
    }),
  remove: (id) =>
    request(`/${encodeURIComponent(id)}`, { method: 'DELETE' }),
};
