import { useEffect, useState } from 'react';

const emptyProduct = { name: '', sku: '', quantity: '', price: '' };

export default function ProductForm({ product, onSave, onCancel, saving }) {
  const [form, setForm] = useState(emptyProduct);

  useEffect(() => {
    setForm(
      product
        ? {
            name: product.name,
            sku: product.sku,
            quantity: String(product.quantity),
            price: String(product.price),
          }
        : emptyProduct,
    );
  }, [product]);

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  function submit(event) {
    event.preventDefault();
    onSave({
      name: form.name.trim(),
      sku: form.sku.trim(),
      quantity: Number(form.quantity),
      price: Number(form.price),
    });
  }

  return (
    <form className="product-form" onSubmit={submit}>
      <div className="form-heading">
        <div>
          <span className="eyebrow">{product ? 'แก้ไขรายการ' : 'รายการใหม่'}</span>
          <h2>{product ? 'แก้ไขสินค้า' : 'เพิ่มสินค้าเข้าคลัง'}</h2>
        </div>
        {product && (
          <button className="icon-button" type="button" onClick={onCancel} aria-label="ยกเลิก">
            ×
          </button>
        )}
      </div>
      <label>
        ชื่อสินค้า
        <input
          name="name"
          value={form.name}
          onChange={updateField}
          placeholder="เช่น หูฟังไร้สาย"
          required
          maxLength={120}
        />
      </label>
      <label>
        รหัสสินค้า (SKU)
        <input
          name="sku"
          value={form.sku}
          onChange={updateField}
          placeholder="เช่น ACC-001"
          required
          maxLength={40}
        />
      </label>
      <div className="form-row">
        <label>
          จำนวนคงเหลือ
          <input
            name="quantity"
            type="number"
            value={form.quantity}
            onChange={updateField}
            min="0"
            step="1"
            required
          />
        </label>
        <label>
          ราคาต่อชิ้น (บาท)
          <input
            name="price"
            type="number"
            value={form.price}
            onChange={updateField}
            min="0"
            step="0.01"
            required
          />
        </label>
      </div>
      <div className="form-actions">
        {product && (
          <button className="button button-secondary" type="button" onClick={onCancel}>
            ยกเลิก
          </button>
        )}
        <button className="button button-primary" type="submit" disabled={saving}>
          {saving ? 'กำลังบันทึก…' : product ? 'บันทึกการแก้ไข' : 'เพิ่มสินค้า'}
        </button>
      </div>
    </form>
  );
}
