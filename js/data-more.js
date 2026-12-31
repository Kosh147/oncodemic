// Extra detail shown in side panels: cancer facts, how each treatment works, places, countries and more dated events.
{
const G = globalThis.G = globalThis.G || {};

/* ---------- cancers ---------- */
// at: spots on the body map · o: caption of the second picture (o-XXX) · by: causes and risks [icon, text] · genes · sign · fact
const more = {
  ALL: { at: [100, 119], o: 'Bone marrow, where it starts', by: [['help', 'Mostly unknown'], ['dna-2', 'Down syndrome'], ['radioactive', 'Radiation']], genes: 'ETV6::RUNX1 BCR::ABL1 KMT2A', sign: 'Bruises, fever, pale skin', fact: 'Most common between the ages of 2 and 5' },
  AML: { at: [74, 226], o: 'A myeloblast, the cell that multiplies', by: [['hourglass', 'Age'], ['smoking', 'Tobacco'], ['flask', 'Benzene'], ['pill', 'Earlier chemotherapy']], genes: 'FLT3 NPM1 DNMT3A TP53', sign: 'Tiredness, infections, bleeding', fact: 'Most patients are older than 65' },
  CML: { at: [78, 288], o: 'The Philadelphia chromosome', by: [['radioactive', 'Radiation'], ['help', 'Mostly unknown']], genes: 'BCR::ABL1', sign: 'Often found by a routine blood test', fact: 'One gene fusion explains almost every case' },
  HOD: { at: [87, 80], o: 'A Reed–Sternberg cell', by: [['virus', 'Epstein–Barr virus'], ['shield-check', 'Weak immunity']], genes: 'CD274 JAK2 SOCS1', sign: 'Painless swollen lymph node', fact: 'Under 5% of the tumour mass is cancer cells' },
  NHL: { at: [58, 110], o: 'Lymph node, where it grows', by: [['shield-check', 'Weak immunity'], ['virus', 'Epstein–Barr virus'], ['bug', 'H. pylori']], genes: 'BCL2 MYC BCL6', sign: 'Swollen nodes, night sweats', fact: 'A group of more than 60 diseases' },
  MYE: { at: [100, 146], o: 'Plasma cell, the origin', by: [['hourglass', 'Age'], ['users', 'Family history'], ['scale', 'Obesity']], genes: 'KRAS NRAS CCND1', sign: 'Bone pain, anaemia', fact: 'Always preceded by a silent stage, MGUS' },
  BRE: { at: [124, 128], o: 'Mammography finds it early', by: [['users', 'Inherited genes'], ['glass-full', 'Alcohol'], ['scale', 'Obesity'], ['hourglass', 'Age']], genes: 'BRCA1 BRCA2 PIK3CA ERBB2 TP53', sign: 'A new lump', fact: 'About one case in a hundred is in men' },
  LUN: { at: [77, 134], o: 'The lungs', by: [['smoking', 'Tobacco'], ['building-factory-2', 'Air pollution'], ['radioactive', 'Radon'], ['alert-triangle', 'Asbestos']], genes: 'TP53 KRAS EGFR ALK', sign: 'Cough that does not go away', fact: 'About 10–20% of patients never smoked' },
  CRC: { at: [124, 206], o: 'A polyp, years before cancer', by: [['meat', 'Processed meat'], ['glass-full', 'Alcohol'], ['scale', 'Obesity'], ['users', 'Lynch syndrome']], genes: 'APC KRAS TP53 SMAD4', sign: 'Blood in the stool', fact: 'A polyp takes about ten years to turn malignant' },
  PRO: { at: [100, 247], o: 'The prostate gland', by: [['hourglass', 'Age'], ['users', 'Family history']], genes: 'AR TMPRSS2::ERG PTEN BRCA2', sign: 'Often none', fact: 'Many tumours grow too slowly to need treatment' },
  MEL: { at: [153, 196], o: 'Melanocyte, the pigment cell', by: [['sun', 'Ultraviolet light'], ['bulb', 'Sunbeds'], ['users', 'Family history']], genes: 'BRAF NRAS CDKN2A', sign: 'A mole that changes', fact: 'Among the most mutated of all cancers' },
  CER: { at: [100, 230], o: 'Human papillomavirus', by: [['virus', 'HPV 16 and 18'], ['smoking', 'Tobacco'], ['shield-check', 'HIV']], genes: 'E6 E7 PIK3CA', sign: 'Unusual bleeding', fact: 'The first cancer that countries plan to eliminate' },
  TES: { at: [100, 265], o: 'Healthy testis tissue', by: [['user', 'Undescended testis'], ['users', 'Family history']], genes: 'KIT KRAS 12p', sign: 'A painless lump', fact: 'Most common cancer in men aged 15 to 40' },
  OVA: { at: [119, 226], o: 'The ovary', by: [['users', 'Inherited genes'], ['hourglass', 'Age'], ['heartbeat', 'Endometriosis']], genes: 'TP53 BRCA1 BRCA2', sign: 'Bloating that persists', fact: 'Many cases begin in the fallopian tube' },
  PAN: { at: [108, 184], o: 'The pancreas', by: [['smoking', 'Tobacco'], ['scale', 'Obesity'], ['heartbeat', 'Diabetes'], ['users', 'Inherited genes']], genes: 'KRAS TP53 CDKN2A SMAD4', sign: 'Jaundice, weight loss', fact: 'KRAS is altered in about 90% of tumours' },
  GBM: { at: [100, 26], o: 'Astrocytes, support cells of the brain', by: [['help', 'Mostly unknown'], ['radioactive', 'Radiation'], ['hourglass', 'Age']], genes: 'EGFR TERT PTEN', sign: 'Headache, seizures', fact: 'It almost never spreads outside the brain' },
  STO: { at: [121, 166], o: 'Helicobacter pylori', by: [['bug', 'H. pylori'], ['meat', 'Salted food'], ['smoking', 'Tobacco']], genes: 'TP53 CDH1 ERBB2', sign: 'Indigestion, weight loss', fact: 'The main cancer killer of the early 1900s' },
  LIV: { at: [82, 164], o: 'The liver', by: [['virus', 'Hepatitis B and C'], ['glass-full', 'Alcohol'], ['bug', 'Aflatoxin mould'], ['scale', 'Obesity']], genes: 'TERT CTNNB1 TP53', sign: 'Often none until late', fact: 'The hepatitis B vaccine prevents it' },
};
for (const c in more) G.cancers[c].x = { ...more[c], genes: more[c].genes.split(' ') };

/* ---------- how it works: [drawing, caption] ---------- */
G.mech = {
  hn2: ['cross', 'Ties the two DNA strands together'], busul: ['cross', 'Ties DNA strands in marrow cells'], cpa: ['cross', 'The liver activates it, then it ties DNA'], melph: ['cross', 'Enters disguised as an amino acid, then ties DNA'], cis: ['cross', 'Platinum bends and locks the DNA'], carbo: ['cross', 'Locks DNA like cisplatin, gentler on kidneys'], tmz: ['cross', 'Marks DNA with faulty methyl groups, even in the brain'],
  mtx: ['letter', 'Blocks folate, so DNA letters run out'], mp: ['letter', 'Slips a false letter into DNA'], fu: ['letter', 'Stops production of the letter T'], arac: ['letter', 'A false letter ends the DNA chain'], gem: ['letter', 'A false letter hides one step inside the chain'],
  dox: ['cut', 'Jams the enzyme that untwists DNA'], bleo: ['cut', 'Cuts DNA directly'], folfox: ['cut', 'Locks and breaks DNA at the same time'], parp: ['cut', 'Blocks the repair of broken DNA'],
  vinca: ['spindle', 'Stops the spindle that pulls a dividing cell apart'], taxol: ['spindle', 'Freezes the spindle that pulls a dividing cell apart'],
  vamp: ['combo', 'Four drugs, four different attacks'], total: ['combo', 'Drugs and radiation, for the brain as well'], mopp: ['combo', 'Four drugs with different side effects'], pvb: ['combo', 'Platinum plus two partners'], abvd: ['combo', 'Four drugs that spare fertility'], chop: ['combo', 'Three toxins and a steroid'], cmf: ['combo', 'After surgery, clears cells nobody can see'],
  tam: ['hormone', 'Takes the place of oestrogen at its receptor'], lhrh: ['hormone', 'Switches hormone production off at the source'], ai_br: ['hormone', 'Stops the body from making oestrogen'], abi: ['hormone', 'Cuts the remaining androgen signal'], atra: ['mature', 'Lets leukaemia cells grow up and die normally'],
  imat: ['signal', 'Blocks the BCR-ABL switch'], egfr: ['signal', 'Blocks the EGFR growth signal'], alk: ['signal', 'Blocks the ALK fusion'], braf: ['signal', 'Blocks BRAF and MEK in a row'], cdk: ['signal', 'Stops the cell cycle clock'], btk: ['signal', 'Blocks the survival signal of B cells'], trk: ['signal', 'One gene fusion, any organ'], kras: ['signal', 'Traps KRAS G12C in the off position'], panras: ['signal', 'Turns off every form of RAS'],
  soraf: ['vessel', 'Cuts growth signals and blood supply'], bev: ['vessel', 'Stops new blood vessels'], bort: ['waste', 'Blocks waste disposal until the cell chokes'], lena: ['waste', 'Sends key proteins to the shredder'], degr: ['waste', 'Tags any protein for the shredder'],
  ven: ['death', 'Releases the death switch held by BCL-2'], p53re: ['death', 'Repairs p53, the guardian of the genome'], dorm: ['death', 'Finds sleeping cells and removes them'], etrap: ['trap', 'Every escape route leads into a new weakness'], UNI: ['trap', 'Reads the tumour, moves first, closes every exit'],
  tdxd: ['cargo', 'An antibody carries the poison inside'], lut: ['cargo', 'Carries radiation to each tumour cell'], nano: ['cargo', 'Particles with an address label'],
  mab: ['flag', 'Sticks to a single chosen target'], ritux: ['flag', 'Flags CD20 on B cells for attack'], trast: ['flag', 'Covers HER2 and flags the cell'], cetux: ['flag', 'Covers EGFR on the surface'], dara: ['flag', 'Flags CD38 on myeloma cells'],
  ctla: ['brake', 'Releases the first brake on T cells'], pd1bio: ['brake', 'Tumours press the brake on T cells'], pd1: ['brake', 'Keeps the tumour off the brake'], reprog: ['brake', 'Turns protecting cells into attackers'],
  bite: ['bridge', 'Ties a T cell to a tumour cell'], car: ['car', 'T cells receive a new tumour sensor'], allo: ['car', 'Donor cells, ready in the freezer'], solid: ['car', 'Armoured cells that enter solid tumours'], invivo: ['car', 'T cells are changed inside the body'],
  ifn: ['army', 'Wakes the immune system'], til: ['army', 'Multiplies the T cells already in the tumour'], bmt: ['army', 'A new immune system from a donor'], mrna: ['army', 'Teaches cells to show a target'], neoag: ['army', 'Trains T cells on your own mutations'],
  cobalt: ['beam', 'Gamma rays reach deep tumours'], linac: ['beam', 'Precise high-energy X-rays'], gamma: ['beam', 'About 200 thin beams meet at one point'], imrt: ['beam', 'The beam takes the shape of the tumour'], flash: ['beam', 'The full dose in under a second'],
  lump: ['margin', 'Removes the tumour, keeps the breast'], tme_s: ['margin', 'Removes the tumour with its envelope'], ltx: ['margin', 'Replaces the whole liver'], robot: ['margin', 'Small cuts, steady instruments'],
  smoke: ['guard', 'Keeps the mutagen away'], hbv: ['guard', 'Stops the virus before the tumour'], hpylori: ['guard', 'Two antibiotics clear the bacteria'], hpv: ['guard', 'Finds the virus behind the tumour'], hpvvax: ['guard', 'Stops the virus before the tumour'], prevvax: ['guard', 'Trains the body before the first tumour'],
  pap: ['lens', 'Finds abnormal cells years early'], aipath: ['lens', 'Software reads the slide'], endo: ['lens', 'A camera on flexible glass fibre'], colono: ['lens', 'Finds polyps and removes them'],
  mammo: ['scan', 'Low-dose X-ray of the breast'], ct: ['scan', 'X-ray slices, joined by computer'], mri: ['scan', 'Magnets show soft tissue'], pet: ['scan', 'Shows where sugar is burned'], ldct: ['scan', 'Finds small lung tumours in smokers'],
  marker: ['blood', 'Proteins that tumours release'], psa: ['blood', 'One protein from the prostate'], pcr: ['blood', 'Finds one cancer cell in a million'], ngspan: ['blood', 'Reads hundreds of genes at once'], liqbx: ['blood', 'Tumour DNA in a tube of blood'], mced: ['blood', 'One tube, many cancers'], insens: ['blood', 'A sensor that never stops looking'],
};

/* ---------- places and people ---------- */
G.cityNote = {
  bos: 'First remissions in childhood leukaemia, 1947', nyc: 'William Coley tries immunotherapy, 1891', phl: 'The Philadelphia chromosome, 1960', bal: 'HeLa cells, 1951', chi: 'Hormone therapy for prostate cancer, 1941', hou: 'Home of the largest medical centre in the world', sfo: 'Cellular oncogenes, 1976', lax: 'HER2 linked to breast cancer, 1987', tor: 'Insulin, 1921. Stem cells, 1961', van: 'Early cervical screening, 1949',
  mex: 'Synthetic hormones from Mexican yams', hav: 'Develops its own lung cancer vaccine', bog: 'National cancer institute since 1934', sao: 'Butantan Institute, 1901', bue: 'First Nobel Prize in science for Latin America, 1947', scl: 'Studies one of the highest rates of gallbladder cancer',
  lon: 'Soot linked to cancer in chimney sweeps, 1775', cam: 'DNA, 1953. Monoclonal antibodies, 1975', par: 'Marie and Pierre Curie find radium, 1898', zur: 'Close to the drug makers of Basel', ber: 'Virchow: every cell comes from a cell, 1858', mad: 'Ramón y Cajal draws the cells of the brain', rom: 'Santo Spirito, among Europe’s oldest hospitals', cph: 'Finsen’s light therapy, Nobel Prize 1903', vie: 'Billroth removes a stomach cancer, 1881',
  mow: 'Home of the Blokhin centre', spb: 'Petrov cancer institute, since 1927', war: 'Marie Curie’s Radium Institute, 1932', kyi: 'Long tradition in experimental oncology', alm: 'Gateway to patients across Central Asia', nov: 'Akademgorodok, a city built for science, 1957',
  ist: 'Modern medical teaching since 1827', cai: 'Studies bladder cancer caused by a parasite', tlv: 'First CAR T cells, at the nearby Weizmann Institute', teh: 'Near one of the highest rates of oesophageal cancer', riy: 'King Faisal Specialist Hospital, 1975',
  lag: 'Many patients, very few radiotherapy machines', nai: 'Research hub of East Africa', cpt: 'First human heart transplant, 1967', kam: 'Burkitt describes a childhood lymphoma, 1958', dak: 'Early hepatitis B vaccine studies, 1970s',
  bom: 'Tata Memorial Hospital, 1941', del: 'All India Institute of Medical Sciences, 1956', blr: 'Centre of Indian biotechnology', dha: 'Oral rehydration therapy, 1968', khi: 'Among the highest rates of oral cancer',
  bjs: 'China’s first cancer hospital, 1958', sha: 'Tretinoin brings a rare leukaemia into remission, 1980s', can: 'Studies nasopharyngeal cancer, common in the south', tyo: 'Early detection of stomach cancer', osa: 'Discovery of interleukin-6, 1986', sel: 'Nationwide stomach cancer screening', tpe: 'First national hepatitis B vaccination, 1984',
  sin: 'Asian hub for early clinical trials', bkk: 'Studies bile duct cancer caused by liver flukes', sgn: 'Very large cancer hospitals, few research posts', jkt: 'Vitamin research, Nobel Prize 1929', mnl: 'Erythromycin found in Philippine soil, 1949',
  syd: 'World leader in melanoma care', mel: 'BCL-2 and cell death, 1988', akl: 'High sunshine, high melanoma rates',
};
G.nation = {}; for (const [n, l] of Object.entries({
  'United States': 'farber wright elion hitch huggins papa skipper heidel kaplan frei freir holland thomas fisherb pinkel rosenb wall rowley devita folk knud einh jordan varmus weinb king srosen levy volg slamon druker allison june kariko doudna minchiu',
  'United Kingdom': 'doll bergel houns milst swanton', Japan: 'umezawa honjo', 'Soviet Union': 'larionov blokhin', Sweden: 'leksell', Italy: 'bonad veron', Germany: 'zur', China: 'wangz',
})) for (const p of l.split(' ')) G.nation[p] = n;

/* ---------- decades ---------- */
G.decades = {
  1960: ['Drugs in combination', 'Doctors dare to use several poisons at once.'], 1970: ['War on cancer', 'Money arrives. So do scanners and computers.'], 1980: ['The enemy within', 'Cancer genes turn out to be our own.'], 1990: ['Aim, then fire', 'Drugs begin to match a single target.'],
  2000: ['The genome era', 'Three billion letters, open to everyone.'], 2010: ['Immunity unleashed', 'T cells finally see the tumour.'], 2020: ['Data and messengers', 'mRNA and machine learning reach the clinic.'], 2030: ['Beyond the known', 'From here on, history is yours to write.'],
  2040: ['Inside the body', 'Medicines are built where they are needed.'], 2050: ['No way out', 'Therapies move before the tumour does.'], 2060: ['The last mile', 'Every piece is on the table.'], 2070: ['Almost there', 'Every year sooner saves millions.'],
};

/* ---------- more dated events ---------- */
G.events.push(...[
  ['hela', 1951, 10, 'Cells that never die', 'Cells taken from Henrietta Lacks without her knowledge are the first human cells to grow endlessly in a laboratory.', [['Ask every donor for consent', { rep: 4, tech: { ethics: .2 } }], ['Order the cells', { rep: -1, mod: ['research', 1.08, 24], tech: { screen: .15 } }]]],
  ['burk', 1958, 11, 'A tumour with a map', 'In Uganda, surgeon Denis Burkitt describes a childhood lymphoma that follows the malaria belt.', [['Send a field team', { f: -3, data: .1, rep: 3 }], ['Request tissue samples', { data: .04 }]]],
  ['rous', 1966, 12, 'A Nobel Prize after 55 years', 'Peyton Rous showed in 1911 that a virus can cause tumours in chickens. Now Stockholm agrees.', [['Hunt for human tumour viruses', { f: -2, tech: { oncog: .15, hpv: .1 } }], ['Celebrate patience', { rep: 2 }]]],
  ['moon', 1969, 7, 'Footprints on the Moon', 'If we can land on the Moon, donors ask, why can we not cure cancer?', [['Use the moment to raise funds', { f: 5, rep: -2 }], ['Explain why biology is harder', { rep: 3 }]]],
  ['aids', 1981, 6, 'A rare tumour in young men', 'Kaposi sarcoma appears together with a new immune disease. It will be called AIDS.', [['Open a clinic without questions', { f: -4, rep: 6 }], ['Study immunity and cancer', { f: -2, tech: { ctla: .1, pd1bio: .1 } }]]],
  ['marsh', 1984, 7, 'He drank the bacteria', 'Barry Marshall swallows Helicobacter pylori to prove that it inflames the stomach.', [['Repeat the work with patients', { f: -2, tech: { hpylori: .4 } }], ['Wait for others to confirm', { f: 1 }]]],
  ['hgp', 1990, 10, 'Three billion letters to read', 'The Human Genome Project begins. It should take fifteen years.', [['Join the consortium', { f: -4, rel: 4, tech: { genome: .2 } }], ['Buy faster machines', { f: -3, tech: { pcr: .3 } }]]],
  ['dolly', 1997, 2, 'Hello, Dolly', 'A sheep is cloned from an adult cell. A mature cell can be reset.', [['Invest in cell engineering', { f: -3, tech: { car: .1, mab: .2 } }], ['Host a public debate', { rep: 3 }]]],
  ['settle', 1998, 11, 'Tobacco pays', 'Cigarette makers agree to pay US states more than 200 billion dollars over 25 years.', [['Ask for prevention money', { f: 5 }], ['Demand an advertising ban', { rep: 4 }]]],
  ['cover', 2001, 5, 'One pill a day', 'Imatinib is approved after a record-short review. Leukaemia patients leave hospital and go back to work.', [['Bet on targeted drugs', { mod: ['research', 1.08, 36] }], ['Ask who can pay for it', { rep: 4 }]]],
  ['fctc', 2005, 2, 'A treaty against tobacco', 'The first global health treaty comes into force.', [['Advise governments', { f: -2, rep: 5 }], ['Count the lives saved', { data: .04 }]]],
  ['fuku', 2011, 3, 'Earthquake, wave, meltdown', 'A tsunami disables the Fukushima nuclear plant in Japan.', [['Help to screen families', { f: -3, rep: 4, relc: { nccj: 18 } }], ['Lend radiation experts', { relc: { nccj: 8 } }]]],
  ['cas9', 2012, 6, 'Scissors for genes', 'A bacterial defence system becomes a tool to edit any gene.', [['Train every laboratory', { f: -4, tech: { crispr: .3 } }], ['Set ethical limits first', { rep: 4 }]]],
  ['nobel', 2018, 10, 'A prize for releasing the brakes', 'James Allison and Tasuku Honjo share the Nobel Prize for checkpoint therapy.', [['Invite them to lecture', { f: -1, rep: 3 }], ['Extend trials to more tumours', { mod: ['enrol', 1.12, 24] }]]],
  ['fold', 2021, 7, 'Every protein has a shape', 'Predicted structures for hundreds of thousands of proteins are released free of charge.', [['Search them for drug pockets', { tech: { kras: .15, genai: .15 } }], ['Check them in the laboratory', { data: .04, rep: 2 }]]],
  ['elim', 2036, 9, 'The first cancer to disappear', 'One country reports fewer than four cases of cervical cancer per 100,000 women.', [['Bring the programme to poorer regions', { f: -5, rep: 8 }], ['Study how they did it', { data: .06 }]]],
  ['vote', 2041, 3, 'Patients take the vote', 'Patient groups ask for half the seats on your research board.', [['Give them half', { rep: 6, mod: ['enrol', 1.12, 36] }], ['Offer two seats', { rep: 1 }]]],
  ['mars', 2047, 11, 'Medicine for Mars', 'A space agency needs protection from cosmic radiation for its crew.', [['Share our DNA repair research', { f: 6 }], ['Trade it for detectors', { tech: { insens: .15 }, data: .03 }]]],
  ['wake', 2055, 5, 'An old tumour wakes', 'Thirty years after cure, a few patients relapse at the same time.', [['Call every survivor back', { f: -5, data: .1, rep: 4 }], ['Sequence the sleeping cells', { f: -3, tech: { dorm: .2 } }]]],
  ['last', 2063, 8, 'The last infusion ward', 'A large hospital closes its chemotherapy ward. Nobody needs it.', [['Turn ours into a prevention clinic', { f: -4, rep: 6 }], ['Keep it open for rare cases', { mod: ['enrol', 1.1, 24] }]]],
].map(e => ({ id: e[0], y: e[1], m: e[2], n: e[3], d: e[4], ch: e[5] })));

/* ---------- the authorities and the economy around your centre ---------- */
// rich: true only in high-income, false only in low-income countries · bad / good: weak or strong economy · {who} agency, {land} country. Scenes are typical, not real cases.
G.localEvents = [
  { id: 'basic', rich: true, n: 'Money for curiosity', d: 'Parliament in {land} opens a fund for fundamental research. It wants no promise of a cure.', ch: [['Study how cells work', { f: 6, mod: ['research', 1.1, 24], gov: 4 }], ['Ask for hospital beds instead', { f: 4, mod: ['enrol', 1.1, 24] }]] },
  { id: 'price', rich: true, from: 1985, n: 'Who pays for new drugs?', d: 'Insurers in {land} pay only for treatments with a proven benefit.', ch: [['Open our results to them', { gov: 10, rep: 2, f: -2 }], ['Ask patients’ groups for help', { f: 2, gov: -8 }]] },
  { id: 'animal', rich: true, from: 1970, n: 'New rules for laboratories', d: '{who} asks for stricter protection of patients and animals.', ch: [['Go further than the law', { gov: 12, rep: 3, mod: ['research', .95, 18] }], ['Do what is required', { f: -1 }]] },
  { id: 'after', rich: false, trial: 1, from: 1964, n: 'What happens after the trial?', d: 'An ethics board in {land} asks if patients keep the drug when the study ends.', ch: [['Yes, free for as long as it helps', { gov: 15, rep: 5, mod: ['cost', 1.12, 36] }], ['Only until the study closes', { gov: -15, rep: -4 }]] },
  { id: 'afford', rich: false, n: 'The ministry asks for help', d: 'Most families in {land} cannot pay for treatment.', ch: [['Treat them at cost', { f: -5, gov: 16, rep: 3, mod: ['care', 1.2, 36] }], ['Train local doctors', { f: -3, gov: 10 }], ['We cannot afford it', { gov: -10 }]] },
  { id: 'land', rich: false, n: 'Land for a hospital', d: 'The government of {land} offers a building if you treat everyone who comes.', ch: [['Accept', { mod: ['enrol', 1.25, 48], gov: 10, f: -3 }], ['Stay small', { gov: -4 }]] },
  { id: 'customs', rich: false, n: 'Medicines stuck at the border', d: 'Your shipment waits for an import licence.', ch: [['Work with customs to fix the rules', { f: -2, gov: 8 }], ['Buy from local makers', { mod: ['trial', .95, 12], gov: 5 }], ['Wait', { mod: ['enrol', .85, 9] }]] },
  { id: 'crash', bad: 1, n: 'Hard times in {land}', d: 'The economy shrinks. Donors hold back and public money is cut.', ch: [['Keep every patient in care', { f: -4, gov: 12, rep: 4 }], ['Cut costs for a year', { mod: ['enrol', .85, 12], f: 2 }]] },
  { id: 'growth', good: 1, n: 'Good years in {land}', d: 'The economy grows fast and the budget has room for science.', ch: [['Ask for a research budget', { f: 6, gov: 3 }], ['Ask for cancer care for all', { mod: ['care', 1.25, 48], gov: 8 }]] },
  { id: 'inspect', trial: 1, from: 1963, n: 'Inspectors at the door', d: '{who} wants to see the files of your trials.', ch: [['Open every file', { gov: 10, f: -1 }], ['Ask for more time', { gov: -10 }]] },
  { id: 'minister', n: 'A new health minister', d: 'The minister in {land} wants to hear your plan.', ch: [['Show what patients gain', { gov: 10 }], ['Show what the country can earn', { f: 5, gov: 3 }], ['Send a letter', { gov: -5 }]] },
  { id: 'registry', from: 1960, n: 'Count every patient', d: '{who} plans a national cancer registry.', ch: [['Build it together', { f: -2, data: .06, gov: 10 }], ['Offer advice', { gov: 3 }]] },
];
}
