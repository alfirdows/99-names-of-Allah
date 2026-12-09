#!/usr/bin/env python3
"""Adds a clickable فهرس (index) + bookmarks to the end of the two booklets.

  matn-al-asma.pdf      -> lessons index (in book order) + names index (alphabetical)
  memorization-plan.pdf -> weeks index

Run from the repo folder:  python3 tools/make-index.py
Needs: pip install pymupdf ; node + playwright (Chromium) for drawing the pages.
Safe to run again: pages after the original page count are replaced, not added twice.
"""
import json, os, re, subprocess, sys, tempfile
import fitz  # PyMuPDF

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FONTS = 'file://' + os.path.join(ROOT, 'fonts')
MATN, PLAN = os.path.join(ROOT, 'matn-al-asma.pdf'), os.path.join(ROOT, 'memorization-plan.pdf')
MATN_PAGES, PLAN_PAGES = 73, 6          # original page counts (book content stays untouched)
LINK = 'https://index.local/'           # temporary link target, turned into in-PDF jumps below

AR = str.maketrans('0123456789', '٠١٢٣٤٥٦٧٨٩')
def ar(n): return str(n).translate(AR)
def esc(s): return s.replace('&', '&amp;').replace('<', '&lt;')

lessons = [x['names'] for x in json.load(open(os.path.join(ROOT, 'names-m.json')))['l']]
lessons = [n if len(n) > 1 else n[0].split() for n in lessons]
assert len(lessons) == 70 and sum(map(len, lessons)) == 100

def static_naskh():
    # Chromium turns variable fonts into heavy Type3 glyphs; make small static copies instead
    from fontTools.ttLib import TTFont
    from fontTools.varLib.instancer import instantiateVariableFont
    out = tempfile.mkdtemp()
    for w in (500, 700):
        f = instantiateVariableFont(TTFont(os.path.join(ROOT, 'fonts', 'NotoNaskhArabic-var.woff2')), {'wght': w})
        f.flavor = None
        f.save(os.path.join(out, f'naskh{w}.ttf'))
    return 'file://' + out
NASKH = static_naskh()

FONT_CSS = f"""
@font-face{{font-family:Naskh;font-weight:500;src:url({NASKH}/naskh500.ttf)}}
@font-face{{font-family:Naskh;font-weight:700;src:url({NASKH}/naskh700.ttf)}}
@font-face{{font-family:Amiri;font-weight:400;src:url({FONTS}/Amiri-Regular.woff)}}
@font-face{{font-family:Amiri;font-weight:700;src:url({FONTS}/Amiri-Bold.woff)}}
@font-face{{font-family:Plex;font-weight:400;src:url({FONTS}/IBMPlexSansArabic-Regular.woff)}}
@font-face{{font-family:Plex;font-weight:600;src:url({FONTS}/IBMPlexSansArabic-SemiBold.woff)}}
@font-face{{font-family:Plex;font-weight:700;src:url({FONTS}/IBMPlexSansArabic-Bold.woff)}}
*{{box-sizing:border-box;margin:0;padding:0}}
html,body{{direction:rtl;-webkit-print-color-adjust:exact;print-color-adjust:exact}}
a{{color:inherit;text-decoration:none}}
.pg{{position:relative;overflow:hidden;page-break-after:always}}
.pg:last-child{{page-break-after:auto}}
"""

def render(html, out):
    with tempfile.NamedTemporaryFile('w', suffix='.html', delete=False, encoding='utf-8') as f:
        f.write(html)
    js = ("const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();"
          "const p=await b.newPage();await p.goto('file://'+process.argv[1]);"
          "await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(300);"
          "await p.pdf({path:process.argv[2],preferCSSPageSize:true,printBackground:true});await b.close()})()")
    subprocess.run(['node', '-e', js, f.name, out], check=True)
    os.unlink(f.name)

def strip_ar(s):
    return re.sub('[ً-ْٰـ]', '', s)

def sort_key(name):
    s = strip_ar(name)
    if s == 'الله': return ''
    s = s[2:] if s.startswith('ال') else s
    return s.translate(str.maketrans('أإآؤئى', 'اااويي'))

# ------------------------------------------------------------------ متن الأسماء
def build_matn():
    W, H = 792, 612
    # Book order: الحديث, 70 lessons, المراجع -> 72 rows = 2 pages x 2 columns x 18
    rows = [('', 'الحديث', 2)] + [(ar(i + 1), ' '.join(n), i + 3) for i, n in enumerate(lessons)] + [('', 'المراجع', 73)]
    ent = sorted([(nm, i + 3) for i, ls in enumerate(lessons) for nm in ls], key=lambda e: sort_key(e[0]))
    first_idx = MATN_PAGES + 1
    css = FONT_CSS + f"""
@page{{size:{W}pt {H}pt;margin:0}}
.pg{{width:{W}pt;height:{H}pt;padding:78pt 70pt 0;font-family:Naskh;color:#222}}
h1{{font-family:Amiri;font-weight:700;font-size:27pt;text-align:center;line-height:1.2}}
.orn{{display:flex;align-items:center;justify-content:center;gap:10pt;margin:6pt auto 0;width:300pt}}
.orn i{{flex:1;height:.8pt;background:#222}}
.orn b{{width:6pt;height:6pt;background:#222;transform:rotate(45deg)}}
.sub{{text-align:center;font-size:11pt;color:#555;margin-top:5pt;font-weight:500}}
.cols{{display:flex;gap:44pt;margin-top:16pt}}
.col{{flex:1}}
.r{{display:flex;align-items:baseline;height:21.4pt;font-size:14.5pt;font-weight:700;line-height:1}}
.r .n{{width:24pt;color:#777;font-weight:500;font-size:12.5pt}}
.r .t{{white-space:nowrap}}
.r .d{{flex:1;border-bottom:1.1pt dotted #888;margin:0 6pt;transform:translateY(-3pt)}}
.r .p{{min-width:20pt;text-align:left;font-weight:700}}
.r.x .t{{font-family:Amiri;font-weight:700}}
.cols3 .r{{font-size:14pt;height:21.4pt}}
.cols3{{gap:30pt}}
.foot{{position:absolute;bottom:72pt;left:0;right:0;text-align:center;font-size:10pt;color:#666}}
"""
    def row(num, name, page, extra=''):
        return (f'<a class="r{extra}" href="{LINK}{page}"><span class="n">{num}</span>'
                f'<span class="t">{esc(name)}</span><span class="d"></span><span class="p">{ar(page)}</span></a>')
    html = [f'<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><style>{css}</style></head><body>']
    head = ('<h1>{}</h1><div class="orn"><i></i><b></b><i></i></div><div class="sub">{}</div>')
    for k in range(2):
        part = rows[k * 36:(k + 1) * 36]
        html.append('<div class="pg">' + head.format('الفهرس', 'فهرس الدروس على ترتيب الكتاب' + (' (تابع)' if k else '')))
        html.append('<div class="cols">')
        for c in range(2):
            html.append('<div class="col">' + ''.join(row(n, t, p, '' if n else ' x') for n, t, p in part[c * 18:(c + 1) * 18]) + '</div>')
        html.append('</div></div>')
    for k in range(2):
        part = ent[k * 54:(k + 1) * 54]
        html.append('<div class="pg">' + head.format('فهرس الأسماء', 'الأسماء الحسنى مرتبة على حروف المعجم' + (' (تابع)' if k else '')))
        html.append('<div class="cols cols3">')
        per = -(-len(part) // 3)  # balanced columns
        for c in range(3):
            html.append('<div class="col">' + ''.join(row('', t, p) for t, p in part[c * per:(c + 1) * per]) + '</div>')
        html.append('</div></div>')
    html.append('</body></html>')

    def frame(page, rects):
        # same double frame as the book pages (copied from page 3)
        for r in rects:
            page.draw_rect(r, color=None, fill=(0, 0, 0), width=0)

    outline = [[1, 'الغلاف', 1], [1, 'الحديث', 2]]
    outline += [[1, f'{ar(i + 1)}. {" ".join(n)}', i + 3] for i, n in enumerate(lessons)]
    outline += [[1, 'المراجع', 73], [1, 'الفهرس', first_idx], [1, 'فهرس الأسماء', first_idx + 2]]
    finish(MATN, MATN_PAGES, ''.join(html), outline, frame_from=2, framer=frame,
           title='متن الأسماء الحسنى')

# ------------------------------------------------------------------ خطة الحفظ
def build_plan():
    W, H = 595.32, 841.92
    # (title, lessons range or None, note, page, y of the week heading)
    weeks = [
        ('مقدمة البرنامج', None, 'الحديث وكلام العلامة ابن باز رحمه الله', 1, 0),
        ('الأسبوع الأول', (1, 10), '', 2, 61),
        ('الأسبوع الثاني', (11, 23), '', 2, 348),
        ('الأسبوع الثالث', (24, 37), '', 3, 154),
        ('الأسبوع الرابع', None, 'أسبوع مراجعة', 3, 651),
        ('الأسبوع الخامس', (38, 50), '', 4, 215),
        ('الأسبوع السادس', (51, 62), '', 5, 73),
        ('الأسبوع السابع', (63, 70), '', 5, 602),
        ('الأسبوع الثامن والتاسع', None, 'مراجعة جميع الأسماء', 6, 317),
    ]
    css = FONT_CSS + f"""
@page{{size:{W}pt {H}pt;margin:0}}
.pg{{width:{W}pt;height:{H}pt;padding:60pt 53pt 0;font-family:Plex;color:#000}}
.band{{background:#8EAADB;border:.6pt solid #000;text-align:center;font-weight:700;font-size:18pt;line-height:1.5}}
.sub{{text-align:center;font-size:10.5pt;color:#333;margin:8pt 0 10pt}}
table{{width:100%;border-collapse:collapse}}
th{{background:#B4C6E7;font-weight:700;font-size:13pt;border:.6pt solid #000;padding:3pt 6pt}}
td{{border:.6pt solid #000;padding:0;vertical-align:middle}}
td a{{display:block;padding:6pt 8pt}}
td.w a{{font-weight:700;font-size:12.5pt;white-space:nowrap}}
td.w small{{display:block;font-weight:400;font-size:9.5pt;color:#333}}
td.nm a{{font-family:Naskh;font-weight:700;font-size:12.5pt;line-height:1.8}}
td.nm a.note{{font-family:Plex;font-weight:400;font-size:11pt;color:#333}}
td.p{{width:46pt;text-align:center}}
td.p a{{font-weight:700;font-size:13pt}}
tr:nth-child(even) td{{background:#EEF3FA}}
.tip{{margin-top:10pt;text-align:center;font-size:10pt;color:#444}}
"""
    h = [f'<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><style>{css}</style></head><body><div class="pg">',
         '<div class="band">فهرس الخطة</div>',
         '<div class="sub">نصاب الحفظ في كل أسبوع، ورقم الصفحة التي يبدأ فيها</div>',
         '<table><tr><th style="width:120pt">الأسبوع</th><th>نصاب الحفظ</th><th>الصفحة</th></tr>']
    for title, rng, note, page, y in weeks:
        href = f'{LINK}{page}-{max(0, y - 14)}'
        if rng:
            names = [nm for ls in lessons[rng[0] - 1:rng[1]] for nm in ls]
            if rng[0] == 63:  # the plan's own week-7 list also has الستار after الستير
                names.insert(names.index('السِّتِّيرُ') + 1, 'السَّتَّارُ')
            names = ' – '.join(names)
            body = f'<a href="{href}">{esc(names)}</a>'
        else:
            body = f'<a class="note" href="{href}">{esc(note)}</a>'
        h.append(f'<tr><td class="w"><a href="{href}">{esc(title)}</a></td><td class="nm">{body}</td>'
                 f'<td class="p"><a href="{href}">{ar(page)}</a></td></tr>')
    h.append('</table><div class="tip">عناوين الفهرس روابط تنتقل إلى صفحاتها</div></div></body></html>')
    outline = [[1, t + (f' ({n})' if n and not r else ''), p] for t, r, n, p, _ in weeks]
    outline.append([1, 'فهرس الخطة', PLAN_PAGES + 1])
    finish(PLAN, PLAN_PAGES, ''.join(h), outline, title='خطة حفظ أسماء الله الحسنى')

# ------------------------------------------------------------------ shared
def finish(path, keep, html, outline, title, frame_from=None, framer=None):
    tmp = tempfile.mktemp(suffix='.pdf')
    render(html, tmp)
    src = fitz.open(tmp)
    doc = fitz.open(path)
    if doc.page_count > keep:
        doc.delete_pages(keep, doc.page_count - 1)
    ref = ([d['rect'] for d in doc[frame_from].get_drawings() if d.get('fill') == (0.0, 0.0, 0.0)]
           if frame_from is not None else None)
    for i, sp in enumerate(src):
        page = doc.new_page(width=sp.rect.width, height=sp.rect.height)
        if framer: framer(page, ref)
        page.show_pdf_page(page.rect, src, i)
        for ln in sp.get_links():
            uri = ln.get('uri', '')
            if not uri.startswith(LINK): continue
            n, _, y = uri[len(LINK):].partition('-')   # "page" or "page-y" (y = landing spot)
            n, y = int(n), float(y or 0)
            page.insert_link({'kind': fitz.LINK_GOTO, 'page': n - 1, 'from': ln['from'],
                              'to': fitz.Point(0, y), 'zoom': 0})
    doc.set_toc(outline)
    md = doc.metadata
    md['title'] = title
    doc.set_metadata(md)
    out = path + '.new'
    doc.save(out, garbage=3, deflate=True)
    doc.close(); src.close(); os.unlink(tmp)
    os.replace(out, path)
    print('updated', os.path.basename(path))

if __name__ == '__main__':
    build_matn()
    build_plan()
