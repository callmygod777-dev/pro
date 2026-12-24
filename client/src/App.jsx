import { useEffect, useMemo, useState } from 'react';
import { productsApi } from './api.js';
import ProductForm from './components/ProductForm.jsx';
import ProductTable from './components/ProductTable.jsx';

const currency = new Intl.NumberFormat('th-TH', {
  style: 'currency',
  currency: 'THB',
  maximumFractionDigits: 2,
});

export default function App() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  async function loadProducts() {
    setLoading(true);
    try {
      setProducts(await productsApi.list());
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadProducts();
  }, []);

  const filteredProducts = useMemo(() => {
    const query = search.trim().toLocaleLowerCase('th');
    if (!query) return products;
    return products.filter(
      ({ name, sku }) =>
        name.toLocaleLowerCase('th').includes(query) ||
        sku.toLocaleLowerCase('th').includes(query),
    );
  }, [products, search]);

  const stockCount = products.reduce((sum, product) => sum + product.quantity, 0);
  const inventoryValue = products.reduce(
    (sum, product) => sum + product.price * product.quantity,
    0,
  );

  async function saveProduct(product) {
    setSaving(true);
    setError('');
    try {
      if (editing) {
        await productsApi.update(editing.id, product);
        setEditing(null);
      } else {
        await productsApi.create(product);
      }
      await loadProducts();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function deleteProduct(product) {
    if (!window.confirm(`ต้องการลบ "${product.name}" ใช่หรือไม่?`)) return;
    setError('');
    try {
      await productsApi.remove(product.id);
      if (editing?.id === product.id) setEditing(null);
      await loadProducts();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label="คลังสินค้า หน้าหลัก">
          <span className="brand-mark">ส</span>
          <span>Stockwise</span>
        </a>
        <span className="topbar-note"><span className="online-dot" /> ระบบจัดการคลังสินค้า</span>
      </header>

      <section className="page-heading">
        <div>
          <span className="eyebrow">OVERVIEW</span>
          <h1>คลังสินค้าของคุณ</h1>
          <p>จัดการสินค้าและตรวจสอบสต็อกได้ในที่เดียว</p>
        </div>
        <div className="date-chip">📦 &nbsp;ข้อมูลสินค้า</div>
      </section>

      <section className="summary-grid" aria-label="สรุปคลังสินค้า">
        <article className="summary-card">
          <span className="summary-icon icon-purple">▤</span>
          <div><p>รายการสินค้าทั้งหมด</p><strong>{products.length}</strong><span>รายการ</span></div>
        </article>
        <article className="summary-card">
          <span className="summary-icon icon-blue">▦</span>
          <div><p>จำนวนสินค้าคงเหลือ</p><strong>{stockCount.toLocaleString('th-TH')}</strong><span>ชิ้น</span></div>
        </article>
        <article className="summary-card">
          <span className="summary-icon icon-green">฿</span>
          <div><p>มูลค่าสินค้าในคลัง</p><strong className="value-number">{currency.format(inventoryValue)}</strong><span>คำนวณจากจำนวนคงเหลือ</span></div>
        </article>
      </section>

      {error && (
        <div className="error-banner" role="alert">
          <span>{error}</span>
          {!loading && products.length === 0 && (
            <button className="text-button" onClick={loadProducts}>ลองอีกครั้ง</button>
          )}
        </div>
      )}

      <section className="content-grid">
        <aside className="form-panel">
          <ProductForm
            product={editing}
            onSave={saveProduct}
            onCancel={() => setEditing(null)}
            saving={saving}
          />
        </aside>
        <section className="inventory-panel">
          <div className="inventory-heading">
            <div>
              <h2>รายการสินค้า</h2>
              <p>สินค้าในคลังทั้งหมด {products.length} รายการ</p>
            </div>
            <label className="search-box">
              <span aria-hidden="true">⌕</span>
              <input
                aria-label="ค้นหาสินค้า"
                placeholder="ค้นหาชื่อหรือรหัสสินค้า"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </label>
          </div>
          {loading ? (
            <div className="loading-state">กำลังโหลดข้อมูลสินค้า…</div>
          ) : (
            <ProductTable
              products={filteredProducts}
              onEdit={setEditing}
              onDelete={deleteProduct}
            />
          )}
        </section>
      </section>
      <footer>Stockwise · ระบบจัดเก็บสินค้าอย่างเรียบง่าย</footer>
    </main>
  );
}
