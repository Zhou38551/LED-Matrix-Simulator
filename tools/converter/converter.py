import tkinter as tk
from tkinter import filedialog, messagebox
import subprocess
import os

class ConverterApp:
    def __init__(self, root):
        self.root = root
        self.root.title("Media Converter")
        self.root.geometry("420x240")
        self.file_path = ""

        tk.Label(root, text="MP4 / WebM / MP3 互转工具", font=("sans-serif", 13)).pack(pady=10)
        tk.Button(root, text="选择文件", command=self.select_file).pack(pady=5)

        self.target = tk.StringVar()
        self.target.set("mp4")
        f = tk.Frame(root)
        tk.Radiobutton(f, text="MP4", variable=self.target, value="mp4").pack(side="left", padx=6)
        tk.Radiobutton(f, text="WebM", variable=self.target, value="webm").pack(side="left", padx=6)
        tk.Radiobutton(f, text="MP3", variable=self.target, value="mp3").pack(side="left", padx=6)
        f.pack(pady=8)

        tk.Button(root, text="开始转换", command=self.convert).pack(pady=5)

    def select_file(self):
        self.file_path = filedialog.askopenfilename(filetypes=[
            ("Media", "*.mp4 *.webm *.mp3")
        ])
        if self.file_path:
            messagebox.showinfo("选中", self.file_path)

    def convert(self):
        if not self.file_path:
            messagebox.showerror("错误", "先选择文件")
            return
        out_ext = self.target.get()
        base = os.path.splitext(self.file_path)[0]
        out_path = f"{base}.{out_ext}"

        cmd = ["ffmpeg", "-y", "-i", self.file_path]
        if out_ext == "mp4":
            cmd += ["-c:v", "libx264", "-c:a", "aac"]
        elif out_ext == "webm":
            cmd += ["-c:v", "libvpx-vp9", "-c:a", "libopus"]
        elif out_ext == "mp3":
            cmd += ["-vn", "-c:a", "libmp3lame"]
        cmd.append(out_path)

        try:
            subprocess.run(cmd, check=True, capture_output=True)
            messagebox.showinfo("完成", f"输出：{out_path}")
        except Exception as e:
            messagebox.showerror("失败", str(e))

if __name__ == "__main__":
    win = tk.Tk()
    ConverterApp(win)
    win.mainloop()
