HOREA PICKLEBALL COACH — V1.0.0
=================================
Ứng dụng PWA độc lập, giao diện tham khảo H_OFFICE, sử dụng logo HH.
Không có máy chủ dữ liệu, Gmail, Google Drive, thư viện CDN hoặc chi phí vận hành cơ sở dữ liệu.
Dữ liệu được lưu nội bộ trong IndexedDB (tên HOREA_COACH), không dùng chung H_OFFICE.

1. CHẠY THỬ TRÊN WINDOWS
Giải nén toàn bộ nội dung ZIP vào D:\HOREA_COACH.
Mở CMD và nhập:
  cd /d D:\HOREA_COACH
  python -m http.server 8091 --bind 127.0.0.1
Mở http://localhost:8091/ bằng Chrome hoặc Edge. Không mở index.html bằng cách nhấp đúp.
Nhấn Ctrl+C trong CMD để dừng máy chủ thử nghiệm.

2. NGHIỆP VỤ
- Giờ dạy CLB: ngày chọn lịch, hình thức (1 kèm 1, 2, ... hoặc nhập mới), tên học viên (nhập một lần), số giờ, tiền công tùy chọn.
- Bảng tổng hợp: mỗi dòng riêng, sắp xếp theo ngày tăng dần; ngày trùng nhau giữ thứ tự nhập. Lọc khoảng ngày tùy ý; bỏ ngày để xem tất cả. Không tự áp đơn giá. Chạm vào ngày để sửa hoặc bổ sung tiền.
- Xóa đến ngày: bao gồm ngày đã chọn và tất cả các ngày trước; giữ lại các dòng sau ngày mốc. Chỉ ảnh hưởng CLB. Có xem trước, xác nhận và nút xuất PDF trước khi xóa.
- Khách riêng: mua gói theo GIỜ (ví dụ 10 giờ, 4.000.000 đ); mỗi lần lưu buổi dạy trừ số giờ thực tế. Có cảnh báo đỏ khi còn <= 2 giờ; không cho trừ vượt gói. Sửa/xóa buổi dạy cập nhật số giờ còn lại. Có thể dạy trả lẻ không gắn gói, nhập tiền và đánh dấu thanh toán nếu cần.
- Danh mục: thêm, sửa, xóa tên học viên và hình thức. Xóa danh mục không xóa giờ dạy đã lưu. Sửa tên cập nhật gói và buổi dạy riêng liên quan, còn dòng CLB cũ giữ nguyên nội dung đối chiếu.
- Xuất PDF: chọn nút Xuất PDF rồi In / Lưu PDF. Trên Chrome/Edge chọn máy in Save as PDF; trên iPhone chọn In, mở bản xem trước rồi Chia sẻ > Lưu vào Tệp. PDF chỉ lưu để đọc/đối chiếu, không dùng để phục hồi dữ liệu.
- Cài đặt: tùy chọn xuất JSON sao lưu toàn bộ dữ liệu hoặc phục hồi từ JSON của chính app. Phục hồi thay thế dữ liệu hiện tại.

3. CÀI PWA TRÊN IPHONE
Đưa các tệp web tĩnh lên địa chỉ HTTPS độc lập (chẳng hạn GitHub Pages). Không cần API/server dữ liệu. Mở bằng Safari, chọn Chia sẻ > Thêm vào MH chính. Mở app lần đầu khi có mạng để service worker tải đủ tệp, sau đó có thể dùng offline. Trình duyệt có thể xóa dữ liệu khi xóa app/dữ liệu web hoặc thiếu dung lượng; nên lưu PDF đối chiếu hoặc sao lưu JSON nếu cần. Dữ liệu không tự đồng bộ các thiết bị hay các địa chỉ web. Không có tài khoản/login.

4. CẤU TRÚC OOP
js/StorageManager.js: IndexedDB, giao dịch đọc/ghi dữ liệu.
js/CoachManager.js: CatalogManager, ClubManager, PackageManager, PrivateManager, BackupManager, kiểm tra nghiệp vụ.
js/PdfManager.js: tạo bảng in PDF từ kết quả báo cáo.
js/app.js: CoachApp điều phối giao diện, biểu mẫu và thao tác người dùng.
manifest.json/service-worker.js: PWA offline, scope/cache riêng.

5. KIỂM THỬ
12 bài kiểm thử nghiệp vụ chạy bằng Node.js (không cần npm install):
  npm test
Bộ kiểm thử giao diện thực trên Safari/iPhone cần chạy sau khi đưa app lên HTTPS.
Tệp ZIP không chứa dữ liệu thử nghiệm, không chứa mã nguồn H_OFFICE ngoài CSS tham khảo và hai icon HH.
