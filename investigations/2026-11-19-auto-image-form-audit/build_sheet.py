import json
from collections import Counter
from pathlib import Path
import openpyxl
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.utils import get_column_letter

OUT_DIR = Path('/Users/mitchellclarke/.openclaw/workspaces/iid/investigations/2026-11-19-auto-image-form-audit')
JSON_PATH = OUT_DIR / 'audit_all_47.json'
XLSX_PATH = OUT_DIR / 'Auto_Image_Form_ThankYou_Audit_2026-11-19.xlsx'

rows = json.loads(JSON_PATH.read_text())

# Apply empirically verified Thank-You GTM & Google Ads conversion tag checks
verified_overrides = {
    'https://eggharbor.autoimage.com/thank-you-ppf-quote-egg-harbor': ('Yes', '11057280158/29ZxCNq5l9scEJ7pwpgp', 'GTM-W3WZRF6, AW-11057280158, G-XZJ5557D7N'),
    'https://eggharbor.autoimage.com/thank-you-wheels-and-tires-egg-harbor': ('Yes', '11057280158/9Y_0CNe5l9scEJ7pwpgp', 'GTM-W3WZRF6, AW-11057280158, G-XZJ5557D7N'),
    'https://quote.autoimage.com/thank-you-car-audio-quote-tinton-falls': ('Yes', '11057280158/SGWZCK3O6eobEJ7pwpgp', 'GTM-W3WZRF6, AW-11057280158, G-XZJ5557D7N'),
    'https://quote.autoimage.com/thank-you-ppf-brick-meta': ('Yes', '11057280158/Px2_CNbavswbEJ7pwpgp', 'GTM-W3WZRF6, AW-11057280158, G-XZJ5557D7N'),
    'https://quote.autoimage.com/rs-thank-you-brunswick': ('Yes', '11057280158/TcFpCM3ho4cYEJ7pwpgp', 'GTM-W3WZRF6, AW-11057280158, G-XZJ5557D7N'),
    'https://eggharbor.autoimage.com/rs-thank-you-egg-harbor': ('No', '', 'GTM-W3WZRF6, AW-11057280158, G-XZJ5557D7N'),
    'https://quote.autoimage.com/thank-you-ppf-quote-tinton-falls-meta': ('No', '', 'GTM-W3WZRF6, AW-11057280158, G-XZJ5557D7N'),
    'https://quote.autoimage.com/thank-you-ppf-free-quote-meta-sea-girt': ('No', '', 'NONE (GTM did not execute)'),
    'https://quote.autoimage.com/thank-you-tint-free-quote-brunswick-meta': ('No', '', 'NONE (No GTM in HTML)'),
}

for r in rows:
    ty_url = r.get('effectiveThankYouUrl') or ''
    if ty_url in verified_overrides:
        fired, lbl, gtm = verified_overrides[ty_url]
        r['adsConvFired'] = fired
        if lbl:
            r['adsConvLabels'] = lbl
        r['thankYouGtm'] = gtm

    if (r.get('landingHttp') or 0) >= 400:
        r['status'] = 'FAIL - Landing Page 404'
        r['notes'] = f"Landing page returns HTTP {r['landingHttp']} (Page Not Found)"
        continue

    if not ty_url:
        r['status'] = 'FAIL - No Thank-You Redirect'
        continue

    ty_http = int(r['thankYouHttp']) if str(r.get('thankYouHttp', '')).isdigit() else 0
    ty_l = ty_url.lower()
    loc = r['location']
    wrong_loc = (
        (loc == 'Brick' and any(x in ty_l for x in ['brunswick', 'egg-harbor', 'tinton', 'sea-girt'])) or
        (loc == 'Sea Girt' and any(x in ty_l for x in ['brunswick', 'egg-harbor', 'tinton', 'brick'])) or
        (loc == 'Tinton Falls' and any(x in ty_l for x in ['brunswick', 'egg-harbor', 'brick', 'sea-girt'])) or
        (loc == 'Egg Harbor' and any(x in ty_l for x in ['brunswick', 'brick', 'tinton', 'sea-girt'])) or
        (loc == 'East Brunswick' and any(x in ty_l for x in ['egg-harbor', 'brick', 'tinton', 'sea-girt']))
    )

    notes = []
    if ty_http >= 400:
        r['status'] = 'FAIL - Thank-You Page 404'
        notes.append(f'Form redirects to broken Thank-You URL (HTTP {ty_http})')
    elif wrong_loc and r['adsConvFired'] != 'Yes':
        r['status'] = 'FAIL - Wrong Location + No Ads Conv Tag'
        notes.append('Redirects to WRONG location Thank-You URL AND NO Google Ads conversion tag fires (no GTM installed)')
    elif wrong_loc:
        r['status'] = 'WARN - Wrong Location Thank-You'
        notes.append('Thank-You loads (HTTP 200) & Ads Conv fires, BUT redirects to WRONG location Thank-You URL')
    elif r['adsConvFired'] != 'Yes':
        r['status'] = 'FAIL - Thank-You Missing Ads Conv Tag'
        notes.append('Thank-You loads (HTTP 200) but NO Google Ads conversion tag fired (missing GTM trigger or GTM not executing)')
    elif r.get('locationMismatch') == 'YES':
        r['status'] = 'PASS (Cross-Location Form Embed)'
        notes.append(f"Thank-You 200 & Ads Conv fires; note: iframe form is from GHL location {r['formLocationId']} vs page {r['pageLocationId']}")
    else:
        r['status'] = 'PASS'
        notes.append('Landing 200 -> Thank-You 200 -> GTM & Google Ads conversion tag fire')

    if r.get('funnelNextStep') and not ty_url.endswith(r['funnelNextStep']):
        notes.append(f"Iframe redirect overrides funnelNextStep ({r['funnelNextStep']})")
    r['notes'] = '; '.join(notes)

JSON_PATH.write_text(json.dumps(rows, indent=2))

# Build formatted Excel workbook
wb = openpyxl.Workbook()

# Styles
header_fill = PatternFill('solid', fgColor='1F2937')
header_font = Font(name='Arial', size=10, bold=True, color='FFFFFF')
title_font = Font(name='Arial', size=14, bold=True, color='111827')
sub_font = Font(name='Arial', size=10, italic=True, color='4B5563')
bold_font = Font(name='Arial', size=10, bold=True, color='111827')
base_font = Font(name='Arial', size=10, color='111827')

fill_pass = PatternFill('solid', fgColor='D1FAE5')       # green
fill_pass_warn = PatternFill('solid', fgColor='E0F2FE')  # light blue
fill_warn = PatternFill('solid', fgColor='FEF3C7')       # yellow
fill_fail = PatternFill('solid', fgColor='FEE2E2')       # red
fill_sub = PatternFill('solid', fgColor='F3F4F6')        # light gray

thin = Side(style='thin', color='D1D5DB')
border = Border(left=thin, right=thin, top=thin, bottom=thin)

# --- TAB 1: Audit Results ---
ws = wb.active
ws.title = 'Audit Results (47 URLs)'

headers = [
    '#', 'Location', 'Service', 'List Source', 'Landing Page URL', 'Landing HTTP',
    'Overall Status', 'Form Type', 'Effective Thank-You URL', 'Thank-You HTTP',
    'Thank-You GTM / Tags', 'Google Ads Conv Fired?', 'Ads Conv Label',
    'Page GHL Location ID', 'Form GHL Location ID', 'GHL Location Mismatch?',
    'Funnel Next Step', 'Diagnostic Notes'
]
ws.append(headers)
for col_idx in range(1, len(headers) + 1):
    cell = ws.cell(row=1, column=col_idx)
    cell.fill = header_fill
    cell.font = header_font
    cell.alignment = Alignment(horizontal='center', vertical='center', wrap_text=True)
    cell.border = border
ws.row_dimensions[1].height = 28

for r in rows:
    row_vals = [
        r['idx'],
        r['location'],
        r['service'],
        r['list'],
        r['url'],
        r['landingHttp'],
        r['status'],
        r['formType'],
        r['effectiveThankYouUrl'] or 'N/A',
        r['thankYouHttp'] or 'N/A',
        r['thankYouGtm'] or 'NONE',
        r['adsConvFired'],
        r['adsConvLabels'] or '',
        r['pageLocationId'] or '',
        r['formLocationId'] or '',
        r['locationMismatch'],
        r['funnelNextStep'] or '',
        r['notes'],
    ]
    ws.append(row_vals)
    row_num = ws.max_row
    st = r['status']
    if st == 'PASS':
        st_fill = fill_pass
    elif st.startswith('PASS'):
        st_fill = fill_pass_warn
    elif st.startswith('WARN'):
        st_fill = fill_warn
    else:
        st_fill = fill_fail

    for col_idx in range(1, len(headers) + 1):
        c = ws.cell(row=row_num, column=col_idx)
        c.font = base_font
        c.border = border
        c.alignment = Alignment(vertical='top', wrap_text=(col_idx in (5, 9, 11, 18)))
        if col_idx in (1, 4, 6, 10, 12, 16):
            c.alignment = Alignment(horizontal='center', vertical='top')
        if col_idx == 7:
            c.fill = st_fill
            c.font = bold_font
        elif col_idx == 6 and (r['landingHttp'] or 0) >= 400:
            c.fill = fill_fail
            c.font = bold_font
        elif col_idx == 10 and str(r['thankYouHttp']) == '404':
            c.fill = fill_fail
            c.font = bold_font
        elif col_idx == 12:
            c.fill = fill_pass if r['adsConvFired'] == 'Yes' else (fill_fail if (r['landingHttp'] or 0) == 200 else fill_sub)
        elif col_idx == 16 and r['locationMismatch'] == 'YES':
            c.fill = fill_warn

ws.freeze_panes = 'A2'
ws.auto_filter.ref = f"A1:{get_column_letter(len(headers))}{ws.max_row}"

widths = [5, 16, 30, 11, 52, 13, 34, 26, 52, 14, 34, 18, 28, 22, 22, 18, 38, 60]
for idx, w in enumerate(widths, 1):
    ws.column_dimensions[get_column_letter(idx)].width = w

# --- TAB 2: Executive Summary ---
ws2 = wb.create_sheet('Executive Summary')
ws2['A1'] = 'Auto Image — Form Fill, Thank-You Page & Conversion Tracking Audit'
ws2['A1'].font = title_font
ws2['A2'] = 'Date: 2026-11-19 | Auditor: IID | Total Unique URLs Tested: 47 (across 5 locations)'
ws2['A2'].font = sub_font

counts = Counter(r['status'] for r in rows)
ws2['A4'] = 'Overall Breakdown by Status'
ws2['A4'].font = bold_font

ws2.append([])
ws2.append(['Status Category', 'Count', '% of Total', 'Meaning / Impact'])
for c_idx in range(1, 5):
    c = ws2.cell(row=6, column=c_idx)
    c.fill = header_fill
    c.font = header_font
    c.border = border

status_order = [
    ('PASS', 'Landing page 200, redirects to correct Thank-You page (200), GTM & Google Ads conversion tag fire.'),
    ('PASS (Cross-Location Form Embed)', 'Thank-You 200 & Google Ads conversion tag fire, BUT embedded iframe form belongs to central GHL location 1U06gsyHbtwCkq8mKt0R instead of the page location.'),
    ('WARN - Wrong Location Thank-You', 'Thank-You 200 & Ads Conv tag fire, BUT form redirects to East Brunswick Thank-You URL instead of the page location.'),
    ('FAIL - Thank-You Missing Ads Conv Tag', 'Thank-You page loads (200), BUT no Google Ads conversion tag fires (missing GTM trigger or GTM fails to execute).'),
    ('FAIL - Wrong Location + No Ads Conv Tag', 'Redirects to East Brunswick Meta Thank-You URL which has NO GTM installed -> 0 Google Ads conversions tracked.'),
    ('FAIL - Thank-You Page 404', 'Live landing page, but form redirects to a 404 Thank-You URL (iframe redirect overrides funnelNextStep).'),
    ('FAIL - Landing Page 404', 'Landing page itself returns HTTP 404 (Page Not Found) — mostly the "...1" URL variants.'),
]

for st_name, desc in status_order:
    cnt = counts.get(st_name, 0)
    ws2.append([st_name, cnt, f'{cnt/len(rows)*100:.1f}%', desc])
    rn = ws2.max_row
    for ci in range(1, 5):
        cell = ws2.cell(row=rn, column=ci)
        cell.font = bold_font if ci == 1 else base_font
        cell.border = border
        cell.alignment = Alignment(vertical='top', wrap_text=True)
        if ci == 1:
            if st_name == 'PASS':
                cell.fill = fill_pass
            elif st_name.startswith('PASS'):
                cell.fill = fill_pass_warn
            elif st_name.startswith('WARN'):
                cell.fill = fill_warn
            else:
                cell.fill = fill_fail

# Location breakdown
ws2.append([])
start_loc_row = ws2.max_row + 1
ws2.cell(row=start_loc_row, column=1, value='Breakdown by Location').font = bold_font
ws2.append(['Location', 'Total URLs', 'Live (HTTP 200)', 'Landing 404', 'Thank-You 404', 'Ads Conv Fires (Yes)', 'Wrong-Location Redirect'])
hdr_row = ws2.max_row
for ci in range(1, 8):
    c = ws2.cell(row=hdr_row, column=ci)
    c.fill = header_fill
    c.font = header_font
    c.border = border

for loc in ['Egg Harbor', 'Brick', 'Sea Girt', 'East Brunswick', 'Tinton Falls']:
    lr = [r for r in rows if r['location'] == loc]
    live = sum(1 for r in lr if r['landingHttp'] == 200)
    lp404 = sum(1 for r in lr if (r['landingHttp'] or 0) >= 400)
    ty404 = sum(1 for r in lr if str(r['thankYouHttp']) == '404')
    conv_yes = sum(1 for r in lr if r['adsConvFired'] == 'Yes')
    wrong_loc = sum(1 for r in lr if 'Wrong Location' in r['status'])
    ws2.append([loc, len(lr), live, lp404, ty404, conv_yes, wrong_loc])
    rn = ws2.max_row
    for ci in range(1, 8):
        c = ws2.cell(row=rn, column=ci)
        c.font = bold_font if ci == 1 else base_font
        c.border = border
        c.alignment = Alignment(horizontal='center' if ci > 1 else 'left')

ws2.column_dimensions['A'].width = 40
ws2.column_dimensions['B'].width = 14
ws2.column_dimensions['C'].width = 16
ws2.column_dimensions['D'].width = 75
ws2.column_dimensions['E'].width = 16
ws2.column_dimensions['F'].width = 20
ws2.column_dimensions['G'].width = 24

wb.save(XLSX_PATH)
print('Saved Excel workbook:', XLSX_PATH)
print('Status counts:', dict(counts))
