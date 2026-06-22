const { execSync } = require('child_process')
const { existsSync, mkdirSync, writeFileSync, createWriteStream } = require('fs')
const { join, resolve } = require('path')
const { pipeline } = require('stream/promises')
const https = require('https')
const extract = require('extract-zip')

const ROOT = resolve(__dirname, '..')
const ELECTRON_VERSION = require(join(ROOT, 'node_modules', 'electron', 'package.json')).version
const CACHE_DIR = join(ROOT, '.electron-bin')
const DIST_DIR = join(CACHE_DIR, `v${ELECTRON_VERSION}`)
const CACHE_FILE = join(CACHE_DIR, `electron-v${ELECTRON_VERSION}-win32-x64.zip`)
const ZIP_URL = `https://cdn.npmmirror.com/binaries/electron/v${ELECTRON_VERSION}/electron-v${ELECTRON_VERSION}-win32-x64.zip`

async function download(url, dest) {
  console.log(`⬇️  正在下载 Electron v${ELECTRON_VERSION}（约 140MB）...`)
  const response = await fetch(url)
  if (!response.ok) throw new Error(`下载失败 (${response.status}): ${url}`)
  const stream = createWriteStream(dest)
  await pipeline(response.body, stream)
  console.log('✅ 下载完成')
}

async function ensureElectron() {
  // 检查是否已安装
  if (existsSync(join(DIST_DIR, 'electron.exe'))) {
    // 验证版本
    const versionFile = join(DIST_DIR, 'version')
    if (existsSync(versionFile)) {
      const ver = require('fs').readFileSync(versionFile, 'utf-8').trim()
      if (ver === ELECTRON_VERSION) {
        console.log('✅ Electron v' + ELECTRON_VERSION + ' 已就绪')
        return
      }
    }
  }

  // 创建缓存目录
  mkdirSync(CACHE_DIR, { recursive: true })

  // 下载
  if (!existsSync(CACHE_FILE)) {
    await download(ZIP_URL, CACHE_FILE)
  } else {
    console.log('📦 使用已下载的压缩包')
  }

  // 解压
  console.log('📂 解压中...')
  mkdirSync(DIST_DIR, { recursive: true })
  await extract(CACHE_FILE, { dir: DIST_DIR })

  // 写版本文件
  writeFileSync(join(DIST_DIR, 'version'), ELECTRON_VERSION, 'utf-8')

  // 如果有 electron.d.ts 移动到上层
  const dts = join(DIST_DIR, 'electron.d.ts')
  if (existsSync(dts)) {
    require('fs').renameSync(dts, join(CACHE_DIR, 'electron.d.ts'))
  }

  console.log('✅ Electron v' + ELECTRON_VERSION + ' 安装完成')
}

ensureElectron().catch(err => {
  console.error('❌ Electron 安装失败:', err.message)
  process.exit(1)
})
