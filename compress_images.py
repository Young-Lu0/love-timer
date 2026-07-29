import os
from PIL import Image

# 图片目录
img_dir = r"D:\mimocode\love-timer\images"

# 获取所有 JPG/JPEG/PNG 文件
image_files = [f for f in os.listdir(img_dir) if f.upper().endswith(('.JPG', '.JPEG', '.PNG'))]

print(f"找到 {len(image_files)} 个图片文件")

compressed = 0
failed = 0
total_saved = 0

for filename in image_files:
    filepath = os.path.join(img_dir, filename)
    
    try:
        # 获取原始大小
        original_size = os.path.getsize(filepath)
        
        # 如果已经小于 500KB，跳过
        if original_size < 500 * 1024:
            print(f"跳过（已足够小）: {filename} ({original_size // 1024}KB)")
            continue
        
        # 打开图片
        img = Image.open(filepath)
        
        # 转换为 RGB（如果是 RGBA）
        if img.mode in ('RGBA', 'LA', 'P'):
            img = img.convert('RGB')
        
        # 计算新尺寸（保持宽高比，最大边 1920）
        max_size = 1920
        ratio = min(max_size / img.width, max_size / img.height)
        if ratio < 1:
            new_size = (int(img.width * ratio), int(img.height * ratio))
            img = img.resize(new_size, Image.Resampling.LANCZOS)
        
        # 保存为压缩的 JPG
        # 如果原文件是 PNG，先删除原文件再保存为 JPG
        if filename.upper().endswith('.PNG'):
            new_filename = os.path.splitext(filename)[0] + '.jpg'
            new_filepath = os.path.join(img_dir, new_filename)
            img.save(new_filepath, 'JPEG', quality=80, optimize=True)
            # 删除原 PNG 文件
            os.remove(filepath)
            print(f"转换并压缩: {filename} -> {new_filename}")
        else:
            # 直接覆盖原文件
            img.save(filepath, 'JPEG', quality=80, optimize=True)
            print(f"压缩: {filename}")
        
        # 计算节省的空间
        new_size = os.path.getsize(new_filepath if filename.upper().endswith('.PNG') else filepath)
        saved = original_size - new_size
        total_saved += saved
        compressed += 1
        
    except Exception as e:
        print(f"失败: {filename} - {str(e)}")
        failed += 1

print(f"\n完成！压缩: {compressed}, 失败: {failed}")
print(f"总共节省: {total_saved // (1024*1024)} MB")
