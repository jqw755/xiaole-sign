// 清理 images 目录中未被任何便签引用的图片文件。
// 这里是纯粹的文件逻辑（不依赖 electron / 数据目录常量），便于单独测试。
const { existsSync, readdirSync, statSync, unlinkSync } = require('fs')
const { join, basename, extname } = require('path')

// 只清理这些扩展名，避免误删用户自己放进该目录的其他文件
const IMAGE_EXTS = new Set(['.jpg', '.jpeg', '.png', '.gif', '.webp', '.bmp'])

/**
 * @param {string} dir images 目录
 * @param {string[]} keep 仍被便签引用的文件名集合
 * @param {boolean} dryRun true 时只统计不删除
 * @returns {{ count: number, bytes: number, failed: number, skipped: number }}
 *   count: 已删除（dryRun 时为待删除）数量；bytes: 对应字节数；failed: 删除失败数量；skipped: 保留数量
 */
function cleanupOrphanImages(dir, keep, dryRun) {
  if (!existsSync(dir)) return { count: 0, bytes: 0, failed: 0, skipped: 0 }

  // 只按文件名比对；basename 兜底，防止传入带路径的名字影响判断
  const keepSet = new Set((Array.isArray(keep) ? keep : []).map((n) => basename(String(n))))

  let count = 0
  let bytes = 0
  let failed = 0
  let skipped = 0

  for (const entry of readdirSync(dir)) {
    const file = join(dir, entry)

    if (keepSet.has(entry)) {
      skipped++
      continue
    }
    if (!IMAGE_EXTS.has(extname(entry).toLowerCase())) continue

    let stat
    try {
      stat = statSync(file)
    } catch (_) {
      continue
    }
    // 只看普通文件，子目录一律不动
    if (!stat.isFile()) continue

    if (!dryRun) {
      try {
        unlinkSync(file)
      } catch (_) {
        failed++
        continue
      }
    }
    count++
    bytes += stat.size
  }

  return { count, bytes, failed, skipped }
}

module.exports = { cleanupOrphanImages, IMAGE_EXTS }
