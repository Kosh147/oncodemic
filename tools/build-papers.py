#!/usr/bin/env python3
"""Builds js/data-papers.js: landmark papers. Title, journal, date and authors come from Crossref (api.crossref.org/works/<doi>); findings are written here.
usage: python3 tools/build-papers.py <crossref.json>   a list of [id, doi, {t: title, j: journal, d: [year, month, day], a: [first authors], n: number of authors}]"""
import json, re, sys, os
# id: place | lat | lon | centre in the game | linked technologies and cancers | finding
P = '''doll|London, England|51.5|-0.1||smoke LUN|Patients with lung cancer were far more often heavy smokers than other patients.
dna|Cambridge, England|52.2|0.1||dna|DNA is a double helix. Its two strands suggest how genes are copied.
li|Bethesda, USA|39|-77.1|nci|mtx|Methotrexate made a solid tumour, choriocarcinoma, shrink and disappear in some women.
burk|Kampala, Uganda|0.3|32.6||NHL|Describes a jaw tumour of African children, later named Burkitt lymphoma.
ebv|London, England|51.5|-0.1||hpv NHL|Virus particles are seen in cells of Burkitt lymphoma: the Epstein-Barr virus.
cis|East Lansing, USA|42.7|-84.5||cis|Platinum compounds stop bacteria from dividing. This leads to cisplatin.
mopp|Bethesda, USA|39|-77.1|nci|mopp HL|Four drugs together brought complete remission to most patients with advanced Hodgkin lymphoma.
folk|Boston, USA|42.4|-71.1||angio bev|Tumours need new blood vessels to grow. Blocking them could be a treatment.
knud|Houston, USA|29.8|-95.4|mda|twohit|Two mutations are enough to explain retinoblastoma. One of them can be inherited.
apop|Aberdeen, Scotland|57.1|-2.1||apop|Cells can die in an orderly, programmed way. The authors call it apoptosis.
rowl|Chicago, USA|41.9|-87.6||ph CML|The Philadelphia chromosome is an exchange of pieces between chromosomes 9 and 22.
ct|Hayes, England|51.5|-0.4||ct|X-rays from many angles let a computer draw a slice of the body.
mab|Cambridge, England|52.2|0.1||mab|Fused cells make endless amounts of one chosen antibody.
bona|Milan, Italy|45.5|9.2|int|cmf BRE|Chemotherapy after surgery made relapse of breast cancer less frequent.
src|San Francisco, USA|37.8|-122.4||oncog|The cancer gene of a chicken virus comes from a gene in normal cells.
p53|London, England|51.5|-0.1||twohit p53re|A tumour virus protein holds on to an unknown cell protein. It is now known as p53.
vero|Milan, Italy|45.5|9.2|int|lump BRE|For small breast cancers, keeping the breast and adding radiotherapy worked as well as radical surgery.
hbv|Taipei, Taiwan|25|121.5||hbv LIV|Carriers of hepatitis B had a vastly higher risk of liver cancer.
hpyl|Perth, Australia|-32|115.9||hpylori STO|Curved bacteria live in stomachs with gastritis and ulcers: Helicobacter pylori.
taba|Falun, Sweden|60.6|15.6||mammo BRE|In a large Swedish trial, inviting women to mammography lowered deaths from breast cancer.
fish|Pittsburgh, USA|40.4|-80||lump BRE|After five years, removing only the tumour gave survival as good as removing the breast.
her2|Los Angeles, USA|34.1|-118.2||her2 trast BRE|Extra copies of the HER2 gene go with earlier relapse and shorter survival.
fear|Baltimore, USA|39.3|-76.6||clonal CRC|Bowel cancer grows step by step as mutations add up.
mand|Minneapolis, USA|45|-93.3||colono CRC|Testing stool for hidden blood every year cut deaths from bowel cancer by a third.
brca|Salt Lake City, USA|40.8|-111.9||brca BRE OVA|Finds BRCA1, a gene that carries a high inherited risk of breast and ovarian cancer.
alli|Berkeley, USA|37.9|-122.3||ctla|Blocking the CTLA-4 brake let mice reject their tumours.
hall|San Francisco, USA|37.8|-122.4||hall|Six shared abilities explain how very different cancers behave.
tras|Los Angeles, USA|34.1|-118.2||trast BRE|Trastuzumab added to chemotherapy lengthened life in HER2-positive breast cancer.
imat|Portland, USA|45.5|-122.7||imat CML|A tablet aimed at BCR-ABL brought blood counts back to normal in nearly all patients treated at effective doses.
braf|Hinxton, England|52.1|0.2|icr|braf MEL|BRAF is mutated in about two thirds of melanomas.
egfr|Boston, USA|42.4|-71.1|dfci|egfr LUN|EGFR mutations show which lung tumours respond to gefitinib.
hpv|Multinational trial|59.9|10.8||hpvvax CER|The HPV vaccine prevented nearly all high-grade cervical lesions caused by the types it covers.
ipi|Boston, USA|42.4|-71.1|dfci|ctla MEL|Ipilimumab is the first drug shown to lengthen life in metastatic melanoma.
nlst|33 centres, USA|39|-77.1|nci|ldct LUN|Low-dose CT scans cut deaths from lung cancer by 20% in heavy smokers.
pd1|Baltimore, USA|39.3|-76.6||pd1 LUN MEL|An antibody against PD-1 made lung, skin and kidney tumours shrink.
cris|Berkeley, USA|37.9|-122.3||crispr|A bacterial enzyme can be programmed to cut DNA at any chosen place.
sign|Hinxton, England|52.1|0.2||ngs evomap|Each cause of cancer, such as smoke or sunlight, leaves its own pattern of mutations.
cart|Philadelphia, USA|40|-75.2||car ALL|Engineered T cells brought complete remission to 27 of 30 patients with relapsed leukaemia.
conc|London, England|51.5|-0.1||regis|Survival of 37.5 million patients in 71 countries shows wide gaps between rich and poor.
pcaw|International|49.4|8.7||tcga panvuln|Whole genomes of 2,658 cancers show on average four to five driver mutations in each.
alph|London, England|51.5|-0.1||deepl|A neural network predicts protein shapes close to laboratory accuracy.
hpve|London, England|51.5|-0.1||hpvvax CER|Girls offered the vaccine at 12 to 13 had 87% fewer cervical cancers.
masa|Malmö, Sweden|55.6|13||aiscr mammo BRE|AI support found as many breast cancers with 44% less screen reading.
mrna|Multinational trial|40.7|-74||neoag mrna MEL|An early trial suggests that a personal mRNA vaccine with pembrolizumab keeps melanoma from returning.'''
AUTH = {'mopp': 'DeVita, Serpick, Carbone', 'folk': 'Folkman', 'hpv': 'FUTURE II Study Group', 'nlst': 'National Lung Screening Trial Research Team', 'sign': 'Alexandrov et al.', 'pcaw': 'ICGC/TCGA Pan-Cancer Analysis of Whole Genomes Consortium'}
def fix(s):
    s = re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', '', s)).strip().replace('-2/ neu', '-2/neu').replace(' ,', ',')
    if s.isupper(): s = s.capitalize().replace("burkitt's", "Burkitt's").replace('hepatitis b', 'hepatitis B')
    return s
names = lambda a, n: ', '.join(x.title() if x.isupper() else x for x in a) + (' et al.' if n > len(a) else '')
rec = {i: (doi, m) for i, doi, m in json.load(open(sys.argv[1]))}; out = []
for l in P.split('\n'):
    i, pl, la, lo, k, ln, s = l.split('|'); doi, m = rec[i]; d = m['d']
    out.append([i, d[0], d[1] if len(d) > 1 else 6, fix(m['t']), AUTH.get(i) or names(m['a'], m['n']), m['j'].replace('Experimental Biology and Medicine', 'Proc. Soc. Experimental Biology and Medicine'), doi, pl, float(la), float(lo), k, ln, s])
out.sort(key=lambda p: (p[1], p[2])); here = os.path.dirname(os.path.abspath(__file__))
open(f'{here}/../js/data-papers.js', 'w').write('// Generated by tools/build-papers.py. Titles, authors, journals and dates: Crossref. Findings: summaries written for this game.\n// [id, year, month, title, authors, journal, doi, place, lat, lon, centre, linked technologies and cancers, finding]\n(globalThis.G = globalThis.G || {}).papers = [\n' + ',\n'.join('  ' + json.dumps(p, ensure_ascii=False) for p in out) + "\n].map(([id, y, m, n, a, j, doi, pl, lat, lon, k, link, s]) => ({ id, y, t: (y - 1950) * 12 + m - 1, n, a, j, doi, pl, lat, lon, k, link: link.split(' '), s }));\n")
print(len(out), 'papers', out[0][:7], [p[4] for p in out][:50])
