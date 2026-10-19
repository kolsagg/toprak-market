"""Compose Turkish distributor logos without altering source wordmarks."""
from pathlib import Path
from collections import Counter
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent
FONT = Path('C:/Windows/Fonts/segoeuil.ttf')
TEXT = 'T\u00dcRK\u0130YE'
SCALE = 4
FONT_SIZE = 47
TRACKING = 48
STROKE = 0.5


def occupied_bands(alpha):
    rows = [y for y in range(alpha.height) if alpha.crop((0, y, alpha.width, y + 1)).getbbox()]
    bands = []
    for y in rows:
        if not bands or y > bands[-1][1] + 1:
            bands.append([y, y])
        else:
            bands[-1][1] = y
    return bands


def compose(filename, output):
    source = Image.open(ROOT / filename).convert('RGBA')
    bands = occupied_bands(source.getchannel('A'))
    assert len(bands) == 2, bands
    top, bottom = bands
    assert bottom[0] > top[1] + 10, bands
    color = Counter(source.get_flattened_data() if hasattr(source, "get_flattened_data") else source.getdata()).most_common()
    ink = next(rgba[:3] for rgba, count in color if rgba[3] == 255 and rgba[:3] not in [(227, 10, 23), (255, 0, 0), (255, 255, 0)])
    # Match the original cap height; accents extend into the existing clear gap.
    font = ImageFont.truetype(str(FONT), FONT_SIZE * SCALE)
    cap = font.getbbox('T', anchor='ls')
    target_height = bottom[1] - bottom[0] + 1
    factor = target_height * SCALE / (cap[3] - cap[1])
    glyphs = []
    for ch in TEXT:
        box = font.getbbox(ch, anchor='ls', stroke_width=int(STROKE * SCALE))
        glyph = Image.new('L', (box[2] - box[0], box[3] - box[1]))
        ImageDraw.Draw(glyph).text((-box[0], -box[1]), ch, font=font, anchor='ls', fill=255, stroke_width=int(STROKE*SCALE))
        glyph = glyph.resize((round(glyph.width * factor), round(glyph.height * factor)), Image.Resampling.LANCZOS)
        glyphs.append((glyph, round(box[1] * factor)))
    width = sum(g.width for g, _ in glyphs) + TRACKING * SCALE * (len(glyphs)-1)
    mask = Image.new('L', (source.width*SCALE, source.height*SCALE))
    x = (mask.width-width)//2
    baseline = (bottom[1]+1)*SCALE
    for glyph, offset in glyphs:
        mask.paste(glyph, (x, baseline+offset))
        x += glyph.width + TRACKING*SCALE
    mask = mask.resize(source.size, Image.Resampling.LANCZOS)
    result = source.copy()
    result.paste((0,0,0,0), (0,bottom[0],source.width,source.height))
    layer = Image.new('RGBA', source.size, ink)
    layer.putalpha(mask)
    result = Image.alpha_composite(result, layer)
    assert result.crop((0,0,source.width,top[1]+1)).tobytes() == source.crop((0,0,source.width,top[1]+1)).tobytes()
    result.save(ROOT/output)
    print(f'{output}: preserved rows 0-{top[1]}, replaced rows {bottom[0]}-{bottom[1]}, ink {ink}')
    return result


if __name__ == '__main__':
    black = compose('le_logo.png', 'lechuza-turkiye-logo.png')
    white = compose('le_logo_white.png', 'lechuza-turkiye-logo-white.png')
    margin = 40
    preview = Image.new('RGB', (black.width+2*margin, 2*(black.height+2*margin)), 'white')
    preview.paste('black', (0,black.height+2*margin,preview.width,preview.height))
    preview.paste(black, (margin,margin), black)
    preview.paste(white, (margin,black.height+3*margin), white)
    preview.save(ROOT/'preview.png')
    print(f'Font: {FONT}; size {FONT_SIZE}; tracking {TRACKING}px; stroke {STROKE}px; text {TEXT}')
