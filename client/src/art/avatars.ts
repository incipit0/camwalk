// Hand-plotted pixel masks. Merge adjacent pixels once so each frame paints short scanlines.
function mask(rows: string) {
  const spans: [string, number, number, number][] = []
  rows
    .trim()
    .split('\n')
    .forEach((row, y) => {
      for (let x = 0; x < row.length; ) {
        const key = row[x]
        let end = x + 1
        while (row[end] === key) end++
        if (key !== '.') spans.push([key, x, y, end - x])
        x = end
      }
    })
  return spans
}

const wool = mask(`
..........XXX
.........XvwwX
........XvwXvXXXXX
......XXwwwwwwwwwwXX
....XXwwwwwwwiiiiiwwXX
...XvwwwiiiiiwwwwwwwwwX
..XvwwwwwwwwwwwwwwwwwwwX
.XvwwwwwwwiwwwwwwwwwwwwX
.XvwwwwwwwwvvvvvvvvvvwwX
.XvvwwvvvvwwwwwwwwwwvvvX
..XvvvwwwiwiwiwiwiwiwwwX
..XvvwwwvwvwvwvwvwvwvvXX
..XwvwwvvooXoooXooXooXcX
..XvvvXccooXccXccX.XccXX
..XoXoccocX..XX.....XcX
..XoXoccXX............X
..XcXocoXX
..XcXocXoX
.XocXXocX
.XcooXooX
..XcooXoX
.XocooXocX
.XcXoooXXoX
..XoXoccXXX
..XcoXooX
...XooXX
....XX
`)

const dark = mask(`
........XXX
........XopX..XXXX
.....XXXpcooXXpppX
....XpppocccoccpprX
....XpcoccccccocccXXX
..XXpcccccccccccccccpX
.XppccccccoccccccccccX
..XccccccrrccorrccooccXX
..XccccorrccoccooorrcccX
.XpcocccooocccccccoocccX
.XpccocccccccoccccoocppXX
.XpccoccocccpopcccocppoX
..XpcocpoccpXpcopXocpppX
.XpccppXpppX.spX.ssXppcX
.XpcoppXpX...XX......XpX
..XpcppXpX............X
..XppcpXX
..XppppX
..XppppX
...XpppX
...XpppX
...XpXX
....X
`)

const cheeks = mask(`
.....XsssssssssssssssssX
.....XssssssssssssssssssX
.....XssffffffffffffffffX
.....XssffffffffffffffffX
.....XssffffffffffffffffX
....XfssffffffffffffffffX
...XffssffffffffffffffffX
...XbfsfssffffffffffffffX
...XsfsfsbbbffffffffbbbsX
....XXXsfbbbffmffmffbbsX
.......XsssffffmmffffsX
........XXssfffffffssX
..........XXXXXXXXXX
`)

const body = mask(`
.........XXXXXXXXXXXX
........XggggggggggagX
.......XkggaaaaagggaggX
......XkkaagggaaagggagX
.....XkgaggkggggqggggagX
.....XkgaggkggggqggggagX
....XkggggkXggggYggggggX
....XkggggkXggggqgggkgkX
....XqkkkkqXggggqgggXqqX
....XssssXkgggggYgggXssX
.....XssXkkaagggqgggkXX
......XXkkggggggqggggX
......XqkkkkkkkkqkkkkX
.......XXXXXXXXXXXXXX
`)

const scarf = mask(`
.......XXXX.........XX
......XllddXXXXXXXXXhhX
......XhhdldhhhhhhhhhX
.......XhdllhhhhhhdldX
......XldXXdddddddddX
......XhlX.XXXXXXXXX
......XhlX
.....XhhdX
.....XlldX
.....XhdX
......XX
`)

const boot = mask(`
..XqqqqX
..XuuuuX
..XCCCCXX
..XCjjuuuX
..XuuuuuuX
...XXXXXX
`)

const palettes = new Map<string, Record<string, string>>()
function palette(coat: string, beret: boolean): Record<string, string> {
  const key = coat + beret
  const cached = palettes.get(key)
  if (cached) return cached
  function mix(color: string, amount: number) {
    const blend = (i: number) => {
      const channel = (hex: string) => parseInt(hex.slice(i, i + 2), 16)
      return Math.round(channel(coat) * (1 - amount) + channel(color) * amount)
    }
    return `rgb(${blend(1)},${blend(3)},${blend(5)})`
  }
  const colors = {
    X: '#412635',
    f: '#ffdbb1',
    s: '#efa079',
    b: '#fc8e81',
    m: '#963c36',
    i: '#fffee0',
    w: '#ffecc3',
    v: '#d9a677',
    Y: '#ffea93',
    u: '#653539',
    C: '#935243',
    j: '#d18256',
    g: coat,
    a: mix('#fff5c1', 0.45),
    k: mix('#532643', 0.32),
    q: mix('#421e3e', 0.57),
    ...(beret
      ? { c: '#c56838', o: '#863b2c', l: '#ffe5a4', h: '#e58b35', d: '#a64332' }
      : { c: '#6b3930', o: '#874333', r: '#a6563c', p: '#49252a', l: '#ffd881', h: '#ed644d', d: '#a93537' }),
  }
  palettes.set(key, colors)
  return colors
}

/** The origin is between the soles. A non-zero step is elapsed walking time in seconds. */
export function visitor(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  coat: string,
  slot: number,
  face: 1 | -1,
  step: number,
  scale = 1
) {
  const beret = slot % 2 === 0
  const colors = palette(coat, beret)
  function paint(layer: ReturnType<typeof mask>, dx = 0, dy = 0) {
    for (const [key, left, top, width] of layer) {
      c.fillStyle = colors[key]
      c.fillRect(dx + left, dy + top, width, 1)
    }
  }
  c.save()
  c.translate(Math.round(x), Math.round(y))
  c.scale(face * scale, scale)
  c.fillStyle = '#341c3447'
  c.fillRect(-9, -3, 18, 1)
  c.fillRect(-12, -2, 24, 4)
  c.fillRect(-9, 2, 18, 1)
  c.translate(-13, -40)
  const stride = Math.sin(step * 14)
  const swing = Math.round(stride * 2)
  paint(boot, 12 + swing, 34 - Math.max(0, swing))
  paint(boot, 4 - swing, 34 + Math.min(0, swing))
  if (Math.abs(stride) > 0.7) c.translate(0, -1)
  paint(body, 0, 22)
  paint(cheeks, 0, 11)
  paint(beret ? wool : dark)
  const blink = (performance.now() + slot * 1750) % 4200 < 125
  for (const eye of [11, 19]) {
    c.fillStyle = '#3e2128'
    if (blink) {
      c.fillRect(eye, 17, 3, 1)
    } else {
      c.fillRect(eye, 15, 3, 4)
      c.fillStyle = '#94513b'
      c.fillRect(eye + 1, 18, 1, 1)
      c.fillStyle = '#fffde8'
      c.fillRect(eye + 1, 16, 1, 1)
    }
  }
  paint(scarf, 0, 22)
  c.restore()
}
