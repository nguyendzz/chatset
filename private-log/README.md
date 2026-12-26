# Private IP Visit Logger (`nguyenparis-visits`)

Cloudflare Worker ghi nhận lượt truy cập (IP, thời gian, GeoIP, ASN/nhà mạng, User-Agent) và cung cấp trang xem log riêng tư chỉ dành cho chủ trang tại `/admin`.

## 1. Tạo KV namespace

Mở terminal tại thư mục `d:\bio\private-log` và chạy:

```powershell
npx wrangler kv namespace create VISITS
```

Lấy `id` trả về và điền vào mục `kv_namespaces` trong `wrangler.jsonc`:

```jsonc
"kv_namespaces": [{ "binding": "VISITS", "id": "<PASTE_ID_O_DAY>" }]
```

## 2. Đặt mã bí mật `ADMIN_TOKEN`

Chọn một chuỗi ngẫu nhiên dài **ít nhất 16 ký tự** (khuyến nghị 32 ký tự trở lên). Có thể tạo nhanh bằng Node.js:

```powershell
node -e "console.log(require('node:crypto').randomBytes(24).toString('base64url'))"
```

Sau đó lưu vào secret của Worker:

```powershell
npx wrangler secret put ADMIN_TOKEN
```

> Lưu giữ token này cẩn thận. Endpoint `/api/logs` sẽ trả về `503` nếu chưa cấu hình `ADMIN_TOKEN` hoặc độ dài dưới 16 ký tự.

## 3. Deploy Worker

```powershell
npx wrangler deploy
```

Sau khi deploy, Cloudflare sẽ cấp URL dạng:

```text
https://nguyenparis-visits.<subdomain>.workers.dev
```

## 4. Kết nối với `index.html`

Mở `d:\bio\index.html` tại dòng 848 và điền URL endpoint `/visit`:

```js
visitEndpoint: 'https://nguyenparis-visits.<subdomain>.workers.dev/visit',
```

## 5. Xem log riêng tư

- **Trên web:** mở `https://nguyenparis-visits.<subdomain>.workers.dev/admin` và nhập `ADMIN_TOKEN`.
  - Token chỉ lưu tạm trong `sessionStorage` của tab trình duyệt (tự xóa khi đóng tab hoặc nhấn **Đăng xuất**).
  - Hỗ trợ lọc theo IP, quốc gia, thành phố, nhà mạng, ASN, trình duyệt và nhấn vào IP để sao chép.
  - Dữ liệu log tự động hết hạn sau **7 ngày**.
- **Dự phòng qua CLI:**

```powershell
npx wrangler kv key list --binding VISITS --remote
```
