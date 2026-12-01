# phanmemxuatformiso

Hệ thống quản lý, điền và in ấn biểu mẫu ISO / thường quy (Next.js 14 + MySQL).

## Yêu cầu môi trường

- Node.js (khuyến nghị v20+)
- MySQL Server (mặc định `localhost:3306`)

## Biến môi trường kết nối Database

Các script trong `scripts/` đọc trực tiếp biến môi trường từ shell (`process.env.*`, không tự động nạp `.env.local`). Nếu không truyền biến môi trường, script dùng giá trị mặc định:

| Biến | Mặc định | Mô tả |
| :--- | :--- | :--- |
| `DB_HOST` | `localhost` | Địa chỉ MySQL host |
| `DB_PORT` | `3306` | Cổng MySQL |
| `DB_USER` | `root` | Tên đăng nhập MySQL |
| `DB_PASSWORD` | `""` (rỗng) | Mật khẩu MySQL |
| `DB_NAME` | `phanmemxuatform` | Tên database (áp dụng cho các script seed/migrate) |

Ví dụ thiết lập biến môi trường trên PowerShell trước khi chạy script (nếu cấu hình khác mặc định):

```powershell
$env:DB_HOST="localhost"
$env:DB_PORT="3306"
$env:DB_USER="root"
$env:DB_PASSWORD="your_password"
$env:DB_NAME="phanmemxuatform"
```

## Hướng dẫn khởi tạo và Seed Database

Chạy các lệnh sau theo đúng thứ tự tại thư mục gốc dự án:

### 1. Cài đặt dependencies

```bash
npm install
```

### 2. Khởi tạo schema database (`db:init`)

Tạo database `phanmemxuatform` (nếu chưa có) và toàn bộ các bảng cốt lõi:

```bash
npm run db:init
# Tương đương: node scripts/init-db.js
```

### 3. Seed dữ liệu nền tảng (`db:seed`)

Nạp dữ liệu mặc định vào database gồm:
- Vai trò (`roles`): `ADMIN`, `MANAGER`, `STAFF`
- Danh mục quyền hạn (`permissions`, 14 quyền) và phân quyền theo vai trò (`role_permissions`)
- Tài khoản mẫu (`users`): `admin`, `manager`, `nhanvien`
- Danh mục biểu mẫu (`template_categories`): `HCNS`, `KTTC`, `BBGN`, `KTVH`
- Cấu hình hệ thống (`system_settings`)

```bash
npm run db:seed
# Tương đương: node scripts/seed-db.js
```

> Script hỗ trợ chạy lại an toàn (`INSERT ... ON DUPLICATE KEY UPDATE` / `INSERT IGNORE`).

**Tài khoản mặc định sau khi seed:**

| Username | Mật khẩu | Vai trò |
| :--- | :--- | :--- |
| `admin` | `admin123` | Quản trị viên tối cao (`ADMIN`) |
| `manager` | `manager123` | Quản lý biểu mẫu (`MANAGER`) |
| `nhanvien` | `nhanvien123` | Nhân viên nhập liệu (`STAFF`) |

### 4. Seed bộ biểu mẫu FQC (`db:seed:fqc`)

Nạp danh mục `KTCL` và 8 biểu mẫu kiểm tra chất lượng FQC (`.docx` trong `public/uploads/templates/`):

```bash
npm run db:seed:fqc
# Tương đương: node scripts/seed-fqc-forms.js
```

> Lưu ý: Cần chạy `npm run db:init` và `npm run db:seed` trước để có bảng và user `id=1`.

### 5. Các script bổ sung & migration (tùy chọn)

- Khởi tạo bảng sản phẩm và đơn hàng (chạy `init-products.js` trước `init-orders.js` do ràng buộc khóa ngoại):
  ```bash
  node scripts/init-products.js
  node scripts/init-orders.js
  ```
- Nạp biểu mẫu Word mẫu hành chính:
  ```bash
  node scripts/create-sample-templates.js
  ```
- Migration bổ sung (khi nâng cấp database cũ):
  ```bash
  npm run db:migrate:user-permissions
  npm run db:migrate:dept-no
  ```

## Kiểm tra sau khi seed

Chạy bộ kiểm thử script và schema:

```bash
npm run test:scripts
npm run test:schema
```

Khởi chạy ứng dụng ở chế độ development:

```bash
npm run dev
```
