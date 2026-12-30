// Regions, cities, real cancer centres and patient groups.
// Incidence and access are rounded estimates in the spirit of GLOBOCAN / UN data, tuned for play.
{
const G = globalThis.G = globalThis.G || {};

// Cancer cases come from js/data-patients.js, country by country
// inv: relative research investment 1950 / 1985 / 2025 / 2060
G.regions = {
  na: { n: 'North America', acc: [.9, .95], inv: [10, 14, 16, 16] },
  la: { n: 'Latin America', acc: [.3, .6], inv: [1.4, 2, 3, 5] },
  we: { n: 'Western Europe', acc: [.85, .95], inv: [6, 10, 12, 13] },
  ee: { n: 'Eastern Europe and Central Asia', acc: [.6, .72], inv: [4, 5, 3.5, 5] },
  me: { n: 'Middle East and North Africa', acc: [.25, .6], inv: [.6, 1.6, 4, 7] },
  af: { n: 'Sub-Saharan Africa', acc: [.05, .2], inv: [.3, .4, .9, 3] },
  sa: { n: 'South Asia', acc: [.12, .38], inv: [.8, 1.2, 4, 9] },
  ea: { n: 'East Asia', acc: [.2, .8], inv: [1.6, 6, 14, 17] },
  se: { n: 'Southeast Asia', acc: [.12, .45], inv: [.5, 1, 3.5, 6] },
  oc: { n: 'Oceania', acc: [.85, .95], inv: [1.6, 2.4, 3.2, 3.6] },
};

// How technologies find missed cancers: [share of overlooked tumours that good hospitals now find, share of unreached patients who now reach a diagnosis].
// Weights are game estimates, tuned so that the result fits studies for 2020 (diagnosed: 94% in rich, 71% and 49% in middle-income, 45% in poor countries).
G.dxTech = { pap: [.1, .1], endo: [.2, .05], marker: [.1, .05], mammo: [.15, .02], colono: [.15, .02], ct: [.35, .02], mri: [.2, 0], psa: [.1, .02], pcr: [.05, .02], pet: [.1, 0], ldct: [.08, 0], ngspan: [.05, 0], liqbx: [.15, .02], aipath: [.1, .04],
  regis: [0, .08], hpv: [0, .06], web: [0, .05], hbv: [0, .05], aiscr: [.15, .15], callai: [0, .12], home: [0, .06], drone: [0, .12], fednet: [.05, .1], mced: [.4, .2], insens: [.4, .12], qsense: [.05, 0], organoid: [0, .02] };

// [id, name, region, lat, lon, talent, wealth] talent and wealth run 1–5 (typical over the period)
G.cities = [
  ['bos', 'Boston', 'na', 42.4, -71.1, 5, 5], ['nyc', 'New York', 'na', 40.7, -74, 5, 5], ['phl', 'Philadelphia', 'na', 40, -75.2, 4, 4],
  ['bal', 'Baltimore', 'na', 39.3, -76.6, 5, 4], ['chi', 'Chicago', 'na', 41.9, -87.6, 4, 4], ['hou', 'Houston', 'na', 29.8, -95.4, 4, 5],
  ['sfo', 'San Francisco', 'na', 37.8, -122.4, 5, 5], ['lax', 'Los Angeles', 'na', 34.1, -118.2, 4, 5], ['tor', 'Toronto', 'na', 43.7, -79.4, 4, 4], ['van', 'Vancouver', 'na', 49.3, -123.1, 3, 3],
  ['mex', 'Mexico City', 'la', 19.4, -99.1, 2, 2], ['hav', 'Havana', 'la', 23.1, -82.4, 3, 1], ['bog', 'Bogotá', 'la', 4.7, -74.1, 2, 2],
  ['sao', 'São Paulo', 'la', -23.6, -46.6, 3, 3], ['bue', 'Buenos Aires', 'la', -34.6, -58.4, 3, 2], ['scl', 'Santiago', 'la', -33.4, -70.7, 2, 2],
  ['lon', 'London', 'we', 51.5, -.1, 5, 4], ['cam', 'Cambridge', 'we', 52.2, .1, 5, 4], ['par', 'Paris', 'we', 48.9, 2.3, 5, 4], ['zur', 'Zurich', 'we', 47.4, 8.5, 4, 5],
  ['ber', 'Berlin', 'we', 52.5, 13.4, 4, 4], ['mad', 'Madrid', 'we', 40.4, -3.7, 3, 3], ['rom', 'Rome', 'we', 41.9, 12.5, 3, 3], ['cph', 'Copenhagen', 'we', 55.7, 12.6, 4, 4], ['vie', 'Vienna', 'we', 48.2, 16.4, 4, 4],
  ['mow', 'Moscow', 'ee', 55.8, 37.6, 4, 3], ['spb', 'St Petersburg', 'ee', 59.9, 30.3, 4, 3], ['war', 'Warsaw', 'ee', 52.2, 21, 3, 2], ['kyi', 'Kyiv', 'ee', 50.5, 30.5, 3, 2], ['alm', 'Almaty', 'ee', 43.2, 76.9, 2, 2], ['nov', 'Novosibirsk', 'ee', 55, 82.9, 3, 2],
  ['ist', 'Istanbul', 'me', 41, 29, 2, 2], ['cai', 'Cairo', 'me', 30, 31.2, 2, 1], ['tlv', 'Tel Aviv', 'me', 32.1, 34.8, 4, 3], ['teh', 'Tehran', 'me', 35.7, 51.4, 2, 2], ['riy', 'Riyadh', 'me', 24.7, 46.7, 2, 4],
  ['lag', 'Lagos', 'af', 6.5, 3.4, 1, 1], ['nai', 'Nairobi', 'af', -1.3, 36.8, 2, 1], ['cpt', 'Cape Town', 'af', -33.9, 18.4, 3, 2], ['kam', 'Kampala', 'af', .3, 32.6, 2, 1], ['dak', 'Dakar', 'af', 14.7, -17.4, 1, 1],
  ['bom', 'Mumbai', 'sa', 19.1, 72.9, 3, 2], ['del', 'Delhi', 'sa', 28.6, 77.2, 3, 2], ['blr', 'Bengaluru', 'sa', 13, 77.6, 3, 2], ['dha', 'Dhaka', 'sa', 23.8, 90.4, 1, 1], ['khi', 'Karachi', 'sa', 24.9, 67, 2, 1],
  ['tyo', 'Tokyo', 'ea', 35.7, 139.7, 5, 4], ['osa', 'Osaka', 'ea', 34.7, 135.5, 4, 4], ['sel', 'Seoul', 'ea', 37.6, 127, 4, 3], ['bjs', 'Beijing', 'ea', 39.9, 116.4, 4, 3], ['sha', 'Shanghai', 'ea', 31.2, 121.5, 4, 3], ['can', 'Guangzhou', 'ea', 23.1, 113.3, 3, 3], ['tpe', 'Taipei', 'ea', 25, 121.5, 3, 3],
  ['sin', 'Singapore', 'se', 1.35, 103.8, 4, 4], ['bkk', 'Bangkok', 'se', 13.8, 100.5, 2, 2], ['jkt', 'Jakarta', 'se', -6.2, 106.8, 1, 2], ['mnl', 'Manila', 'se', 14.6, 121, 2, 1], ['sgn', 'Ho Chi Minh City', 'se', 10.8, 106.7, 2, 1],
  ['syd', 'Sydney', 'oc', -33.9, 151.2, 4, 4], ['mel', 'Melbourne', 'oc', -37.8, 145, 4, 4], ['akl', 'Auckland', 'oc', -36.8, 174.8, 3, 3],
].map(a => ({ id: a[0], n: a[1], r: a[2], lat: a[3], lon: a[4], talent: a[5], wealth: a[6] }));

// Real institutions, run by the game AI. from: year it starts to act. cats: what it is strongest in.
G.centres = {
  msk: { n: 'Memorial Sloan Kettering', s: 'MSK', city: 'New York', r: 'na', lat: 40.7, lon: -74, from: 1950, cats: ['chemo', 'immuno'], power: 5, d: 'Hospital founded in 1884, joined by the Sloan Kettering Institute in 1945.' },
  mda: { n: 'MD Anderson Cancer Center', s: 'MD Anderson', city: 'Houston', r: 'na', lat: 29.8, lon: -95.4, from: 1950, cats: ['chemo', 'immuno', 'local'], power: 5, d: 'Created by the Texas legislature in 1941.' },
  nci: { n: 'National Cancer Institute', s: 'NCI', city: 'Bethesda', r: 'na', lat: 39, lon: -77.1, from: 1950, cats: ['chemo', 'comp', 'bio'], power: 5, d: 'US federal institute founded in 1937. Its Clinical Center opened in 1953.' },
  dfci: { n: 'Dana-Farber Cancer Institute', s: 'Dana-Farber', city: 'Boston', r: 'na', lat: 42.4, lon: -71.1, from: 1950, cats: ['chemo', 'target', 'bio'], power: 4, d: 'Began in 1947 as the Children’s Cancer Research Foundation.' },
  pmh: { n: 'Princess Margaret Cancer Centre', s: 'Princess Margaret', city: 'Toronto', r: 'na', lat: 43.7, lon: -79.4, from: 1958, cats: ['local', 'bio'], power: 3, d: 'Toronto’s radiotherapy and stem-cell pioneer.' },
  jude: { n: 'St. Jude Children’s Research Hospital', s: 'St. Jude', city: 'Memphis', r: 'na', lat: 35.1, lon: -90, from: 1962, cats: ['chemo', 'bio'], power: 3, d: 'Opened in 1962 for children with catastrophic disease.' },
  hutch: { n: 'Fred Hutchinson Cancer Center', s: 'Fred Hutch', city: 'Seattle', r: 'na', lat: 47.6, lon: -122.3, from: 1975, cats: ['immuno', 'prev'], power: 4, d: 'Opened in 1975. Home of bone marrow transplantation.' },
  inca: { n: 'Instituto Nacional de Câncer', s: 'INCA', city: 'Rio de Janeiro', r: 'la', lat: -22.9, lon: -43.2, from: 1950, cats: ['prev', 'local'], power: 2, d: 'Brazil’s national cancer institute, founded in 1937.' },
  icr: { n: 'Royal Marsden and Institute of Cancer Research', s: 'Marsden / ICR', city: 'London', r: 'we', lat: 51.5, lon: -.2, from: 1950, cats: ['chemo', 'target', 'local'], power: 4, d: 'The first hospital dedicated to cancer, opened in 1851, with its research institute.' },
  igr: { n: 'Institut Gustave Roussy', s: 'Gustave Roussy', city: 'Villejuif', r: 'we', lat: 48.8, lon: 2.35, from: 1950, cats: ['immuno', 'local'], power: 4, d: 'Founded near Paris in 1926. The largest cancer centre in Europe.' },
  nki: { n: 'Netherlands Cancer Institute', s: 'NKI', city: 'Amsterdam', r: 'we', lat: 52.4, lon: 4.9, from: 1950, cats: ['bio', 'diag'], power: 3, d: 'Hospital and laboratory under one roof since 1913.' },
  int: { n: 'Istituto Nazionale dei Tumori', s: 'INT Milan', city: 'Milan', r: 'we', lat: 45.5, lon: 9.2, from: 1950, cats: ['chemo', 'local'], power: 3, d: 'Milan’s cancer institute, opened in 1928.' },
  ki: { n: 'Karolinska Institutet', s: 'Karolinska', city: 'Stockholm', r: 'we', lat: 59.3, lon: 18.1, from: 1950, cats: ['local', 'bio'], power: 3, d: 'Stockholm’s medical university, with Radiumhemmet and the Gamma Knife.' },
  dkfz: { n: 'German Cancer Research Center', s: 'DKFZ', city: 'Heidelberg', r: 'we', lat: 49.4, lon: 8.7, from: 1964, cats: ['bio', 'prev', 'comp'], power: 4, d: 'Founded in Heidelberg in 1964.' },
  blok: { n: 'Blokhin Cancer Research Center', s: 'Blokhin', city: 'Moscow', r: 'ee', lat: 55.7, lon: 37.6, from: 1952, cats: ['chemo'], power: 3, d: 'The main oncology centre of the USSR and later Russia, founded in 1951.' },
  tata: { n: 'Tata Memorial Centre', s: 'Tata Memorial', city: 'Mumbai', r: 'sa', lat: 19, lon: 72.8, from: 1950, cats: ['prev', 'local'], power: 3, d: 'Opened in Mumbai in 1941. Known for affordable trials at large scale.' },
  cams: { n: 'Cancer Hospital, Chinese Academy of Medical Sciences', s: 'CAMS', city: 'Beijing', r: 'ea', lat: 39.9, lon: 116.4, from: 1958, cats: ['chemo', 'immuno', 'comp'], power: 4, d: 'China’s first specialist cancer hospital, opened in 1958.' },
  nccj: { n: 'National Cancer Center Japan', s: 'NCC Japan', city: 'Tokyo', r: 'ea', lat: 35.7, lon: 139.8, from: 1962, cats: ['diag', 'target'], power: 4, d: 'Opened in Tokyo in 1962. A leader in early gastric cancer detection.' },
  pmcc: { n: 'Peter MacCallum Cancer Centre', s: 'Peter Mac', city: 'Melbourne', r: 'oc', lat: -37.8, lon: 145, from: 1950, cats: ['local', 'immuno'], power: 3, d: 'Founded in Melbourne in 1949.' },
};

// base: approximate 5-year survival in 1950 · now: approximate survival in high-income countries around 2025
// share: fraction of all new cancers · reg: regional incidence multipliers
G.cancers = {
  ALL: { n: 'Acute lymphoblastic leukaemia', s: 'ALL', base: .02, now: .9, share: .004, reg: {}, d: 'The most common cancer of childhood. In 1950 it killed almost every child within months.' },
  AML: { n: 'Acute myeloid leukaemia', s: 'AML', base: .01, now: .33, share: .007, reg: {}, d: 'A fast leukaemia of older adults, driven by many different mutations.' },
  CML: { n: 'Chronic myeloid leukaemia', s: 'CML', base: .15, now: .88, share: .003, reg: {}, d: 'Driven almost entirely by one fusion gene, BCR-ABL1.' },
  HOD: { n: 'Hodgkin lymphoma', s: 'Hodgkin', base: .3, now: .89, share: .004, reg: {}, d: 'One of the first advanced cancers cured with drug combinations.' },
  NHL: { n: 'Non-Hodgkin lymphoma', s: 'NHL', base: .33, now: .75, share: .028, reg: { na: 1.6, we: 1.4 }, d: 'A family of lymphomas, most arising from B cells.' },
  MYE: { n: 'Multiple myeloma', s: 'Myeloma', base: .06, now: .62, share: .009, reg: { na: 1.5, we: 1.5, ea: .5 }, d: 'A cancer of plasma cells that destroys bone.' },
  BRE: { n: 'Breast cancer', s: 'Breast', base: .6, now: .91, share: .115, reg: { na: 1.1, we: 1.3, ea: .7, sa: 1.2, af: 1.4, me: 1.4 }, d: 'The most common cancer in women, with hormone, HER2 and triple-negative types.' },
  LUN: { n: 'Lung cancer', s: 'Lung', base: .06, now: .28, share: .124, reg: { ea: 1.5, af: .3, la: .6, sa: .5 }, d: 'The largest cancer killer worldwide, mostly caused by tobacco.' },
  CRC: { n: 'Colorectal cancer', s: 'Colorectal', base: .38, now: .65, share: .096, reg: { af: .5, sa: .5, we: 1.3 }, d: 'Grows slowly from polyps, so screening can prevent it.' },
  PRO: { n: 'Prostate cancer', s: 'Prostate', base: .43, now: .97, share: .073, reg: { na: 1.6, we: 1.7, ea: .4, sa: .3, af: 1.4 }, d: 'Fuelled by androgens. Hormonal treatment dates from 1941.' },
  MEL: { n: 'Melanoma', s: 'Melanoma', base: .49, now: .94, share: .017, reg: { oc: 4, na: 2.2, we: 2.3, ea: .1, sa: .05, af: .3, se: .1 }, d: 'Rarely controlled once spread, until BRAF and checkpoint inhibitors arrived.' },
  CER: { n: 'Cervical cancer', s: 'Cervical', base: .58, now: .68, share: .033, reg: { af: 4, sa: 2.3, la: 1.4, se: 1.8, na: .3, we: .3, me: .5 }, d: 'Caused by human papillomavirus. Preventable by vaccination and screening.' },
  TES: { n: 'Testicular cancer', s: 'Testicular', base: .57, now: .95, share: .0037, reg: { we: 2.2, na: 1.5, af: .2, ea: .3 }, d: 'A cancer of young men that cisplatin made curable even when spread.' },
  OVA: { n: 'Ovarian cancer', s: 'Ovarian', base: .3, now: .51, share: .016, reg: {}, d: 'Usually found late, after it has spread within the abdomen.' },
  PAN: { n: 'Pancreatic cancer', s: 'Pancreatic', base: .01, now: .13, share: .026, reg: { we: 1.5, na: 1.2, af: .4, sa: .3 }, d: 'KRAS-driven, wrapped in dense stroma and usually found late.' },
  GBM: { n: 'Glioblastoma', s: 'Glioblastoma', base: .02, now: .07, share: .012, reg: {}, d: 'An aggressive brain tumour behind the blood–brain barrier.' },
  STO: { n: 'Stomach cancer', s: 'Stomach', base: .12, now: .36, share: .049, reg: { ea: 1.7, na: .3, we: .5, af: .4 }, d: 'Strongly linked to Helicobacter pylori infection.' },
  LIV: { n: 'Liver cancer', s: 'Liver', base: .01, now: .22, share: .043, reg: { ea: 1.6, af: 1.5, se: 1.8, na: .4, we: .4 }, d: 'Mostly caused by hepatitis B and C, and by alcohol.' },
};
G.catNames = { bio: 'Cancer biology', diag: 'Diagnostics', local: 'Surgery and radiation', chemo: 'Chemotherapy and hormone therapy', target: 'Targeted therapy', immuno: 'Immunotherapy', prev: 'Prevention', comp: 'Methods and technology' };
G.catOrder = ['bio', 'diag', 'local', 'chemo', 'target', 'immuno', 'prev', 'comp'];
}
