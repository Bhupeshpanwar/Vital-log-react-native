// Minimal, dependency-free base64 encode/decode for UTF-8 strings.
// React Native (Hermes) does not provide window.btoa/atob like a browser,
// so this replaces those calls used by the web app's AuthContext.

const CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'

function utf8ToBytes(str: string): number[] {
  const bytes: number[] = []
  for (let i = 0; i < str.length; i++) {
    let code = str.codePointAt(i) as number
    if (code > 0xffff) i++ // surrogate pair consumed
    if (code < 0x80) {
      bytes.push(code)
    } else if (code < 0x800) {
      bytes.push(0xc0 | (code >> 6), 0x80 | (code & 0x3f))
    } else if (code < 0x10000) {
      bytes.push(0xe0 | (code >> 12), 0x80 | ((code >> 6) & 0x3f), 0x80 | (code & 0x3f))
    } else {
      bytes.push(
        0xf0 | (code >> 18),
        0x80 | ((code >> 12) & 0x3f),
        0x80 | ((code >> 6) & 0x3f),
        0x80 | (code & 0x3f)
      )
    }
  }
  return bytes
}

function bytesToUtf8(bytes: number[]): string {
  let out = ''
  let i = 0
  while (i < bytes.length) {
    const b0 = bytes[i]
    if (b0 < 0x80) {
      out += String.fromCharCode(b0)
      i += 1
    } else if ((b0 & 0xe0) === 0xc0) {
      out += String.fromCharCode(((b0 & 0x1f) << 6) | (bytes[i + 1] & 0x3f))
      i += 2
    } else if ((b0 & 0xf0) === 0xe0) {
      out += String.fromCharCode(
        ((b0 & 0x0f) << 12) | ((bytes[i + 1] & 0x3f) << 6) | (bytes[i + 2] & 0x3f)
      )
      i += 3
    } else {
      const cp =
        ((b0 & 0x07) << 18) |
        ((bytes[i + 1] & 0x3f) << 12) |
        ((bytes[i + 2] & 0x3f) << 6) |
        (bytes[i + 3] & 0x3f)
      out += String.fromCodePoint(cp)
      i += 4
    }
  }
  return out
}

export function b64Encode(input: string): string {
  const bytes = utf8ToBytes(input)
  let out = ''
  for (let i = 0; i < bytes.length; i += 3) {
    const b1 = bytes[i]
    const b2 = i + 1 < bytes.length ? bytes[i + 1] : undefined
    const b3 = i + 2 < bytes.length ? bytes[i + 2] : undefined

    out += CHARS[b1 >> 2]
    out += CHARS[((b1 & 0x03) << 4) | (b2 === undefined ? 0 : b2 >> 4)]
    out += b2 === undefined ? '=' : CHARS[((b2 & 0x0f) << 2) | (b3 === undefined ? 0 : b3 >> 6)]
    out += b3 === undefined ? '=' : CHARS[b3 & 0x3f]
  }
  return out
}

export function b64Decode(input: string): string {
  const clean = input.replace(/[^A-Za-z0-9+/]/g, '')
  const bytes: number[] = []
  for (let i = 0; i < clean.length; i += 4) {
    const e1 = CHARS.indexOf(clean[i])
    const e2 = CHARS.indexOf(clean[i + 1])
    const e3 = CHARS.indexOf(clean[i + 2])
    const e4 = CHARS.indexOf(clean[i + 3])

    bytes.push((e1 << 2) | (e2 >> 4))
    if (e3 !== -1) bytes.push(((e2 & 0x0f) << 4) | (e3 >> 2))
    if (e4 !== -1) bytes.push(((e3 & 0x03) << 6) | e4)
  }
  return bytesToUtf8(bytes)
}
