# Thư Trong Chai – Bản thiết kế nâng cấp

Đối tượng: học sinh, sinh viên, người đi làm. Mục tiêu: nhiều người dùng và chữa lành sâu. Giao diện do Google Stitch dựng theo các prompt ở mục 5.

## 1. Nguyên tắc xuyên suốt

- **An toàn trước tăng trưởng:** mọi tính năng đều đi qua bước kiểm tra an toàn trước khi chai ra biển.
- **Ẩn danh thật:** không tên, không tài khoản, chỉ dùng Device ID.
- **Mỗi màn hình một hành động chính:** người đang buồn không cần nhiều lựa chọn.
- **Không ép buộc:** mọi bài tập, câu hỏi đều có nút “Bỏ qua”.
- **Không thay thế chuyên gia:** ghi rõ trong phần Hỗ trợ và màn hình an toàn.

## 2. Chai hành trình

### Luồng

1. Người A viết chai, chọn nhãn chủ đề và bật “Cho phép chai đi xa”.
2. Hệ thống kiểm tra an toàn (mục 4). Nếu qua, chai bắt đầu trôi.
3. Người B vớt được chai, đọc xong chọn: Thả tim, Thêm lời nhắn, hoặc Thả lại biển.
4. Lời nhắn tối đa 140 ký tự, có khung câu gợi ý. Lời nhắn được kiểm tra an toàn rồi mới gắn vào chuỗi.
5. Chai dừng trôi khi đủ 5 lời nhắn hoặc sau 7 ngày.
6. A nhận thông báo “Chai của bạn đã cập bến” và đọc cả chuỗi lời nhắn.

### Quy tắc

- Mỗi thiết bị chỉ gặp một chai đúng một lần.
- Không vớt được chai của chính mình.
- A có thể ẩn từng lời nhắn không muốn giữ.
- Chai bị báo cáo sẽ ngừng trôi cho đến khi admin xem.
- Trạng thái chai: drifting (đang trôi), docked (đã cập bến), expired (hết hạn), held (giữ lại để xem xét), removed (đã gỡ).

### Khung câu gợi ý cho lời hồi đáp

- “Mình hiểu cảm giác đó, bạn không một mình.”
- “Điều từng giúp mình lúc như vậy là…”
- “Bạn đã cố gắng nhiều rồi.”
- “Mình không có lời khuyên, nhưng mình ở đây nghe bạn.”

Không gợi ý các câu kiểu “Cố lên thôi”, “Có gì đâu mà buồn”, vì dễ làm người viết thấy bị xem nhẹ.

### Dữ liệu gợi ý

| Bảng | Trường chính |
| --- | --- |
| bottles | id, author\_device, text, topic, mood, mode (normal / journey / timed), status, hops\_count, created\_at, expires\_at, open\_at |
| replies | id, bottle\_id, device, text, template\_id, status, created\_at |
| seen\_bottles | device, bottle\_id |
| mood\_logs | device, date, mood |
| safety\_flags | id, target\_type, target\_id, tier, matched\_pattern, status, reviewed\_by, created\_at |
| share\_settings | bottle\_id, allow\_share |

## 3. Các tính năng kéo người dùng

### Chai hẹn giờ

- Chọn mở sau 30, 100 hoặc 365 ngày. Nội dung chỉ chủ chai đọc được, không ra biển.
- Vì không có tài khoản, tạo “mã khôi phục” 8 ký tự khi gửi để người dùng không mất chai nếu xóa dữ liệu trình duyệt.
- Đến ngày mở: thông báo đẩy (nếu được cấp quyền) hoặc hiện chai ngay khi mở app.
- Khi mở, hỏi nhẹ: “Bạn của ngày đó, hôm nay bạn muốn nói gì với họ?”, có nút Bỏ qua.

### Tâm trạng hôm nay

- Sáu lựa chọn: Bình yên, Vui, Mệt, Lo âu, Buồn, Cô đơn. Mỗi ngày chọn một lần.
- Hiện “Hôm nay có X người cũng thấy như bạn” chỉ khi X từ 20 trở lên; dưới đó hiện “Còn nhiều người khác cũng như bạn” để tránh số liệu đáng buồn.
- Cuối tuần và cuối tháng hiện biểu đồ tâm trạng trong Nhật ký, kèm những lời hồi đáp ấm áp đã nhận.

### Nhãn chủ đề

Áp lực thi cử, Công việc, Gia đình, Tình cảm, Cô đơn, Xa nhà, Bản thân, Khác. Người vớt có thể chọn loại chai muốn đọc.

### Bài tập ngắn sau khi thả chai (chọn một)

- Hít thở 1 phút với vòng sóng thu phóng.
- “Một điều nhỏ hôm nay bạn đã làm được là gì?”
- Luôn có nút “Bỏ qua”.

## 4. Thẻ chia sẻ và an toàn

### Thẻ chia sẻ

- Chỉ chia sẻ được chai của chính mình, hoặc chai của người khác khi tác giả bật “Cho phép chia sẻ”. Mặc định là tắt.
- Hai kích cỡ: 1080×1920 (Story) và 1080×1080 (bài đăng).
- Nội dung: trích tối đa 140 ký tự, nền biển đêm đổi màu theo tâm trạng, logo và đường dẫn nhỏ ở góc.
- Tự che số điện thoại, đường link, email trước khi vẽ thẻ.
- Không tạo thẻ cho chai bị cờ an toàn.
- Cách làm: vẽ bằng canvas phía trình duyệt, hoặc dùng @vercel/og trên server.

### Phát hiện nguy cơ: ba mức

| Mức | Dấu hiệu | Xử lý |
| --- | --- | --- |
| 1 – Nguy cơ cao | Ý định hoặc kế hoạch tự tử, tự làm đau bản thân | Không thả ra biển, giữ lại (held), hiện màn hình hỗ trợ cho tác giả, đưa vào hàng chờ admin ưu tiên |
| 2 – Kiệt sức, tuyệt vọng | “Không còn hy vọng”, “chẳng ai cần mình” | Cho thả, nhưng hiện lời nhắn dịu dàng sau khi thả và gợi ý nguồn hỗ trợ. Chai được gắn nhãn nhạy cảm, chỉ hiện cho người vớt đã bật “Sẵn sàng đọc chai nặng” |
| 3 – Vi phạm | Quấy rối, thô tục, số điện thoại, địa chỉ, quảng cáo | Chặn hoặc che thông tin, tăng điểm cảnh báo thiết bị |

### Cách nhận diện

1. Chuẩn hóa văn bản: chữ thường, bỏ dấu để đối chiếu thêm, xử lý viết tắt và teencode, bỏ ký tự kéo dài.
2. So khớp theo cụm từ, không theo từ đơn, ví dụ các cụm thể hiện ý muốn chết, không muốn sống, tự tử, tự hại. Danh sách cụm do admin quản lý trong bảng cấu hình để cập nhật không cần sửa mã.
3. Chỉ dùng từ khóa là chưa đủ vì dễ bỏ sót và dễ báo nhầm. Nên thêm bước phân loại bằng mô hình ngôn ngữ phía server cho văn bản bị nghi ngờ, rồi để người xem xét quyết định cuối cùng.
4. Khi báo nhầm, chỉ ảnh hưởng đến việc thả chai, không khóa thiết bị.

### Màn hình hỗ trợ cho tác giả (mức 1)

Ngôn từ gợi ý:

- Dòng chính: “Cảm ơn bạn đã tin tưởng nói ra. Điều bạn đang mang nghe rất nặng nề, và mình quan tâm đến bạn.”
- “Chai này mình giữ lại, chưa thả ra biển, vì bạn xứng đáng nhận được sự đồng hành tốt hơn lời nhắn của người lạ.”
- Nút chính: “Gọi cho ai đó ngay” (mở danh sách đường dây), nút phụ: “Nhắn cho một người thân tin cậy”, nút nhỏ: “Mình ổn, quay lại sau”.
- Danh sách đường dây hỗ trợ phải được kiểm tra lại còn hoạt động trước khi phát hành. Số 111 (Tổng đài quốc gia bảo vệ trẻ em) và 115 (cấp cứu y tế) là các số đã biết; các đường dây hỗ trợ tâm lý khác hãy tự xác minh từ trang chính thức của tổ chức, không nên điền theo trí nhớ.
- Không dùng những câu kiểu “Mình hiểu vì sao bạn muốn vậy”. Công nhận nỗi đau, không công nhận mong muốn chấm dứt sự sống.

### Quy trình admin

- Hàng chờ ưu tiên cho mức 1: xem trong vòng 24 giờ (hoặc nhanh hơn nếu có người trực).
- Mọi quyết định (giữ, thả, gỡ) đều có nhật ký.
- Báo cáo từ người dùng tự động đưa chai vào trạng thái held cho đến khi xem xét.
- Ghi rõ trong Điều khoản: app là không gian chia sẻ, không phải dịch vụ y tế.

### Chỉ số theo dõi

- Tỷ lệ chai bị giữ (held) và tỷ lệ báo nhầm.
- Thời gian admin xử lý trung bình.
- Số người quay lại sau 7 ngày (D7).
- Tỷ lệ chai nhận được ít nhất một lời hồi đáp.

## 5. Prompt cho Google Stitch

Mẹo dùng: dán **Prompt nền** để tạo màn Trang chủ trước, rồi dùng chế độ chỉnh sửa để tạo từng màn sau, để Stitch giữ nhất quán phong cách. Chọn chế độ Mobile. Giữ nguyên chữ tiếng Việt trong ngoặc kép.

### Prompt nền – Trang chủ

```
Design a mobile app home screen for “Thư Trong Chai”, an anonymous healing app where people drift messages in bottles into the sea. Mood: calm, safe, dreamy night ocean. Palette: deep navy #0b1d36 background, soft teal #5fd1c6 accents, warm moonlight cream #f6ecd2 for text highlights, subtle glass-like translucent cards. Font: rounded humanist sans-serif, large and gentle, high contrast for readability. Background: animated-looking night sea with soft waves and a moon reflection.
Top bar: small chip with “🌊 Hôm nay có 128 chai đang trôi”, a speaker icon, and a lifebuoy icon for help.
Center: title “Thư Trong Chai” and subtitle “Nói với biển cả. Sẽ không ai biết là bạn.”
Below: a row of 6 mood chips with the label “Hôm nay bạn thế nào?”: Bình yên, Vui, Mệt, Lo âu, Buồn, Cô đơn.
Bottom: two big rounded buttons: primary “Thả xuống biển” and secondary “Vớt một chai”. Under them a small text link “Chai hẹn giờ”.
Bottom navigation: Biển, Nhật ký, Hỗ trợ. Generous spacing, no clutter, one clear primary action.
```

### Màn Viết chai

```
Same app and style as the home screen. Screen “Viết chai của bạn”. Big translucent text area with placeholder “Điều gì đang nằm trong lòng bạn?”, counter “0 / 800”. Above it a row of topic chips: Áp lực thi cử, Công việc, Gia đình, Tình cảm, Cô đơn, Xa nhà, Bản thân, Khác. Below the text area three option rows with toggles: “Cho phép chai đi xa”, “Cho phép chia sẻ thẻ”, and a segmented control “Thả ra biển / Hẹn giờ mở lại”. When the timer option is selected show choices “30 ngày, 100 ngày, 365 ngày”. Footer buttons: “Huỷ” (text) and “Thả xuống biển” (primary). Small note under the field: “Không tên, không tài khoản.”
```

### Màn Vớt chai

```
Same style. Screen showing a message in a glowing glass bottle that has just washed ashore, opened as a paper letter card. Header “Một người lạ viết:” with a small topic chip. Letter text is large with generous line height. Small countdown “⏳ 05:00”. Action row of rounded icon buttons: “❤️ Thả tim”, “🔖 Lưu thư”, “💬 Thêm lời nhắn”, “🌊 Thả lại biển”, and a subtle “⚠️ Báo cáo” link at the bottom. A bottom sheet preview shows suggested reply frames as selectable chips: “Mình hiểu cảm giác đó”, “Bạn đã cố gắng nhiều rồi”, “Điều từng giúp mình là…”, with a text field “Viết tối đa 140 ký tự”.
```

### Màn Chai đã cập bến (chuỗi hành trình)

```
Same style. Screen “Chai của bạn đã cập bến 🌅”. Show the user’s original bottle on top as a collapsed card, then a vertical timeline of 5 replies as soft glass bubbles with small ocean icons (wave, shell, star, lighthouse, boat) and labels “Người qua biển thứ 1…5”. Each bubble has a small “Ẩn” option. At the bottom: a gentle prompt “Lời nhắn nào làm bạn thấy ấm nhất?” with 5 heart chips, and buttons “Lưu lại” and “Tạo thẻ chia sẻ”.
```

### Màn Chai hẹn giờ

```
Same style. Screen “Chai hẹn giờ”. Illustration of a sealed bottle floating with a small moon and a countdown ring. Text “Còn 87 ngày nữa chai này sẽ trở về với bạn.” Show recovery code in a rounded box “Mã khôi phục: A7K2-9QXM” with a copy button and the note “Hãy lưu mã này nếu bạn đổi thiết bị.” List of other timed bottles with dates, each as a small card.
```

### Màn Tâm trạng hôm nay và biểu đồ

```
Same style. Screen with a large soft circular selector of 6 moods (Bình yên, Vui, Mệt, Lo âu, Buồn, Cô đơn), each with a calm abstract wave icon in a different tint. After selection show the message “Hôm nay có nhiều người cũng thấy như bạn 🌊” and a gentle 1-minute breathing exercise card with a “Bỏ qua” link. A second tab “Tuần này” shows a smooth wave-shaped mood line chart and a card “Những lời ấm áp bạn đã nhận”.
```

### Thẻ chia sẻ

```
Design two share-card templates (1080×1920 story and 1080×1080 square) for “Thư Trong Chai”. Night-ocean gradient background that can shift hue by mood (calm teal, warm amber, soft violet), a short quote in the center in large elegant rounded serif, a small floating bottle icon above it, and a tiny footer “Thư Trong Chai · bienxanhchualanh.vercel.app”. Very minimal, no faces, no personal info.
```

### Màn hỗ trợ an toàn (khi chai bị giữ)

```
Same style but even softer and quieter: dark warm navy, a single lantern glow in the center. Title “Mình ở đây với bạn”. Body in short paragraphs: “Cảm ơn bạn đã tin tưởng nói ra. Chai này mình giữ lại, chưa thả ra biển, vì bạn xứng đáng nhận được sự đồng hành tốt hơn.” Three stacked buttons: primary “Gọi cho ai đó ngay”, secondary “Nhắn cho một người thân tin cậy”, tertiary text “Mình ổn, quay lại sau”. Small footnote: “Thư Trong Chai không thay thế chuyên gia hỗ trợ tâm lý.” No bright colors, no alarming red, no exclamation marks.
```

### Màn Nhật ký

```
Same style. Screen “Nhật ký của bạn” with 4 tabs: Đã thả, Đã vớt, Đã lưu, Hỗ trợ. Each item is a small glass card with date, topic chip, and a status badge (Đang trôi, Đã cập bến, Hết hạn). On top a summary card with mood wave chart of the last 7 days. Empty states use a gentle illustration and a short warm sentence.
```

## 6. Lộ trình triển khai

| Giai đoạn | Việc làm |
| --- | --- |
| Tuần 1–2 | Thẻ chia sẻ, tâm trạng hôm nay, nhãn chủ đề |
| Tuần 3–4 | Phát hiện nguy cơ (mức 1–3), màn hình hỗ trợ, hàng chờ admin ưu tiên |
| Tháng 2 | Chai hẹn giờ và mã khôi phục, chai hành trình |
| Sau đó | Biểu đồ tâm trạng, bài tập ngắn, thông báo đẩy |

### Danh sách kiểm trước khi ra mắt

- [ ] Đã xác minh mọi số đường dây hỗ trợ còn hoạt động
- [ ] Đã thử bộ cụm từ nguy cơ với nhiều cách viết (có dấu, không dấu, teencode)
- [ ] Có người trực hoặc quy trình xử lý hàng chờ mức 1
- [ ] Điều khoản và chính sách quyền riêng tư nêu rõ dữ liệu lưu gì và lưu bao lâu
- [ ] Đã thử luồng trên điện thoại cũ và mạng yếu
- [ ] Đã kiểm tra thẻ chia sẻ không lộ thông tin cá nhân
