@echo off
setlocal EnableExtensions DisableDelayedExpansion
title NGOTANHAO FIX v2.4.0 - Ngo Tan Hao
rem NGOTANHAO-FIX | ngotanhao

set "MODE=%~1"
if not defined MODE set "MODE=--menu"
if /I "%MODE%"=="--menu" goto MODE_OK
if /I "%MODE%"=="--dry-run" goto MODE_OK
if /I "%MODE%"=="--api-test" goto MODE_OK
if /I "%MODE%"=="--cid-test" goto MODE_OK
if /I "%MODE%"=="--self-test" goto MODE_OK
echo [ERROR] Usage: NgoTanHaoFix.cmd --menu ^| --dry-run ^| --api-test ^| --cid-test ^| --self-test
exit /b 2

:MODE_OK
rem Ưu tiên chạy file cục bộ cùng thư mục (offline, không phụ thuộc pin commit).
rem Chỉ khi không có file mới tải từ repo fork và nạp vào bộ nhớ (fileless).
set "NTH_MODE=%MODE%"
set "NTH_DIR=%~dp0"
if exist "%NTH_DIR%NgoTanHaoFix.ps1" (
  powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%NTH_DIR%NgoTanHaoFix.ps1" -Mode %MODE%
) else (
  powershell.exe -NoProfile -Command "$ErrorActionPreference='Stop'; try { $u='https://raw.githubusercontent.com/Hafointosher/NGOTANHAO-FIX/main/NgoTanHaoFix.ps1'; $s=(Invoke-WebRequest -UseBasicParsing -Uri $u -TimeoutSec 30).Content; if (-not $s.StartsWith('# NGOTANHAO-PS1:')) { throw 'Wrong NGOTANHAO PowerShell version' }; & ([scriptblock]::Create($s)) -Mode $env:NTH_MODE } catch { Write-Host ('[ERROR] '+$_.Exception.Message); exit 13 }"
)
exit /b %ERRORLEVEL%
