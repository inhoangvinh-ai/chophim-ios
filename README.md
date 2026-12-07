# Chophim

> Ứng dụng xem phim cho iOS/iPadOS được phát triển theo hướng **vibe
> coding**, lấy cảm hứng từ trải nghiệm và chức năng của ứng dụng
> Chophim trên Android TV.

**Phiên bản:** v1.0.0\
**Nền tảng:** iOS / iPadOS\

## Tính năng

-   **Trang chủ:** giao diện phong cách rạp phim tối màu, hero carousel
    và các dải phim.
-   **Duyệt phim:** lọc theo loại, quốc gia, thể loại, năm; hỗ trợ phân
    trang vô hạn.
-   **Tìm kiếm:** debounce, gợi ý gần đây và nội dung phổ biến.
-   **Chi tiết phim:** chuyển server, danh sách tập, đánh giá và thông
    tin phim.
-   **Phát HLS:** điều khiển gốc, tiếp tục từ vị trí đã xem, tua ±10
    giây, xem lại và chế độ toàn màn hình.
-   **Proxy HLS:** hỗ trợ thêm header trình duyệt, xử lý redirect, byte
    range và sửa lỗi segment MPEG-TS bị CDN giả dạng PNG.
-   **Ảnh:** có cơ chế dự phòng, dùng liên kết trực tiếp `phimg.com` và
    `wsrv.nl` cho các host khác.
-   **Phụ đề:** WebVTT ngoài, có nút bật/tắt CC.
-   **Lưu yêu thích và lịch sử xem:** lưu ngay trên máy bằng
    `expo-sqlite/kv-store`.
-   **Giao diện đa thiết bị:** hỗ trợ iPhone, iPad và các hướng xoay màn
    hình.

## Lưu ý về bản phát hành

-   Đây là bản build chưa ký (*unsigned*), không được phát hành qua App
    Store hoặc TestFlight.
-   Ứng dụng được phát triển theo phương pháp AI hỗ trợ lập trình; có
    thể còn lỗi hoặc hành vi chưa lường trước. Báo cáo lỗi và góp ý đều
    được hoan nghênh.
-   Tên phiên bản, trạng thái build và khả năng tương thích có thể thay
    đổi theo từng lần cập nhật.

## Giấy phép và phạm vi sử dụng

### 1. Giấy phép dự kiến cho phần mã nguồn do dự án tự tạo

Dự án đề xuất sử dụng **PolyForm Noncommercial License 1.0.0** cho phần
mã nguồn, tài liệu và thành phần mà người phát hành có đầy đủ quyền cấp
phép.

-   Cho phép sử dụng, nghiên cứu, thử nghiệm, chỉnh sửa và phân phối
    trong phạm vi phi thương mại theo điều kiện của giấy phép.
-   Phù hợp với mục đích học tập, dự án cá nhân, nghiên cứu và hoạt động
    của tổ chức phi lợi nhuận thuộc phạm vi được giấy phép cho phép.
-   Không cấp quyền sử dụng thương mại. Việc bán ứng dụng, thu phí truy
    cập, cung cấp dịch vụ có thu tiền hoặc khai thác thương mại cần được
    chủ sở hữu quyền cho phép riêng.
-   Người nhận bản sao phải được cung cấp bản giấy phép và các thông báo
    bản quyền bắt buộc.

Toàn văn: <https://polyformproject.org/licenses/noncommercial/1.0.0>

**Quan trọng:** Đây là đề xuất cấp phép cho phần mà chủ dự án thực sự sở
hữu hoặc có quyền cấp phép. Chỉ ghi tên giấy phép trong README không tự
động làm cho giấy phép có hiệu lực đối với mã nguồn, thiết kế, nhãn hiệu
hoặc tài sản của bên khác. Trước khi công bố, chủ dự án cần xác nhận
quyền sở hữu và đặt toàn văn giấy phép vào tệp `LICENSE`.

### 2. Mã nguồn và ứng dụng Chophim Android TV gốc

Chophim iOS/iPadOS được mô tả là dự án tham chiếu ứng dụng Android TV.
Việc tham chiếu ý tưởng, luồng sử dụng hoặc khả năng tương thích backend
không đồng nghĩa với việc được phép sao chép hay phân phối mã nguồn,
giao diện, hình ảnh, thương hiệu hoặc tài sản của ứng dụng gốc.

-   Các thành phần lấy trực tiếp từ dự án Android TV phải tuân theo giấy
    phép hoặc sự cho phép của chủ sở hữu tương ứng.
-   Nếu giấy phép của dự án gốc chưa được xác minh, không mặc định rằng
    thành phần đó thuộc PolyForm Noncommercial.
-   Không sử dụng tên, logo, hình ảnh hoặc tài sản nhận diện của bên
    khác theo cách gây hiểu nhầm về quan hệ sở hữu hay chứng thực.

### 3. Thư viện và phần mềm bên thứ ba

Chophim sử dụng các công nghệ/thư viện bên ngoài, trong đó có thể bao
gồm:

  ------------------------------------------------------------------------
  Thành phần               Vai trò                 Ghi chú giấy phép
  ------------------------ ----------------------- -----------------------
  Expo                     Nền tảng và công cụ     Mã nguồn Expo được công
                           phát triển ứng dụng     bố theo MIT; kiểm tra
                                                   đúng phiên bản đang
                                                   dùng

  `expo-video`             Phát video              Kiểm tra giấy phép của
                                                   phiên bản package thực
                                                   tế

  `expo-sqlite` /          Lưu dữ liệu cục bộ      Kiểm tra giấy phép
  `expo-sqlite/kv-store`                           package và các thành
                                                   phần đi kèm

  React Native và các      Giao diện và chức năng  Mỗi package có thể có
  package npm khác         ứng dụng                giấy phép riêng
  ------------------------------------------------------------------------

Các giấy phép của thư viện bên thứ ba **không bị thay thế** bởi giấy
phép của Chophim. Giữ nguyên thông báo bản quyền, điều khoản và tệp
LICENSE của từng thư viện khi phân phối. Danh sách chính xác phải được
tạo từ các phiên bản dependency khóa trong dự án (`package-lock.json`,
`yarn.lock` hoặc `pnpm-lock.yaml`).

Tham khảo: - Expo: <https://github.com/expo/expo> - Expo SQLite:
<https://github.com/expo/expo/tree/main/packages/expo-sqlite> - Creative
Commons khuyến nghị không dùng giấy phép Creative Commons để cấp phép
cho phần mềm; nên dùng giấy phép được thiết kế riêng cho phần mềm:
<https://creativecommons.org/faq/#can-i-apply-a-creative-commons-license-to-software>

### 4. Nội dung phim, hình ảnh, phụ đề và nguồn phát

Chophim là ứng dụng/đồ án phần mềm; README này không tuyên bố quyền sở
hữu đối với phim, video, poster, ảnh, phụ đề, metadata, đường dẫn phát
hoặc nội dung do backend/nhà cung cấp bên ngoài cung cấp.

-   Quyền đối với nội dung thuộc về chủ sở hữu hoặc đơn vị cấp phép
    tương ứng.
-   Người vận hành và người sử dụng có trách nhiệm bảo đảm việc truy
    cập, lưu trữ, phát và chia sẻ nội dung phù hợp với pháp luật và
    quyền của chủ sở hữu.
-   Không được hiểu việc ứng dụng có khả năng truy cập một nguồn phát là
    bằng chứng nguồn đó đã được cấp phép.
-   Chủ dự án không cấp lại quyền đối với nội dung bên thứ ba mà mình
    không sở hữu.

### 5. Thương hiệu và nhãn hiệu

Tên "Chophim", tên ứng dụng Android TV gốc, logo và các nhãn hiệu liên
quan có thể thuộc quyền của các chủ thể khác. Việc nhắc đến trong README
chỉ nhằm mô tả khả năng tham chiếu/tương thích, không khẳng định quyền
sở hữu, liên kết, tài trợ hoặc chứng thực.

### 6. Miễn trừ và giới hạn trách nhiệm

Phần mềm được cung cấp theo hiện trạng (*as is*), không có bảo đảm rằng
ứng dụng luôn hoạt động, không có lỗi, tương thích với mọi thiết bị hoặc
có thể truy cập mọi nguồn phát. Trong phạm vi pháp luật cho phép, người
phát hành không chịu trách nhiệm đối với thiệt hại phát sinh từ việc sử
dụng hoặc không thể sử dụng phần mềm.

Điều khoản này không loại trừ các quyền hoặc trách nhiệm không thể loại
trừ theo pháp luật áp dụng.

## Báo lỗi và đóng góp

Bạn có thể gửi báo cáo lỗi, đề xuất cải tiến hoặc đóng góp mã nguồn. Khi
gửi đóng góp, vui lòng:

1.  Nêu rõ vấn đề hoặc mục tiêu thay đổi.
2.  Cung cấp các bước tái hiện lỗi, thiết bị và phiên bản ứng dụng nếu
    có.
3.  Chỉ gửi mã nguồn, hình ảnh và tài liệu mà bạn có quyền đóng góp.
4.  Không gửi nội dung phim, phụ đề hoặc tài sản bên thứ ba nếu không có
    quyền chia sẻ.

Mọi đóng góp vẫn phải tôn trọng giấy phép của phần mã nguồn liên quan và
các giấy phép bên thứ ba.

## Thông tin pháp lý

README này là tài liệu mô tả dự án, không phải tư vấn pháp lý. Trước khi
phát hành công khai, chủ dự án cần rà soát nguồn gốc mã nguồn Android
TV, quyền đối với thương hiệu/tài sản, danh sách dependency và các yêu
cầu pháp luật tại nơi phân phối.

------------------------------------------------------------------------

**TỰ BUILLD IPA**

Repository đã cấu hình workflow **Build unsigned iOS IPA** (`.github/workflows/build-ios-unsigned.yml`) chạy trên runner `macos-26` với `Xcode_26.6.app`, Node.js `22`, `expo prebuild --platform ios --clean` và đóng gói file chưa ký `Chophim-unsigned.ipa` (bundle ID mặc định: `com.chophim.tv`, phiên bản `1.0.0`). Workflow không yêu cầu cấu hình `EXPO_TOKEN` hay chứng chỉ ký số của Apple.

### 1. Fork repository về tài khoản GitHub cá nhân

1. Truy cập trang repository **Chophim** trên GitHub.
2. Nhấn nút **Fork** ở góc trên bên phải, chọn tài khoản GitHub của bạn và nhấn **Create fork**.
3. Sau khi fork xong, mở tab **Actions** trên repository vừa fork (nếu GitHub hiển thị thông báo kích hoạt workflows trên fork, nhấn **I understand my workflows, go ahead and enable them**).

### 2. Chạy workflow build file `.ipa`

1. Trong repository đã fork, vào tab **Actions**.
2. Ở cột bên trái, chọn workflow **Build unsigned iOS IPA**.
3. Nhấn nút **Run workflow** (chọn nhánh mặc định, thường là `main`), sau đó nhấn **Run workflow** lần nữa để xác nhận.
4. Theo dõi job **Build unsigned .ipa** chạy (chạy tự động `npm ci`, `npx expo prebuild --platform ios --clean`, `xcodebuild` cấu hình `Release` cho `iphoneos` với `CODE_SIGNING_ALLOWED=NO` và nén thư mục `Payload/` thành `Chophim-unsigned.ipa`).

### 3. Tải file `.ipa` sau khi build xong

1. Khi job chuyển sang trạng thái hoàn tất (dấu tích xanh), mở chi tiết lần chạy workflow đó.
2. Cuộn xuống mục **Artifacts** ở cuối trang và tải gói **`chophim-unsigned-ipa`** (lưu giữ trong **30 ngày**).
3. Giải nén tệp tải về để lấy `Chophim-unsigned.ipa`. Vì đây là bản **unsigned**, bạn cần ký lại (sign) bằng chứng chỉ/công cụ phù hợp trước khi cài đặt lên iPhone hoặc iPad.

### 4. Tùy chỉnh cấu hình trước khi build (tùy chọn)

- **Bundle ID, tên app, quyền mạng/camera/audio:** chỉnh sửa trong `app.json` (mục `expo.name`, `expo.ios.bundleIdentifier`, `expo.ios.infoPlist`, `expo.plugins`).
- **Phiên bản ứng dụng:** cập nhật `expo.version` trong `app.json` và `version` trong `package.json`.
- **Cấu hình EAS CLI (nếu dùng thêm `eas build`):** xem tại `eas.json` (`development`, `preview`, `production`).

