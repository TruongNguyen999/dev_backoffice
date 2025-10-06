@echo off
REM Lấy đường dẫn đến node.exe hiện tại
FOR /F "delims=" %%i IN ('where node') DO (
  echo Dang gan .js de chay bang: %%i
  assoc .js=jsfile >nul
  ftype jsfile="%%i" "%%1" %%* >nul
  echo Da gan thanh cong .js → %%i
)
