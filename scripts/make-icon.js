// 生成一个 32x32 的便签风格 PNG 图标（黄色圆角方块 + 横线）
const fs = require('fs')
const zlib = require('zlib')
const path = require('path')

const W = 32
const H = 32

function crc32(buf) {
  let c
  const table = []
  for (let n = 0; n < 256; n++) {
    c = n
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
    table[n] = c
  }
  let crc = 0xffffffff
  for (let i = 0; i < buf.length; i++) crc = table[(crc ^ buf[i]) & 0xff] ^ (crc >>> 8)
  return (crc ^ 0xffffffff) >>> 0
}

function chunk(type, data) {
  const len = Buffer.alloc(4)
  len.writeUInt32BE(data.length, 0)
  const typeBuf = Buffer.from(type, 'ascii')
  const crcBuf = Buffer.alloc(4)
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0)
  return Buffer.concat([len, typeBuf, data, crcBuf])
}

// 像素数据：每行前加 filter 字节 0
const raw = Buffer.alloc((W * 4 + 1) * H)
for (let y = 0; y < H; y++) {
  raw[y * (W * 4 + 1)] = 0
  for (let x = 0; x < W; x++) {
    const o = y * (W * 4 + 1) + 1 + x * 4
    // 圆角判断
    const cx = x - W / 2 + 0.5
    const cy = y - H / 2 + 0.5
    const corner = 8
    const inX = Math.abs(cx) <= W / 2 - corner || (Math.abs(cx) - (W / 2 - corner)) ** 2 + (Math.abs(cy) - (H / 2 - corner)) ** 2 <= corner * corner
    const inside = Math.abs(cx) <= W / 2 - 1 && Math.abs(cy) <= H / 2 - 1 && inX
    if (!inside) {
      raw[o] = 0; raw[o + 1] = 0; raw[o + 2] = 0; raw[o + 3] = 0
    } else {
      // 黄色便签底
      raw[o] = 0xFF; raw[o + 1] = 0xC1; raw[o + 2] = 0x07; raw[o + 3] = 0xFF
      // 顶部一条深色边
      if (y < 6) {
        raw[o] = 0xF5; raw[o + 1] = 0xA6; raw[o + 2] = 0x23
      }
      // 三条横线（笔记纹理）
      const onLine = (y === 14 || y === 19 || y === 24) && x >= 6 && x <= 25
      if (onLine) {
        raw[o] = 0xC9; raw[o + 1] = 0x8A; raw[o + 2] = 0x00
      }
    }
  }
}

const ihdr = Buffer.alloc(13)
ihdr.writeUInt32BE(W, 0)
ihdr.writeUInt32BE(H, 4)
ihdr[8] = 8 // bit depth
ihdr[9] = 6 // color type RGBA
ihdr[10] = 0
ihdr[11] = 0
ihdr[12] = 0

const sig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])
const idat = zlib.deflateSync(raw)
const png = Buffer.concat([sig, chunk('IHDR', ihdr), chunk('IDAT', idat), chunk('IEND', Buffer.alloc(0))])

const out = path.join(__dirname, '..', 'electron', 'tray-icon.png')
fs.writeFileSync(out, png)
console.log('wrote', out, png.length, 'bytes')
