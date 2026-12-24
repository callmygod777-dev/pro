# ระบบจัดเก็บสินค้า

เว็บจัดการคลังสินค้าขนาดเล็ก แยกส่วนติดต่อผู้ใช้ React/Vite ใน `client` และ API Node.js/Express ใน `server` ข้อมูลบันทึกไว้ที่ `server/data/products.json`

## เริ่มใช้งาน

ต้องติดตั้ง Node.js 18 ขึ้นไป จากโฟลเดอร์โปรเจกต์:

```bash
npm install
npm run dev
```

หากใช้ PowerShell แล้วระบบบล็อกสคริปต์ `npm.ps1` ให้ใช้ `npm.cmd install` และ `npm.cmd run dev` แทน

เปิดเว็บที่ <http://127.0.0.1:5173> และ API ที่ <http://127.0.0.1:3001>

## ฟังก์ชัน

- เพิ่ม แก้ไข และลบสินค้า
- ค้นหาด้วยชื่อหรือรหัสสินค้า (SKU)
- ดูจำนวนและมูลค่าสินค้าคงเหลือ
- ป้องกัน SKU ซ้ำ และตรวจสอบข้อมูลก่อนบันทึก

## ทดสอบ

```bash
npm test
```

API หลัก: `GET/POST /api/products`, `PUT/DELETE /api/products/:id` และ `GET /api/health`
