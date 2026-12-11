@echo off
pyinstaller --onefile --windowed converter.py
echo 打包完成，exe 在 dist 文件夹
pause
