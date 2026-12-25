# NguyenParis

Giao diện web tiếng Việt cho các tuyến Gemini, CodeCraft và xingchiapi.

Tác giả dự án gốc: Phan Lâm Nguyên (nguyendz290).

**Việc cần làm ngay:** Thu hồi khóa API đã từng xuất hiện trong `templates/index.html`, cấp khóa mới và rà soát mức sử dụng trong tài khoản nhà cung cấp. Git vẫn có thể lưu khóa cũ trong các phiên bản trước. Chỉ đặt khóa triển khai mới trong kho bí mật của máy chủ hoặc Worker.

## Dùng bản web

- **Một tệp:** `NguyenParis.html` chứa giao diện, CSS, JavaScript, Marked, DOMPurify và giấy phép. Có thể đổi tên tệp này thành `index.html` khi đưa lên máy chủ tĩnh. Mở trực tiếp bằng `file://` để xem giao diện; yêu cầu API có thể bị trình duyệt hoặc Worker chặn vì thiếu origin HTTP hợp lệ.
- **Nhiều tệp:** Đưa `index.html` và thư mục `static/` lên cùng máy chủ, giữ đúng cấu trúc đường dẫn. Tệp `CNAME` chỉ dành cho trang sử dụng tên miền `nguyenparis.id.vn`.
- **Để sửa mã:** Sửa `index.html`, `static/nguyenparis.css`, `static/nguyenparis.js` và `static/np-core.js` rồi chạy lại bản dựng. Chỉnh trực tiếp CSS hoặc JavaScript nhúng trong `NguyenParis.html` sẽ làm sai giá trị kiểm tra toàn vẹn trong CSP. Bản dựng không làm rối mã và không cần CDN.

Máy chủ mặc định là `https://aigene.nguyendz290.workers.dev`. Trong **Cấu hình API → Tùy chọn nâng cao**, chọn **Cùng tên miền · /api** nếu máy chủ đã có cùng các tuyến Worker dưới tiền tố `/api`. Ví dụ, danh sách Gemini sẽ được gọi ở `/api/gemini-studio/v1beta/models`. Máy chủ chỉ phục vụ tệp tĩnh không tự cung cấp các tuyến này.

Trên máy tính, Enter gửi tin và Shift+Enter xuống dòng. Trên điện thoại, Enter xuống dòng; dùng nút gửi hoặc Ctrl/⌘+Enter. Nút Dừng hủy yêu cầu ở trình duyệt, giữ phần đã nhận và khôi phục bản nháp. Nhà cung cấp vẫn có thể tính phí cho phần đã xử lý.

## Dữ liệu và hạn mức

- Khóa riêng và bản nháp chỉ tồn tại trong bộ nhớ của trang. Đổi Worker sẽ xóa khóa riêng. Tải lại trang sẽ xóa cả khóa và bản nháp. Cấu hình nhóm được lưu riêng, loại bỏ trường khóa.
- Đổi nhà cung cấp, nhóm, khóa hoặc Worker khi đang nhận phản hồi sẽ dừng lượt gửi và giữ lại bản nháp. Hãy kiểm tra cấu hình trước khi gửi lại.
- Bản web lưu lịch sử, nội dung tệp văn bản, ảnh đã nén, ảnh đại diện và thống kê trong `localStorage`. Tránh dùng trên thiết bị chung với dữ liệu nhạy cảm. Khi gửi tin, lịch sử và tệp của cuộc trò chuyện hiện tại đi kèm yêu cầu đến dịch vụ đang chọn. Hãy tạo cuộc trò chuyện mới nếu không muốn chuyển ngữ cảnh cũ sang dịch vụ khác.
- Các tab cùng nguồn đồng bộ lịch sử và thống kê. Khi hai tab trả lời đồng thời trong cùng một hội thoại, lượt lưu sau tạo một bản riêng. Trình duyệt hỗ trợ Web Locks sẽ lần lượt ghi các thay đổi. Khi không có Web Locks, nên tránh gửi từ nhiều tab cùng lúc. Nếu trình duyệt chặn lưu, hết dung lượng hoặc lịch sử cũ không đọc được, hãy sao chép nội dung quan trọng trước khi đóng tab.
- Mỗi lần gửi tối đa 6 tệp, tổng cộng 16 MB. Giới hạn mỗi tệp văn bản UTF-8 là 512 KB. Ảnh JPG, PNG, WebP tối đa 8 MB và 36 megapixel được thu nhỏ về cạnh dài tối đa 1.280 px. Toàn bộ yêu cầu JSON có giới hạn 12.000.000 byte, gồm cả lịch sử.
- **Kiểm tra số dư** gọi `/codecraft-balance` hoặc `/xingchi-balance`. Với Gemini, dùng liên kết Google AI Studio. Số dư có thời điểm cập nhật; bấm kiểm tra lại để lấy số mới. Chi phí hiển thị lấy từ số token API báo và bảng giá ước tính `MODEL_PRICING`. Danh sách mô hình, thông số và giá mặc định kế thừa dự án gốc; cần đối chiếu với nhà cung cấp.
- Số dư còn tối đa 15% sẽ có cảnh báo. Ký hiệu `∞` trên thanh tiêu đề cho biết tài khoản không giới hạn. Trong thống kê, `—` là chưa đủ dữ liệu, `*` là tổng một phần. Khi API thiếu số token đầu vào hoặc đầu ra, ứng dụng không tính phí ước lượng cho lượt đó.
- **Tải danh sách** chỉ yêu cầu danh sách mô hình. **Kiểm tra AI** gửi một tin thử đến mô hình Gemini hoặc CodeCraft sau khi xác nhận, có thể tính phí. Các thao tác này cũng gửi khóa riêng đang áp dụng nếu có.

## Xử lý lỗi API

| Tình huống | Cách xử lý |
| --- | --- |
| 400 | Kiểm tra mô hình, dung lượng và định dạng. CodeCraft chỉ thử lại một lần khi API xác nhận không hỗ trợ `stream_options`; lần sau bỏ trường này. |
| 402, 429 | Kiểm tra số dư hoặc giới hạn yêu cầu. Ứng dụng không tự gửi lại. |
| 403, `client_not_allowed` | Máy chủ từ chối ứng dụng. Kiểm tra cấu hình và quyền truy cập theo hướng dẫn bên dưới. Bản nháp và tệp vẫn ở trong tab. |
| 404 | Gemini có thể thử tuyến Google thứ hai với cùng mô hình. Nếu vẫn lỗi, tải lại danh sách hoặc kiểm tra đường dẫn. |
| Cloudflare 1042 | Kiểm tra tuyến gọi giữa các Worker và Service Binding của Worker đích. Cập nhật CORS chỉ giúp trình duyệt đọc lỗi khi phản hồi đi qua lớp xử lý này. |
| 502, 503 | Khi người dùng bật tùy chọn dự phòng, có thể thử thêm một mô hình cùng dịch vụ Gemini hoặc CodeCraft nếu chưa nhận phần trả lời nào. |
| Phản hồi trống, HTML, SSE bị ngắt, hết thời gian chờ | Hiển thị lỗi tiếng Việt, giữ bản nháp và cho phép sao chép phần đã nhận. Chat chờ tối đa 60 giây khi không có dữ liệu, tối đa 5 phút mỗi yêu cầu. |

### Khi xingchiapi trả về 403

1. Mở **Cấu hình API** trên thẻ lỗi. Đối chiếu nhóm và mô hình của lượt vừa gửi. Với nhóm `GPT公益` có sẵn, mô hình mặc định là `gpt-6.1-sol`. Nếu trước đó bạn đã chọn mô hình khác, bấm **Chọn mặc định** để quay về mô hình của nhóm. **Tải danh sách** chỉ cho biết các mô hình máy chủ liệt kê, chưa xác nhận quyền gửi tin.
2. Kiểm tra nguồn khóa. Web ưu tiên khóa riêng của nhóm, tiếp đến là khóa riêng của xingchiapi, sau cùng là cấu hình Worker hoặc máy chủ `/api`. Để sửa hoặc bỏ khóa của nhóm, chọn **Quản lý → Sửa**. Tên nhóm chỉ được gửi khi bật `X-Group` cho Worker có hỗ trợ. Chọn nhóm trên web không cấp thêm quyền.
3. Nếu vẫn gặp `client_not_allowed`, hãy nhờ quản trị viên kiểm tra xem Worker hay nhà cung cấp đã từ chối yêu cầu `POST /xingchi/responses` và xác nhận tài khoản được phép dùng ứng dụng web. Có thể cung cấp thời điểm lỗi, tên mô hình và mã lỗi. Giữ kín khóa và nội dung hội thoại.

Đổi cấu hình, chọn mô hình hoặc chuyển dịch vụ đều không tự gửi lại tin. Khi bạn bấm **Gửi**, dịch vụ đang chọn sẽ nhận cả lịch sử và tệp của hội thoại.

## Ghép CORS vào Worker hiện có

`worker/cors.mjs` xuất hàm `withNguyenParisCors`. Ví dụ, nếu hàm đang xử lý API có tên `handleRequest` trong tệp Worker, đổi phần xuất `fetch` thành:

```js
import { withNguyenParisCors } from "./worker/cors.mjs";

export default {
    fetch: withNguyenParisCors(handleRequest, ["https://nguyenparis.id.vn"])
};
```

Thay tên hàm và đường dẫn import cho khớp với Worker thực tế. Chỉ thêm origin tin cậy, gồm giao thức, tên miền và cổng nếu có, không kèm đường dẫn hoặc dấu `/` cuối. Hàm xử lý `OPTIONS`, cho phép `GET` và `POST`, giữ nội dung streaming và bổ sung CORS cả trên phản hồi lỗi. Xác thực, phân quyền, giới hạn lưu lượng, quản lý khóa và định tuyến vẫn do Worker thực hiện. CORS không thay thế xác thực. Lỗi do Cloudflare phát sinh trước khi chạy Worker có thể không có header CORS.

## Giao diện Flask

`templates/index.html` và `static/server-chat.js` dành cho máy chủ Flask có `/api/conversations`, `/api/conversations/<id>`, `/api/stats` và `/api/chat`. Chat gửi `multipart/form-data` với `conv_id`, `message`, `api_key`, `base_url`, `mode`, `model`, `effort`, `multiplier`, `auto_fallback` và `files`. Giá trị `mode` là `responses` hoặc `chat_completions`. Máy chủ cần hỗ trợ các tên này, kiểm tra quyền và tệp đầu vào, bảo vệ dữ liệu hội thoại và loại khóa khỏi nhật ký. Đây là giao diện riêng, dùng API khác với bản web gọi Worker.

## Dựng lại và kiểm thử

Cần Node.js 22 trở lên, npm và Google Chrome. Có thể chọn một kênh Chromium khác đã cài bằng biến môi trường `NP_BROWSER` của bộ kiểm thử.

```text
npm ci
npm run build
npm test
npm run test:ui
```

`npm run build` tạo lại `NguyenParis.html`, `static/markdown.js` và `static/THIRD-PARTY.txt` từ các gói khóa phiên bản trong `package-lock.json`. `npm test` kiểm tra dữ liệu phản hồi, CORS, liên kết DOM và sự đồng bộ của bản độc lập. `npm run test:ui` chạy Chrome với phản hồi giả lập và máy chủ HTTP trên địa chỉ loopback, có kiểm tra preflight thật, streaming và hủy kết nối.

Gói mã web sạch không kèm lịch sử Git, `node_modules`, dữ liệu người dùng hoặc chương trình `app_secure.py` của dự án gốc. Kho mã không có mã nguồn Worker đang triển khai và máy chủ Flask độc lập để đối chiếu. Bộ kiểm thử không gọi API sản xuất hoặc dùng khóa thật.
