# Thư Trong Chai – Kế Hoạch Nâng Cấp & Lộ Trình Triển Khai (PLAN.md)

Tài liệu kỹ thuật tổng hợp hiện trạng kiến trúc, độ lệch tính năng so với `docs/SPEC.md`, quy hoạch 5 giai đoạn triển khai (P1 - P5) bám sát bộ giao diện `/design`, các rủi ro vận hành và câu hỏi kỹ thuật cần chốt.

---

## 1. Hiện trạng kiến trúc, Data Layer & API Routes

### 1.1. Hiện trạng Codebase tại Workspace
- **Mã nguồn thực tế trong thư mục làm việc (`f:\Tài\project\project\thutrongchai`):**
  - Đã có: `docs/SPEC.md` và toàn bộ tài nguyên thiết kế UI hoàn chỉnh tại `/design` (HTML, CSS Tailwind config, mã màu Nocturnal Sanctuary, Google Material Symbols, typography Plus Jakarta Sans & Fraunces, ảnh chụp màn hình mockup của 8 màn hình và 2 mẫu thẻ chia sẻ).
  - Chưa có: File mã nguồn ứng dụng web gốc (Next.js / Vite / Node.js backend).
  - **Trạng thái tính năng nền tảng (Base Features):** Ứng dụng đã được vận hành trên môi trường Vercel (`bienxanhchualanh.vercel.app`) với tập tính năng cốt lõi:
    1. Thả chai tâm sự ẩn danh (tối đa 800 ký tự).
    2. Vớt chai ngẫu nhiên, hẹn giờ trôi 5 phút, thả tim, thả lại biển.
    3. Báo cáo vi phạm (report).
    4. Khóa thiết bị (device lock / warning score).
    5. Khiếu nại gỡ khóa (appeal).
    6. Cron job đặt lại lượt thả/vớt và trạng thái định kỳ hàng ngày lúc 03:00 sáng.

### 1.2. Tech Stack mục tiêu (Vercel Production Stack)
- **Framework:** Next.js (App Router / TypeScript) hoặc Vite + Vercel Serverless Functions. Khuyến nghị Next.js 14/15 App Router để tận dụng:
  - SSR / Server Components cho bảo mật và hiệu năng tải trang mobile ban đêm.
  - `@vercel/og` cho dynamic share card generation (1080x1920 Story & 1080x1080 Square) kết hợp Client HTML Canvas preview.
  - Next.js Route Handlers (`app/api/**/route.ts`) tích hợp sẵn trên Vercel Serverless Edge/Node runtime.
- **Styling & Design System:**
  - Tailwind CSS với custom config `Nocturnal Sanctuary` trích xuất nguyên bản từ `/design/**/DESIGN.md`:
    - Base canvas: `#02132c` (Abyss navy), surface high: `#1a2a44`, surface highest: `#25354f`.
    - Primary bioluminescent accent: `#7dede2` / `#5fd1c6`.
    - Lunar beam text: `#f6ecd2` (Moonlight cream), secondary text: `#cfc6ad`.
    - Glassmorphism tokens: `backdrop-blur-xl`, viền phát quang `rgba(95, 209, 198, 0.15)`.
  - Typography: `Plus Jakarta Sans` (UI text), `Fraunces` (quote chữ nghiêng cổ điển trên thẻ chia sẻ).
  - Icons: Google Material Symbols Outlined.
- **Data Layer (PostgreSQL / Vercel Postgres / Supabase / Neon):**
  - Lưu trữ phi tập trung danh tính: hoàn toàn dùng `device_id` (UUIDv4 được sinh và lưu tại `localStorage` + secure `HttpOnly` cookie).
  - Không thu thập IP thô dài hạn, không email, không số điện thoại, không tài khoản mạng xã hội.

### 1.3. Schema cơ sở dữ liệu (Chi tiết theo SPEC mục 2 & 3)
```sql
-- Thiết bị & Quản trị an toàn
CREATE TABLE devices (
    device_id VARCHAR(64) PRIMARY KEY,
    warning_score INT DEFAULT 0,
    is_locked BOOLEAN DEFAULT FALSE,
    locked_until TIMESTAMP WITH TIME ZONE NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    last_active TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Chai thư
CREATE TABLE bottles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    author_device VARCHAR(64) REFERENCES devices(device_id),
    text TEXT NOT NULL,
    topic VARCHAR(32) NOT NULL, -- 'Thi cử', 'Công việc', 'Gia đình', 'Tình cảm', 'Cô đơn', 'Xa nhà', 'Bản thân', 'Khác'
    mood VARCHAR(32) NOT NULL,  -- 'Bình yên', 'Vui', 'Mệt', 'Lo âu', 'Buồn', 'Cô đơn'
    mode VARCHAR(16) DEFAULT 'normal', -- 'normal', 'journey', 'timed'
    status VARCHAR(16) DEFAULT 'drifting', -- 'drifting', 'docked', 'expired', 'held', 'removed'
    hops_count INT DEFAULT 0, -- Tối đa 5 lượt cho journey bottle
    allow_share BOOLEAN DEFAULT FALSE,
    is_sensitive BOOLEAN DEFAULT FALSE, -- Cờ mức 2
    recovery_code VARCHAR(12) NULL, -- Mã 8 ký tự cho timed bottle (A7K2-9QXM)
    open_at TIMESTAMP WITH TIME ZONE NULL, -- Ngày mở lại của timed bottle (30, 100, 365 ngày)
    expires_at TIMESTAMP WITH TIME ZONE DEFAULT (NOW() + INTERVAL '7 days'),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Lời hồi đáp chai hành trình
CREATE TABLE replies (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    bottle_id UUID REFERENCES bottles(id) ON DELETE CASCADE,
    device_id VARCHAR(64) REFERENCES devices(device_id),
    text VARCHAR(140) NOT NULL,
    template_id VARCHAR(32) NULL,
    is_hidden BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Lịch sử đã gặp chai (tránh gặp trùng, mỗi thiết bị gặp 1 chai đúng 1 lần)
CREATE TABLE seen_bottles (
    device_id VARCHAR(64) REFERENCES devices(device_id),
    bottle_id UUID REFERENCES bottles(id) ON DELETE CASCADE,
    seen_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    PRIMARY KEY (device_id, bottle_id)
);

-- Nhật ký tâm trạng hàng ngày
CREATE TABLE mood_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    device_id VARCHAR(64) REFERENCES devices(device_id),
    log_date DATE NOT NULL,
    mood VARCHAR(32) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(device_id, log_date)
);

-- Báo cáo & Cờ kiểm duyệt an toàn (Safety Tier 1, 2, 3)
CREATE TABLE safety_flags (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    target_type VARCHAR(16) NOT NULL, -- 'bottle' hoặc 'reply'
    target_id UUID NOT NULL,
    tier INT NOT NULL, -- 1: Nguy cơ cao, 2: Tuyệt vọng/kiệt sức, 3: Vi phạm nội quy
    matched_pattern TEXT NULL,
    status VARCHAR(16) DEFAULT 'pending', -- 'pending', 'approved', 'rejected'
    reviewed_by VARCHAR(64) NULL,
    reviewed_at TIMESTAMP WITH TIME ZONE NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Báo cáo người dùng & Khiếu nại
CREATE TABLE reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    reporter_device VARCHAR(64) REFERENCES devices(device_id),
    bottle_id UUID REFERENCES bottles(id),
    reason TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE appeals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    device_id VARCHAR(64) REFERENCES devices(device_id),
    reason TEXT NOT NULL,
    status VARCHAR(16) DEFAULT 'pending',
    reviewed_at TIMESTAMP WITH TIME ZONE NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### 1.4. Hệ thống API Routes hiện hữu & mở rộng
| Nhóm Endpoint | Phương thức & Đường dẫn | Chức năng |
|---|---|---|
| **Base Core** | `POST /api/bottles/drift` | Thả chai ra biển (kèm topic, mood, toggle đi xa, toggle chia sẻ) |
| | `GET /api/bottles/fish` | Vớt 1 chai ngẫu nhiên (chưa từng thấy, không phải của mình, lọc topic/sensitive) |
| | `POST /api/bottles/release` | Thả lại biển khi không muốn giữ |
| | `POST /api/bottles/heart` | Thả tim cho chai đang đọc |
| | `POST /api/bottles/bookmark` | Lưu chai vào rương nhật ký |
| **Bảo vệ & Kỷ luật** | `POST /api/reports` | Báo cáo chai vi phạm (tự động chuyển status sang `held`) |
| | `GET /api/devices/status` | Kiểm tra tình trạng thiết bị (bị khóa, điểm cảnh báo) |
| | `POST /api/appeals` | Gửi đơn khiếu nại mở khóa thiết bị |
| | `POST /api/cron/daily-reset` | Cron 03:00 Vercel: reset hạn mức ngày, cập nhật chai hết hạn (`expired`) |
| **P1 Mở rộng** | `POST /api/mood/daily` | Check-in tâm trạng hôm nay (1 lần/ngày), trả về số người cùng tâm trạng |
| | `GET /api/share/card` | Render ảnh thẻ chia sẻ (`@vercel/og`) hoặc kiểm tra quyền chia sẻ |
| **P2 An toàn** | `POST /api/safety/check` | Bộ tiền kiểm văn bản (chuẩn hóa teencode, regex 3 tầng, LLM fallback) |
| | `GET /api/admin/safety/queue` | Hàng đợi xem xét ưu tiên cho admin (Tier 1 < 24h) |
| | `POST /api/admin/safety/decide`| Quyết định duyệt: giữ (`held`), thả (`drifting`), gỡ (`removed`) |
| **P3 Hẹn giờ** | `POST /api/timed/create` | Tạo chai hẹn giờ (30/100/365 ngày), sinh mã khôi phục 8 ký tự |
| | `POST /api/timed/recover` | Khôi phục danh sách chai hẹn giờ bằng mã khôi phục khi đổi máy |
| **P4 Hành trình** | `POST /api/journey/reply` | Gửi lời nhắn vỗ về (tối đa 140 ký tự) cho chai hành trình |
| | `GET /api/journey/:id` | Xem tiến trình chuỗi 5 lời nhắn của chai đã cập bến |
| | `PATCH /api/journey/replies/hide`| Tác giả ẩn lời nhắn không mong muốn |
| **P5 Thống kê** | `GET /api/journal/summary` | Lấy dữ liệu biểu đồ sóng tâm trạng 7 ngày / tháng và lời ấm áp đã nhận |

---

## 2. Gaps phân tích: Hiện trạng App vs SPEC.md

| Mục SPEC | Tính năng theo SPEC | Hiện trạng ứng dụng gốc | Hiện trạng UI Mockup `/design` | Đánh giá khoảng trống (Gap) |
|---|---|---|---|---|
| **2. Chai hành trình** | Chuỗi 5 lời nhắn, dừng sau 5 hồi âm hoặc 7 ngày; trạng thái `drifting`, `docked`, `expired`, `held`, `removed`; ẩn lời nhắn; gợi ý 4 mẫu câu. | Chỉ vớt đọc đơn lẻ 1-1, chưa có chuỗi hành trình lũy tiến và thông báo cập bến. | Màn `/design/journey` và `/design/fish` đã có đầy đủ timeline 5 node, nút ẩn, popup 3-4 chip mẫu câu. | Cần bổ sung bảng `replies`, cơ chế chuyển trạng thái `docked` khi `hops_count >= 5`, logic ngăn vớt lặp lại và UI cập bến. |
| **3. Chai hẹn giờ** | Mở sau 30, 100, 365 ngày; mã khôi phục 8 ký tự; không trôi ra biển; thông báo mở lại kèm câu hỏi thăm. | Chưa có logic hẹn giờ và mã khôi phục. | Màn `/design/timed` có vòng đếm ngược SVG, hiển thị mã mẫu `A7K2-9QXM`, nút sao chép, danh sách chai tương lai. | Cần tạo bảng/trường lưu trữ riêng, thuật toán sinh mã không trùng `[A-Z0-9]{4}-[A-Z0-9]{4}`, API nhập mã khôi phục. |
| **3. Tâm trạng hôm nay** | 6 mức tâm trạng; 1 lần/ngày; chỉ hiện số người nếu $\ge 20$, dưới 20 hiện thông điệp chung; biểu đồ sóng tuần/tháng. | Chưa lưu log tâm trạng theo ngày. | Màn `/design/home` và `/design/mood` có đầy đủ 6 chip, bộ chuyển tab Hôm nay / Tuần này, câu chúc vỗ về. | Cần bảng `mood_logs`, endpoint đếm số người trong ngày kèm điều kiện ẩn số liệu nhỏ, API truy vấn chuỗi 7 ngày. |
| **3. Nhãn chủ đề** | 8 chủ đề: Thi cử, Công việc, Gia đình, Tình cảm, Cô đơn, Xa nhà, Bản thân, Khác; lọc khi vớt. | Chưa phân loại chủ đề khi thả và vớt. | Màn `/design/write` có thanh trượt 8 chip chọn chủ đề. | Bổ sung trường `topic` vào bảng `bottles`, thêm query parameter `topic` vào API vớt chai. |
| **3. Bài tập ngắn** | Hít thở 1 phút thu phóng vòng sóng; câu hỏi điều nhỏ đã làm; nút "Bỏ qua". | Chưa có. | Màn `/design/mood` có vòng tròn thở 3 lớp chuyển động nhịp nhàng, bộ đếm ngược 01:00, nút Bỏ qua / Bắt đầu thở. | Cần tích hợp component bài tập thở sau khi thả chai thành công hoặc trong tab tâm trạng. |
| **4. Thẻ chia sẻ** | 2 tỷ lệ (1080x1920 Story, 1080x1080 Square); đổi màu nền theo tâm trạng; tự che SĐT, email, link; cấm tạo nếu có cờ an toàn. | Chưa có tính năng tạo thẻ ảnh. | Thư mục `/design/share` có 2 mẫu HTML hoàn chỉnh kèm bộ chuyển 3 theme (Teal, Amber, Violet). | Cần engine vẽ thẻ: Client HTML Canvas (xuất PNG trực tiếp trên trình duyệt) kết hợp `@vercel/og` làm link preview. Regex che thông tin nhạy cảm. |
| **4. An toàn 3 mức** | Mức 1: Giữ chai, hiện màn hình hỗ trợ, admin ưu tiên 24h. Mức 2: Lời nhắn dịu dàng, nhãn nhạy cảm. Mức 3: Chặn/che, tăng điểm phạt. | Hệ thống cũ chỉ có báo cáo thủ công và khóa thiết bị cứng. | Màn `/design/safety` có lantern tĩnh lặng, số hotline (1900 6444, 111, 1800 1567), không dùng màu đỏ cảnh báo. | Cần xây dựng engine phân tích văn bản tiếng Việt (chuẩn hóa dấu, teencode), pipeline phân luồng tự động cho 3 mức. |
| **4. Admin Queue** | Hàng chờ duyệt mức 1 trong 24h; log kiểm duyệt; xử lý chai bị báo cáo. | Chưa có trang quản trị riêng biệt cho cờ an toàn. | Chưa có màn riêng trong design (dùng lại design token Nocturnal Sanctuary cho giao diện admin bí mật/token-protected). | Cần xây dựng trang `/admin/safety` bảo vệ bằng admin token để rà soát hàng chờ mức 1 và các chai bị báo cáo. |

---

## 3. Quy Hoạch 5 Giai Đoạn Triển Khai (Phases P1 – P5)

### Phase 1: Thẻ Chia Sẻ + Tâm Trạng Hôm Nay + Nhãn Chủ Đề (P1)
- **Mục tiêu:** Tăng tương tác người dùng hàng ngày và tạo kênh lan tỏa tự nhiên mà không phá vỡ tính ẩn danh.
- **Chi tiết thực hiện:**
  1. **Nhãn chủ đề (Topic Labels):**
     - Đưa 8 chủ đề vào `WriteModal`: Áp lực thi cử, Công việc, Gia đình, Tình cảm, Cô đơn, Xa nhà, Bản thân, Khác.
     - Bộ lọc chủ đề tại nút "Vớt một chai".
  2. **Tâm trạng hôm nay (Daily Mood Check-in):**
     - Component 6 tâm trạng: Bình yên, Vui, Mệt, Lo âu, Buồn, Cô đơn trên Trang chủ.
     - Lưu `mood_logs` (khóa kép `device_id` + `date`).
     - Logic ngưỡng $\ge 20$: nếu tổng số người chọn mood đó trong ngày $\ge 20$, hiển thị *"Hôm nay có X người cũng thấy như bạn 🌊"*; nếu $< 20$, hiển thị *"Còn nhiều người khác cũng như bạn"*.
  3. **Thẻ chia sẻ (Share Card Generator):**
     - Tích hợp toggle *"Cho phép chia sẻ thẻ"* khi viết chai (mặc định tắt).
     - Triển khai Client Canvas Renderer dựa trên mockup `/design/share`:
       - Tùy chọn 2 khung: 1080×1920 (Story) và 1080×1080 (Bài đăng vuông).
       - Chuyển màu nền theo tâm trạng: Calm Teal (`#02132c`), Warm Amber (`#1c0f04`), Soft Violet (`#110726`).
       - Tự động lọc regex che số điện thoại (`\b(0|\+84)[0-9]{9,10}\b`), email (`\S+@\S+\.\S+`), link URL trước khi render.
       - Watermark góc nhỏ: `Thư Trong Chai · bienxanhchualanh.vercel.app`.
- **Kiểm thử P1:** Unit test hàm che thông tin cá nhân; test logic ngưỡng 20 người; test xuất file ảnh PNG trên mobile Safari/Chrome.

---

### Phase 2: Phát Hiện Nguy Cơ + Màn Hình Hỗ Trợ + Hàng Chờ Admin Ưu Tiên (P2)
- **Mục tiêu:** Đảm bảo nguyên tắc "An toàn trước tăng trưởng", phát hiện và can thiệp kịp thời các khủng hoảng tâm lý.
- **Chi tiết thực hiện:**
  1. **Engine chuẩn hóa & nhận diện rủi ro:**
     - Chuẩn hóa chuỗi: chữ thường, chuyển mã unicode, khử dấu tiếng Việt đối chiếu kép, giải mã teencode phổ biến (`k`, `ko`, `hok`, `chjt`, `tu tu`, `chet`, `r.i.p`...).
     - Phân loại 3 mức theo SPEC:
       - **Mức 1 (Nguy cơ cao - Tự tử, tự hại):** Trạng thái chai chuyển `held`, không thả ra biển.
       - **Mức 2 (Kiệt sức, tuyệt vọng):** Vẫn cho thả, gắn cờ `is_sensitive = true`, kích hoạt modal vỗ về sau khi thả, chỉ người vớt bật tùy chọn mới đọc được.
       - **Mức 3 (Vi phạm thuần phong mỹ tục, quấy rối, rác, lộ info):** Tự động che / từ chối, tăng điểm `warning_score` cho `device_id`.
  2. **Màn hình hỗ trợ an toàn (Mức 1):**
     - Sử dụng nguyên vẹn giao diện `/design/safety/code.html`: nền xanh thẳm, ngọn đèn dịu, thông điệp ân cần *"Mình ở đây với bạn"*.
     - Danh sách hotline đã xác minh:
       - **111:** Tổng đài Quốc gia Bảo vệ Trẻ em & Hỗ trợ tâm lý (24/7, miễn cước).
       - **115:** Cấp cứu Y tế khẩn cấp.
       - **096 306 1414 / 1900 6444:** Đường dây Ngày Mai (đồng hành người trầm cảm).
       - **1800 1567:** Phím Số 3 (hỗ trợ khủng hoảng).
     - Nút "Nhắn cho người thân" (giao thức `sms:` soạn sẵn lời nhắn mở đầu an toàn).
     - Nút nhỏ "Mình ổn, quay lại sau".
  3. **Hàng chờ Admin ưu tiên:**
     - Endpoint bảo vệ `/api/admin/safety` (xác thực qua Secret Key).
     - Phân loại hàng đợi ưu tiên cho Tier 1 (mục tiêu duyệt trong vòng 24 giờ).
     - Lưu nhật ký quyết định (Audit Log).
- **Kiểm thử P2:** Test bộ từ điển rủi ro với 50 mẫu câu biến thể có dấu, không dấu, teencode; test luồng người dùng mức 1 không bị khóa thiết bị (tránh trừng phạt người đang đau buồn).

---

### Phase 3: Chai Hẹn Giờ + Mã Khôi Phục (P3)
- **Mục tiêu:** Tính năng gửi thư cho tương lai không cần tài khoản mà vẫn bảo toàn quyền sở hữu khi đổi máy/xóa cache.
- **Chi tiết thực hiện:**
  1. **Luồng tạo chai hẹn giờ:**
     - Tại màn Viết chai, chọn chế độ *"Hẹn giờ mở lại"*: 30 ngày, 100 ngày hoặc 365 ngày.
     - Chai hẹn giờ lưu trạng thái `mode = 'timed'`, không bao giờ hiển thị trên ocean drift chung.
     - Sinh mã khôi phục 8 ký tự dạng `XXXX-XXXX` (bỏ các ký tự dễ nhầm lẫn như 0, O, 1, I).
  2. **Màn hình Chai hẹn giờ (`/design/timed`):**
     - Vòng tròn đồng hồ cát SVG tính toán theo thời gian còn lại: `Còn X ngày nữa chai này sẽ trở về với bạn`.
     - Hộp hiển thị mã khôi phục kèm nút 1 chạm "Sao chép" và cảnh báo *"Hãy lưu mã này nếu bạn đổi thiết bị"*.
     - Danh sách các chai tương lai đã lưu trên thiết bị.
  3. **Cơ chế khôi phục & Mở chai:**
     - Chức năng "Nhập mã khôi phục" tại trang Nhật ký để liên kết lại chai hẹn giờ vào `device_id` mới.
     - Đến ngày mở: Chai xuất hiện ở vị trí đầu tiên trong Nhật ký kèm câu hỏi nhẹ: *"Bạn của ngày đó, hôm nay bạn muốn nói gì với họ?"* (có nút Bỏ qua).
- **Kiểm thử P3:** Test thuật toán sinh mã ngẫu nhiên không trùng; test API khôi phục đúng thiết bị; test logic tính toán ngày `open_at`.

---

### Phase 4: Chai Hành Trình (Journey Bottle) (P4)
- **Mục tiêu:** Tạo sợi dây kết nối sâu sắc, biến một tâm sự thành một hành trình lan tỏa sự ấm áp qua 5 người lạ.
- **Chi tiết thực hiện:**
  1. **Luồng trôi dạt tích lũy:**
     - Khi viết chai, bật toggle *"Cho phép chai đi xa"* $\rightarrow$ chai chuyển sang chế độ `journey`.
     - Người vớt đọc được chai sẽ có tùy chọn *"Thêm lời nhắn"* (tối đa 140 ký tự) bên cạnh Thả tim và Thả lại biển.
     - Hiển thị 4 khung câu gợi ý:
       - *“Mình hiểu cảm giác đó, bạn không một mình.”*
       - *“Điều từng giúp mình lúc như vậy là…”*
       - *“Bạn đã cố gắng nhiều rồi.”*
       - *“Mình không có lời khuyên, nhưng mình ở đây nghe bạn.”*
     - Lời nhắn đi qua bộ kiểm tra an toàn P2 trước khi ghi vào chuỗi `replies`.
  2. **Điều kiện cập bến:**
     - Chai dừng trôi khi đủ 5 lời nhắn (`hops_count = 5`) hoặc sau 7 ngày kể từ lúc thả. Trạng thái chuyển thành `docked`.
     - Mỗi thiết bị chỉ được gặp và phản hồi chai đúng 1 lần (kiểm tra qua `seen_bottles`). Không bao giờ vớt trúng chai của mình.
  3. **Màn hình Chai đã cập bến (`/design/journey`):**
     - Thư gốc thu gọn ở trên cùng (có nút mở rộng).
     - Dòng thời gian 5 bong bóng phản hồi dạng kính trong suốt với 5 biểu tượng đại dương (🌊 Sóng, 🐚 Vỏ ốc, ⭐ Sao biển, 🏮 Đèn biển, ⛵ Thuyền buồm).
     - Tác giả có quyền bấm nút *"Ẩn"* từng lời nhắn không mong muốn.
     - Tùy chọn tương tác cuối màn: *"Lời nhắn nào làm bạn thấy ấm nhất?"* và nút *"Tạo thẻ chia sẻ"*.
- **Kiểm thử P4:** Test luồng 5 người dùng phản hồi liên tiếp; test ngăn chặn tự vớt chai mình; test ẩn reply.

---

### Phase 5: Biểu Đồ Tâm Trạng + Bài Tập Ngắn (P5)
- **Mục tiêu:** Hoàn thiện trải nghiệm chữa lành sâu trong Nhật ký cá nhân.
- **Chi tiết thực hiện:**
  1. **Bài tập ngắn sau khi thả chai:**
     - Xuất hiện ngay sau khi thả chai thành công hoặc mở trong tab Tâm trạng:
       - **Bài tập 1:** Hít thở 1 phút cùng sóng biển (`/design/mood`): vòng tròn sóng co giãn 3 lớp (hít vào 4s - giữ 2s - thở ra 4s), có đồng hồ đếm ngược và nút "Bỏ qua".
       - **Bài tập 2:** *"Một điều nhỏ hôm nay bạn đã làm được là gì?"* (nhập ngắn hoặc bỏ qua).
  2. **Biểu đồ tâm trạng tuần & tháng:**
     - Hiển thị tại tab "Tuần này" trong Nhật ký tâm trạng (`/design/mood`) và thẻ tổng quan trong Nhật ký (`/design/journal`).
     - Vẽ đường cong spline SVG mềm mại phản ánh dao động cảm xúc 7 ngày qua.
     - Card *"Những lời ấm áp bạn đã nhận"*: tập hợp những câu hồi đáp được gắn tim nhiều nhất từ người lạ.
- **Kiểm thử P5:** Test render đường cong SVG với dữ liệu thiếu ngày; test hiệu năng animation co giãn vòng thở trên thiết bị di động cấu hình thấp.

---

## 4. Rủi Ro Kỹ Thuật & Câu Hỏi Cần Chốt (Risks & Questions)

### 4.1. Rủi ro kỹ thuật (Risks)
1. **Thiếu codebase hiện hữu tại local workspace:**
   - *Rủi ro:* Folder hiện tại mới chỉ có file `docs/SPEC.md` và thư mục `design/`. Nếu ứng dụng production đã có cơ sở dữ liệu và code gốc riêng, việc dựng mới hoàn toàn có thể làm lệch schema hoặc mất lịch sử tính năng hiện tại (device lock, appeal, reset 03:00).
   - *Biện pháp giảm thiểu:* Cần xác nhận rõ: He sẽ copy/clone codebase hiện hữu vào đây, hay c4 sẽ khởi tạo scaffolding Next.js chuẩn mực mới từ đầu và tích hợp trọn vẹn cả base features lẫn SPEC/design?
2. **Độ chính xác của bộ lọc an toàn tiếng Việt (False Positives / Negatives):**
   - *Rủi ro:* Teencode, từ lóng và cách viết tách chữ (`t.ự t.ử`, `c.h.ế.t`) có thể vượt qua regex đơn thuần, hoặc câu nói đùa thông thường bị báo nhầm Mức 1 khiến người dùng hoang mang.
   - *Biện pháp giảm thiểu:* Áp dụng pipeline 2 bước: Bước 1 regex chuẩn hóa cục bộ; Bước 2 nếu điểm nghi vấn nằm trong vùng xám $\rightarrow$ gọi mô hình phân loại phía server hoặc đưa vào hàng chờ admin. Khi báo nhầm, **tuyệt đối chỉ giữ chai (`held`), không khóa thiết bị**.
3. **Mất dữ liệu Device ID khi xóa trình duyệt:**
   - *Rủi ro:* Người dùng dùng tab ẩn danh (Incognito) hoặc bấm "Clear data" trên điện thoại sẽ mất Device ID, dẫn đến mất quyền truy cập chai hẹn giờ hoặc nhật ký.
   - *Biện pháp giảm thiểu:* Tính năng mã khôi phục 8 ký tự (P3) giải quyết triệt để rủi ro này cho chai hẹn giờ.
4. **Hiệu năng render Thẻ chia sẻ (Share Card) trên mobile:**
   - *Rủi ro:* Dùng `@vercel/og` trên server có thể tốn tài nguyên serverless nếu lượng request lớn; dùng Canvas client-side có thể bị lỗi font (`Plus Jakarta Sans`, `Fraunces`) nếu font chưa tải xong.
   - *Biện pháp giảm thiểu:* Dùng `document.fonts.ready` trước khi render Canvas ở client; kết hợp fallback ảnh vector tĩnh.
5. **Độ tin cậy của các số tổng đài khẩn cấp:**
   - *Rủi ro:* Hotline không hoạt động hoặc đổi đầu số gây hậu quả nghiêm trọng cho người dùng khủng hoảng.
   - *Biện pháp giảm thiểu:* Luôn đối chiếu số 111 (Quốc gia) và 115 (Cấp cứu); kiểm tra định kỳ tình trạng tiếp sóng của 1900 6444 (Ngày Mai) và 1800 1567.

### 4.2. Câu hỏi cần He phê duyệt (Questions)
1. **Về codebase nền tảng:** He muốn c4 dựng mới khung Next.js 14 App Router + Tailwind (được cấu hình đúng theo `/design`) ngay trong thư mục này và tích hợp sẵn đầy đủ tính năng gốc (report, device lock, appeal, daily reset 03:00), hay He sẽ import repo có sẵn trước?
2. **Về cơ sở dữ liệu:** Hệ thống sẽ kết nối tới dịch vụ cơ sở dữ liệu nào (Vercel Postgres, Supabase, Neon PostgreSQL, hay SQLite/Prisma cho bản dev local)?
3. **Về luồng duyệt Admin:** He muốn admin truy cập qua giao diện web bí mật (được bảo vệ bằng Secret Token qua URL/Cookie) hay xử lý qua Telegram Bot / webhook nội bộ?

---

## 5. Tiến độ thực hiện & Bàn giao (Implementation Status)

Tất cả 5 giai đoạn (P1 – P5) đã hoàn thành đầy đủ, bám sát bộ giao diện `/design`, bảo toàn 100% các tính năng hiện hữu và nguyên tắc ẩn danh tuyệt đối:

| Giai đoạn | Nội dung chính đã hoàn thành | Trạng thái | Commit | Unit Tests |
|---|---|---|---|---|
| **Phase 1** | Check-in tâm trạng hàng ngày (ngưỡng $\ge 20$ người), 8 nhãn chủ đề & bộ lọc khi vớt, xuất thẻ chia sẻ 1080×1920 Story và 1080×1080 Square (tự che SĐT, email, URL). | **Hoàn thành** | `264c633` | 13/13 passing |
| **Phase 2** | Bộ lọc an toàn 3 tầng (Tier 1/2/3), chuẩn hóa teencode và khử dấu, màn hình chăm sóc `/design/safety`, hotline đã kiểm chứng (111, 096 306 1414, 1800 1567, 115), hàng chờ admin ưu tiên và nhật ký quyết định. | **Hoàn thành** | `63427c9` | 23/23 passing |
| **Phase 3** | Chai hẹn giờ (30/100/365 ngày), mã khôi phục 8 ký tự `XXXX-XXXX`, giao diện đếm ngược đồng hồ cát, bảo mật tuyệt đối không trôi ra biển, luồng mở lại kèm câu hỏi chiêm nghiệm và nút Bỏ qua. | **Hoàn thành** | `60075a3` | 9/9 passing |
| **Phase 4** | Chai hải trình (chế độ `journey` / `allowFar`), trôi qua tối đa 5 thiết bị lạ, hồi âm 140 ký tự kèm 4 khung câu gợi ý, kiểm duyệt an toàn lời hồi âm, tự động cập bến sau 5 chặng hoặc 7 ngày, tác giả có quyền ẩn lời nhắn. | **Hoàn thành** | `b9fec12` | 11/11 passing |
| **Phase 5** | Biểu đồ sóng tâm trạng 7 ngày (curved spline SVG + faint water guides + nhãn ngày T2..CN), thẻ "Lời ấm áp từ biển xa" (những lời hồi đáp nhận được kèm nút Cảm ơn), bài tập thở 1 phút thu phóng vòng sóng có nút Bỏ qua. | **Hoàn thành** | `7f5bd51` | 7/7 passing |

- **Tổng số Unit Tests:** 63/63 passing (toàn bộ 9 test suites).
- **Production Build:** `next build` hoàn tất sạch sẽ (mã thoát 0, 14 routes tĩnh và động).
- **Preview Environment:** Sẵn sàng trên cổng `http://localhost:3000`. Chưa deploy lên môi trường production.

---
*Cập nhật lần cuối: 28/11/2026.*
