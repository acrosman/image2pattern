const fs = require('fs');
const os = require('os');
const path = require('path');
const Jimp = require('jimp');
const { prepImage } = require('../src/prepImage');

describe('monochrome pattern borders', () => {
  let root;

  beforeEach(() => { root = fs.mkdtempSync(path.join(os.tmpdir(), 'pattern-')); });
  afterEach(() => { fs.rmSync(root, { recursive: true, force: true }); });

  async function convert(points) {
    const input = path.join(root, 'input.png');
    const image = new Jimp(5, 5, 0xffffffff);
    points.forEach(([x, y]) => image.setPixelColor(0x000000ff, x, y));
    await image.writeAsync(input);
    const output = await new Promise((resolve) => prepImage(input, {
      outputLocation: root, colorMode: 'monochrome', imgMaxHeight: 5, imgMaxWidth: 5,
    }, resolve));
    return Jimp.read(output);
  }

  it('trims only the outer light margins, preserving interior gaps and the palette', async () => {
    const pattern = await convert([[1, 1], [3, 2]]);
    expect([pattern.getWidth(), pattern.getHeight()]).toEqual([3, 2]);
    expect(pattern.getPixelColor(0, 0)).toBe(0xFFFF33FF);
    expect(pattern.getPixelColor(1, 0)).toBe(0x444444ff);
    expect(pattern.getPixelColor(2, 1)).toBe(0xFFFF33FF);
  });

  it('keeps an all-light pattern valid', async () => {
    const pattern = await convert([]);
    expect([pattern.getWidth(), pattern.getHeight()]).toEqual([5, 5]);
  });
});
