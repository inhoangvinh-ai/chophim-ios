# Third-Party Licenses (Giấy phép bên thứ ba)

Thư mục này lưu giữ danh sách các thư viện mã nguồn mở (dependencies) được sử dụng trong **Chophim (iOS/iPadOS)** cùng các thông báo bản quyền và giấy phép gốc tương ứng.

> **Lưu ý:** Danh sách dưới đây được tổng hợp dựa trên các thành phần cốt lõi trong `package.json` và `README.md` (Expo ~58.1.1, `expo-video` ~58.0.14, `expo-sqlite` ~58.0.18, React 19.3.0, React Native 0.88.1). Khi hoàn thiện bản phát hành, hãy xuất đầy đủ danh sách từ `package-lock.json` bằng lệnh `npx license-checker --production --summary`.

## Danh sách Dependency chính

| Package | Phiên bản khai báo | Vai trò | Giấy phép | Tệp giấy phép gốc |
| :--- | :--- | :--- | :--- | :--- |
| `expo` | `~58.1.1` | Nền tảng và công cụ phát triển ứng dụng | MIT | [`MIT-LICENSE-EXPO.txt`](./MIT-LICENSE-EXPO.txt) |
| `expo-video` | `~58.0.14` | Trình phát video HLS | MIT | [`MIT-LICENSE-EXPO.txt`](./MIT-LICENSE-EXPO.txt) |
| `expo-sqlite` | `~58.0.18` | Lưu trữ cục bộ (`expo-sqlite/kv-store`) | MIT | [`MIT-LICENSE-EXPO.txt`](./MIT-LICENSE-EXPO.txt) |
| `expo-router` | `~58.0.34` | Điều hướng ứng dụng | MIT | [`MIT-LICENSE-EXPO.txt`](./MIT-LICENSE-EXPO.txt) |
| `react` | `19.3.0` | Thư viện giao diện lõi | MIT | [`MIT-LICENSE-META.txt`](./MIT-LICENSE-META.txt) |
| `react-native` | `0.88.1` | Framework phát triển ứng dụng di động | MIT | [`MIT-LICENSE-META.txt`](./MIT-LICENSE-META.txt) |

## Cách tự động trích xuất đầy đủ giấy phép từ `node_modules`

```bash
npx license-checker --production --summary
```
