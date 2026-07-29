import os
from PIL import Image
import pillow_heif

# 图片目录
img_dir = r"D:\mimocode\love-timer\images"

# 获取所有 HEIC/HEIF 文件
heic_files = [f for f in os.listdir(img_dir) if f.upper().endswith(('.HEIC', '.HEIF'))]

print(f"找到 {len(heic_files)} 个 HEIC/HEIF 文件")

converted = 0
failed = 0

for filename in heic_files:
    filepath = os.path.join(img_dir, filename)
    # 生成 JPG 文件名（保持原名，改扩展名为 .jpg）
    jpg_filename = os.path.splitext(filename)[0] + ".jpg"
    jpg_filepath = os.path.join(img_dir, jpg_filename)
    
    # 如果 JPG 已存在，跳过
    if os.path.exists(jpg_filepath):
        print(f"跳过（已存在）: {jpg_filename}")
        converted += 1
        continue
    
    try:
        # 读取 HEIC 文件
        heif_file = pillow_heif.read_heif(filepath)
        # 转换为 PIL Image
        image = Image.frombytes(heif_file.mode, heif_file.size, heif_file.data)
        # 保存为 JPG
        image.save(jpg_filepath, "JPEG", quality=95)
        print(f"转换成功: {filename} -> {jpg_filename}")
        converted += 1
    except Exception as e:
        print(f"转换失败: {filename} - {str(e)}")
        failed += 1

print(f"\n完成！成功: {converted}, 失败: {failed}")
