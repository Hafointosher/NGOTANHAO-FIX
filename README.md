# NGOTANHAO-FIX v2.4.0 — Ngô Tấn Hào (ngotanhao)

Fork rebrand + tối ưu từ **duymunn/DUYFIX v2.3.1**. Bộ công cụ kích hoạt Windows/Office Retail qua phone activation (IID → CID), sửa chữa Office, chuyển SKU Office bằng Microsoft ODT và gỡ sạch 360.

## Thành phần

| File | Vai trò |
|---|---|
| `NgoTanHaoFix.ps1` | Entrypoint + menu. Marker `# NGOTANHAO-PS1: 2.4.0` |
| `NgoTanHaoFix.PhoneActivation.ps1` | Windows/Office Active — IID → CID. Marker `# NGOTANHAO-PHONE: 2.4.0` |
| `NgoTanHaoFix.Repair.ps1` | Windows/Office Repair. Marker `# NGOTANHAO-REPAIR: 2.4.0` |
| `NgoTanHaoFix.OfficeConvert.ps1` | Đổi SKU Office C2R bằng ODT. Marker `# NGOTANHAO-OFFICE-CONVERT: 2.4.0` |
| `Remove360.ps1` | Gỡ Qihoo/360. Marker `# NGOTANHAO-REMOVE360` |
| `NgoTanHaoFix.cmd` | Launcher: chạy file cục bộ, fallback fileless qua GitHub raw |
| `deployment/cloudflare/worker.js` | Gateway bundle phục vụ `/w /phone /repair /convert /version` |
| `wrangler.toml` | Worker `ngotanhao-fix` |

## Tối ưu so với bản gốc

1. **Local-first module loading** — `NgoTanHaoFix.ps1` nạp module từ cùng thư mục (`$PSScriptRoot`, override bằng `NTH_MODULE_DIR`) trước khi fallback về GitHub raw. Không còn phụ thuộc pin commit; chạy offline được khi đã có đủ file.
2. **Fix Cloudflare 1010** — mọi HTTP call (API CID, HEAD test, tải module) dùng User-Agent dạng trình duyệt. UA mặc định bị chặn `HTTP 403 error code: 1010` trên endpoint; browser UA trả về HTTP 200 (đã đo trực tiếp).
3. **Gộp logic gọi API** — `Invoke-NthCidApi` thay cho hai bản sao POST IID lệch nhau trong `Get-ConfirmationId` và `Request-PhoneCID` của bản gốc.
4. **Cấu hình tập trung** — `$script:NthConfig` (ApiUrl, ApiKey, UserAgent, WindowsAppId, TimeoutSec) ở đầu PhoneActivation thay cho hằng rải rác.
5. **Key từ môi trường** — nhánh nhập key thủ công đọc `NTH_CID_API_KEY` trước khi hỏi `Read-Host`.
6. **Launcher `.cmd` chạy file cục bộ** — không ép fileless GitHub nữa.

## Cách dùng

Chạy `NgoTanHaoFix.cmd` (hoặc `powershell -File NgoTanHaoFix.ps1`) bằng **Run as administrator**.

Chế độ read-only:

```cmd
NgoTanHaoFix.cmd --self-test
NgoTanHaoFix.cmd --dry-run
NgoTanHaoFix.cmd --api-test
NgoTanHaoFix.cmd --cid-test
```

Fileless từ GitHub raw (khi không có file cục bộ):

```powershell
powershell -nop -c "iex (irm https://raw.githubusercontent.com/Hafointosher/NGOTANHAO-FIX/main/NgoTanHaoFix.ps1)"
```

Qua Cloudflare Worker (sau khi deploy):

```powershell
powershell -nop -c "iex (irm https://<worker>/w)"
```

## Lưu ý

- Endpoint CID `tritran.pitvncommunity.com/api/cid` là API dịch vụ thật đang hoạt động — được giữ nguyên để tool hoạt động. API key đang hardcode trong `NgoTanHaoFix.PhoneActivation.ps1` (`$script:NthConfig.ApiKey`); token này **đã verify còn sống** (HTTP 200, trả CID thật) tại thời điểm fork.
- Menu 3 (Office Convert) chỉ chạy được khi có ODT `setup.exe` ký số Microsoft; biến `NGOTANHAO_ODT` trỏ tới đường dẫn tùy chọn.
- Menu 6-7 (WPS, 360) đang tạm dừng ở menu chính; `Remove360.ps1` chạy độc lập được.

**Kiểm thử:** chưa chạy end-to-end trên máy Windows thật trong phiên fork này. `--self-test` parse OK cần chạy lại sau mỗi lần sửa.
