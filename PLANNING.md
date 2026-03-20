# Seedr — Figma Plugin: AI Copywriting & Content Fill

## Tổng quan

Seedr là Figma plugin kết hợp **content fill** + **AI copywriting** + **localization** trong một plugin duy nhất. Đây là lợi thế cạnh tranh chính — không plugin nào trên thị trường kết hợp cả 3 mảng này.

---

## Mô hình kinh doanh

### BYOK (Bring Your Own Key) — Mô hình chính cho v1

- User tự nhập API key (OpenAI làm mặc định)
- Không tốn chi phí AI, user tự trả
- Không cần backend server
- Sau này có thể thêm Claude, Groq... như option
- FigGPT (~55K downloads) đã chứng minh BYOK hoạt động tốt trên Figma

### Kiếm tiền trên Figma Community

#### Hệ thống thanh toán của Figma

- Figma có **native payment system** (ra mắt 2024), dùng **Stripe Connect**
- Figma hiện lấy **0% commission** (giai đoạn đầu, có thể tăng 10-30% sau)
- Buyer trả tiền trực tiếp trong Figma UI — nút "Buy" / "Subscribe" trên Community page
- Plugin dùng `figma.payments` API để check license status

#### Yêu cầu để bán

- Tài khoản Figma (free tier đủ để publish)
- Tài khoản **Stripe Connect** (cần xác minh danh tính, tài khoản ngân hàng, thông tin thuế)
- Không cần doanh nghiệp chính thức — cá nhân/sole proprietor được
- Stripe hỗ trợ 46+ quốc gia (kiểm tra Stripe country list cho VN)

#### Pricing model đề xuất cho Seedr

| Tier | Giá | Tính năng |
|------|-----|-----------|
| **Free** | $0 | Content fill cơ bản (tên, email, phone, date, price), offline mode |
| **Pro** | ~$5-8/tháng hoặc $39-49/năm | AI copywriting, bulk fill, preset, đa ngôn ngữ, brand voice, A/B variations, JSON import |

**Lý do chọn mức giá này:**
- Mức giá phổ biến cho Figma plugin: $5-12/tháng, $29-59/năm
- FigGPT: free BYOK, Magician: $5-12/tháng, CopyDoc: ~$12/tháng
- AI plugin dùng BYOK nên giá thấp hơn plugin tự host AI ($5-8 thay vì $12+)
- Free tier phải đủ hấp dẫn để tăng installs → tăng ranking trên Community

**Chiến lược freemium:**
- Plugin **free to install** — tối đa hóa installs và visibility
- Free tier cho trải nghiệm đủ giá trị trước khi chạm paywall
- Free trial 7 ngày cho Pro tier
- Giảm giá 20-40% cho annual plan

#### Kênh bán hàng thay thế (nếu cần)

| Platform | Ưu điểm | Nhược điểm |
|----------|---------|------------|
| **Figma native** (ưu tiên) | Thấp ma sát nhất, mua trong Figma | Có thể bị commission sau |
| **LemonSqueezy** | Xử lý thuế quốc tế tốt, Merchant of Record | User phải rời Figma để mua |
| **Gumroad** | Đơn giản, nhiều indie dùng | Ít tính năng hơn LemonSqueezy |

---

## Phân tích đối thủ cạnh tranh (chi tiết)

### Content Reel (by Microsoft)

- **Loại**: Content fill thuần
- **Giá**: Hoàn toàn free
- **Tính năng**: Text strings (names, emails, phones, addresses, dates), avatars, icons, custom content, share collections
- **Điểm mạnh**: Microsoft-backed, gold standard cho placeholder content
- **Điểm yếu**: Không có AI copywriting
- **Seedr cạnh tranh bằng**: AI copy + localization + auto-detect layer name

### FigGPT

- **Loại**: AI copywriting
- **Giá**: Free BYOK (OpenAI key), có paid subscription
- **Downloads**: ~55,200
- **Tính năng**: AI copy generation, quick actions, custom actions (reusable prompts), 40+ languages, bulk editing, prompt suffix cho brand consistency
- **Điểm mạnh**: BYOK model, custom actions, multilingual
- **Điểm yếu**: Không có content fill (names, avatars, etc.)
- **Seedr cạnh tranh bằng**: Content fill + offline mode + A/B variations

### Magician (by Diagram)

- **Loại**: AI creative suite
- **Giá**: $5-12/tháng, 7-day trial
- **Tính năng**: Magic Copy (AI copywriting), Magic Icon (AI icon gen), Magic Image (AI image gen), text-to-design
- **Điểm mạnh**: Multi-modal (copy + icon + image), UI đẹp
- **Điểm yếu**: Đắt, không có content fill
- **Seedr cạnh tranh bằng**: Giá rẻ hơn (BYOK), content fill, localization

### Typper (3 plugin riêng biệt)

- **Loại**: AI text + image + code
- **Giá**: Hoàn toàn free
- **Tính năng**: AI text gen & editing, bulk translation, AI image gen, design-to-code
- **Điểm mạnh**: Free, cover nhiều mảng
- **Điểm yếu**: Chia 3 plugin riêng (UX phân mảnh), không có structured content fill
- **Seedr cạnh tranh bằng**: All-in-one, content fill, better UX

### CopySpark

- **Loại**: AI copywriting
- **Giá**: Không rõ
- **Tính năng**: AI UX copy, grammar fixes, content shortening
- **AI Models**: ChatGPT + Gemini (dual model)
- **Điểm mạnh**: Hỗ trợ 2 AI model
- **Điểm yếu**: Ít tính năng, user base nhỏ

### Frontitude UX Writing Assistant

- **Loại**: UX copy chuyên sâu
- **Giá**: Beta free, paid sau beta
- **Tính năng**: Context-aware AI copy, character limit awareness, content guidelines enforcement, violation scanning
- **Điểm mạnh**: Context-aware, character limit — **đây là đối thủ đáng chú ý nhất**
- **Điểm yếu**: Không có content fill, đang beta

### CopyDoc (by Hypermatic)

- **Loại**: Copy management + import/export
- **Giá**: Free + Pro ~$12/tháng
- **Tính năng**: Import/export CSV/JSON/XLIFF/Excel/DOCX, spell check, Google Sheets/Airtable integration, text expander, data table gen, localization
- **Điểm mạnh**: Import/export rất mạnh
- **Điểm yếu**: Không có AI copywriting

### Bảng so sánh tính năng

| Tính năng | Content Reel | FigGPT | Magician | Typper | CopyDoc | Frontitude | **Seedr** |
|-----------|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| Content fill (names, emails) | YES | - | - | - | - | - | **YES** |
| Avatar/image fill | YES | - | YES (AI) | YES (AI) | - | - | **YES** |
| AI copywriting | - | YES | YES | YES | YES | YES | **YES** |
| Bulk editing | - | YES | - | YES | YES | - | **YES** |
| BYOK (own API key) | - | YES | - | ? | - | - | **YES** |
| Multi-model AI | - | OpenAI | OpenAI | ? | - | proprietary | **Planned** |
| Multilingual/dịch | - | YES (40+) | - | YES | YES (XLIFF) | - | **YES** |
| Brand voice | - | YES (prompt suffix) | - | - | - | YES | **YES** |
| Character limit aware | - | - | - | - | - | YES | **YES** |
| CSV/JSON import | - | - | - | - | YES | - | **YES** |
| A/B variations | - | - | - | - | - | - | **YES** |
| Auto-detect layer name | - | - | - | - | - | - | **YES** |
| Offline mode | - | - | - | - | - | - | **YES** |

### Lưu ý: Figma đang thêm AI first-party

- Figma Make: AI prototyping
- Figma Buzz: AI marketing assets
- AI image editing (object removal, image extension) — ra mắt 12/2025
- AI credits system launching 2026

→ **Seedr nên tập trung vào content fill + UX copy niche** nơi Figma chưa cạnh tranh trực tiếp.

---

## Tính năng chi tiết Seedr

### Content Fill

#### Core (v0.1-v0.3)

- Fill tên người (theo quốc gia/giới tính)
- Fill email, phone, địa chỉ
- Fill ngày tháng, số liệu, giá tiền
- Fill avatar (random từ thư viện hoặc API)
- Fill ảnh placeholder theo category (food, travel, tech...)
- Auto-detect loại content từ layer name (`#name`, `#email`, `#price`)
- Offline mode — content fill cơ bản chạy không cần API

#### Extended (v0.7+)

- Fill rating/review (sao, điểm số, nhận xét ngắn)
- Fill data table (dashboard, admin panel)
- Fill notification/status message ("3 items in cart", "Payment successful"...)
- Custom data set — user tự tạo bộ dữ liệu, save lại dùng lại
- Component/Instance support — fill vào component instances
- JSON/CSV import — import data thật từ backend, Google Sheets

### AI Copywriting (BYOK)

#### Core (v0.5)

- Viết headline, tagline, CTA button
- Viết mô tả sản phẩm, bio, review
- Chọn tone (professional, casual, playful, luxury...)
- Chọn ngôn ngữ output
- Viết lại/rút gọn text đã có
- Character limit awareness — AI viết vừa khung text

#### Extended (v1.0+)

- UX microcopy — error message, empty state, tooltip, onboarding text
- A/B variations — tạo 2-3 phiên bản copy để so sánh
- Brand voice/guidelines — user nhập brand guide, AI viết đúng giọng
- Multi-model support — OpenAI (mặc định), Claude, Groq

#### Bỏ/để rất sau

- ~~Grammar & spell check~~ — cạnh tranh Grammarly không nên
- ~~Context-aware AI đọc layout~~ — hay nhưng rất khó làm tốt

### Localization (v1.0)

- Dịch text sang nhiều ngôn ngữ (40+)
- ~~Preview text expansion~~ — phức tạp kỹ thuật, để v2+

### UX Plugin

- Panel UI bên phải Figma
- Chọn layer → click generate
- Bulk fill nhiều layer cùng lúc
- Lưu preset (ví dụ: "E-commerce product card", "User profile")
- Undo/history — hoàn tác nếu content không ưng
- Favorites — lưu content hay để dùng lại

### Kỹ thuật

- Error handling cho API — rate limit, invalid key, network failure
- `figma.payments` API — check license status cho paid features
- Figma Variables integration (v1.5+)

---

## Roadmap

| Phase | Nội dung |
|-------|----------|
| **v0.1** | Content fill cơ bản (offline): tên, email, phone, date, price. Auto-fill by layer name convention |
| **v0.3** | Avatar, ảnh placeholder, component instance support |
| **v0.5** | AI copywriting (BYOK OpenAI): headline, CTA, product desc, tone selection, character limit |
| **v0.7** | Bulk fill, preset, JSON/CSV import |
| **v1.0** | Localization, A/B variations, brand voice → publish free + paid tier |
| **v1.5** | Figma Variables, UX microcopy, custom dataset, multi-model AI |

---

## Marketing khi launch

- Publish trên **Product Hunt**
- Landing page đơn giản cho SEO
- Share trên Twitter/X, LinkedIn, Figma community forums
- Demo video (Loom/YouTube)
- Changelog cho mỗi update để re-engage users
