// 本地代理：优先返回本地 build/wcs-local 下的文件，其余转发到 npmmirror
// 用途：让 electron-builder 下载"去掉 darwin 目录"的 winCodeSign 包，规避符号链接解压失败
const http = require('http')
const https = require('https')
const fs = require('fs')
const path = require('path')

const LOCAL_ROOT = __dirname
const MIRROR = process.env.WCS_MIRROR || 'https://npmmirror.com/mirrors/electron-builder-binaries'
const PORT = parseInt(process.env.WCS_PORT || '18923', 10)

http
  .createServer((req, res) => {
    const url = req.url.split('?')[0]
    const localPath = path.join(LOCAL_ROOT, decodeURIComponent(url))
    if (fs.existsSync(localPath) && fs.statSync(localPath).isFile()) {
      console.log('[LOCAL]', url)
      res.writeHead(200, { 'Content-Type': 'application/octet-stream' })
      fs.createReadStream(localPath).pipe(res)
      return
    }
    const target = MIRROR + url
    console.log('[PROXY]', target)
    const client = url.startsWith('/') ? https : http
    const upstream = client.request(
      target,
      { method: req.method, headers: { ...req.headers, host: new URL(target).host } },
      (upRes) => {
        res.writeHead(upRes.statusCode || 502, upRes.headers)
        upRes.pipe(res)
      }
    )
    upstream.on('error', (e) => {
      console.error('[PROXY ERROR]', e.message)
      res.writeHead(502)
      res.end('proxy error')
    })
    upstream.end()
  })
  .listen(PORT, () => console.log('wcs proxy listening on', PORT))
