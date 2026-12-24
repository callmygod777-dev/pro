const currency = new Intl.NumberFormat('th-TH', {
  style: 'currency',
  currency: 'THB',
  maximumFractionDigits: 2,
});

export default function ProductTable({ products, onEdit, onDelete }) {
  if (products.length === 0) {
    return (
      <div className="empty-state">
        <span className="empty-icon">▤</span>
        <h3>ยังไม่มีสินค้าในคลัง</h3>
        <p>เพิ่มสินค้าใหม่เพื่อเริ่มจัดการสต็อกของคุณ</p>
      </div>
    );
  }

  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>สินค้า</th>
            <th>รหัสสินค้า</th>
            <th>จำนวนคงเหลือ</th>
            <th>ราคาต่อชิ้น</th>
            <th>มูลค่ารวม</th>
            <th><span className="sr-only">การจัดการ</span></th>
          </tr>
        </thead>
        <tbody>
          {products.map((product) => (
            <tr key={product.id}>
              <td className="product-name">{product.name}</td>
              <td><span className="sku">{product.sku}</span></td>
              <td>
                <span className={`stock ${product.quantity === 0 ? 'stock-empty' : product.quantity < 5 ? 'stock-low' : ''}`}>
                  {product.quantity} ชิ้น
                </span>
              </td>
              <td>{currency.format(product.price)}</td>
              <td className="total-value">{currency.format(product.price * product.quantity)}</td>
              <td>
                <div className="row-actions">
                  <button className="text-button" onClick={() => onEdit(product)}>แก้ไข</button>
                  <button className="text-button text-danger" onClick={() => onDelete(product)}>ลบ</button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
