// Technologies after today. Each is a projection, tied to a real example reported by a journal, an institute or the press.
// th: theme on the Future board · ex: { s: stage 1–5 today, y, d: what was shown, u: source link, by: source name, v: small chart }
{
const G = globalThis.G, T = G.tech;
G.themes = {
  quant: ['Quantum', 'atom-2', 'Computers and sensors that use the rules of atoms'],
  robo: ['Robots', 'robot', 'Hands that never get tired'],
  ai: ['Artificial intelligence', 'cpu', 'From the first phone call to the vaccine'],
  front: ['New frontiers', 'planet', 'Living medicine, mini tumours and a laboratory in orbit'],
  next: ['Next treatments', 'pill', 'What these tools make possible'],
};
G.stages = ['Computer', 'Laboratory', 'Animals', 'Patients', 'In use'];
const all = (list, v, y) => Object.fromEntries(list.split(' ').map(c => [c, y ? [v, y] : v]));
const add = (th, rows) => rows.forEach(([id, n, cat, y, sz, pre, by, o, t, s, ey, d, u, src, v]) => { T[id] = { id, n, cat, y, sz, pre: pre.split(' '), by, w: 'Projection', t, ...o, th, fut: true, ex: { s, y: ey, d, u, by: src, v } }; });

add('quant', [
  ['qchem', 'Quantum drug design', 'comp', 2031, 3, 'kras genai', 'cams', { g: { target: 1.12 } }, 'A quantum computer suggests shapes that ordinary software would not try.',
    2, 2025, 'A 16-qubit computer helped to design molecules against KRAS. Two of the 15 tested looked promising. The authors saw no quantum advantage yet.', 'https://www.utoronto.ca/news/ai-quantum-computing-used-target-undruggable-cancer-protein', 'University of Toronto', ['bars', '', [['Tested', 15], ['Promising', 2]]]],
  ['qlight', 'Quantum phototherapy', 'local', 2036, 3, 'qchem robot', 'ki', { fx: { GBM: .12, STO: .08, LUN: .06, CER: .1 } }, 'The drug sleeps until light touches it. Quantum simulation finds better light switches.',
    1, 2026, 'A team with Cleveland Clinic and IBM simulated a light-activated cancer drug and won a 2 million dollar prize.', 'https://wellcomeleap.org/?p=37911', 'Wellcome Leap', ['num', '$2 million', 'prize for the simulation']],
  ['qplan', 'Quantum radiotherapy planning', 'local', 2034, 3, 'imrt deepl', 'msk', { fx: { PAN: .06, LUN: .06, GBM: .06, PRO: .05 } }, 'Millions of beam combinations are compared while the patient is still on the table.',
    1, 2023, 'Medical physicists expect treatment planning to be the first part of radiotherapy to gain from quantum computers.', 'https://physicsworld.com/a/quantum-computing-could-tackle-radiotherapys-intractable-problems/', 'Physics World'],
  ['qsense', 'Diamond quantum sensors', 'diag', 2032, 3, 'pet robot', 'icr', { fx: { BRE: .06, CRC: .08, STO: .06, LUN: .05 } }, 'A tiny diamond feels magnetic tracer in lymph nodes, so the surgeon finds hidden spread.',
    2, 2025, 'Warwick physicists built a diamond sensor small enough for keyhole surgery.', 'https://warwick.ac.uk/news/pressreleases/the_diamonds_that_could_find_cancer', 'University of Warwick', ['num', '10 mm', 'width of the sensor head']],
  ['qbio', 'Quantum biomarker search', 'comp', 2036, 3, 'qchem fednet', 'nki', { g: { trial: 1.06, data: 1.1 } }, 'Finds small groups of signals that only mean something together.',
    1, 2026, 'Infleqtion, the University of Chicago and MIT searched cancer data for biomarkers with a quantum computer.', 'https://www.ibm.com/quantum/blog/q4bio-finalists', 'IBM Quantum'],
]);
add('robo', [
  ['asurg', 'Autonomous surgery', 'local', 2037, 4, 'robot deepl', 'igr', { fx: { PRO: .06, CRC: .1, STO: .12, PAN: .12, LIV: .1 } }, 'The robot performs routine steps. A surgeon watches and can stop it at any time.',
    2, 2025, 'After watching surgical videos, a robot did 17 gallbladder steps by itself on a lifelike model. It was slower than a surgeon.', 'https://www.eurekalert.org/news-releases/1089613', 'Johns Hopkins University', ['num', '17', 'steps without human help']],
  ['microbot', 'Magnetic microrobots', 'local', 2040, 4, 'robot nano', 'hutch', { fx: { STO: .12, CRC: .1, PAN: .1, OVA: .12, GBM: .1 } }, 'Magnets steer a swarm of tiny carriers straight into the tumour.',
    3, 2026, 'Algae guided by magnets carried a drug into bladder tumours of mice, more than ten times deeper than usual treatment.', 'https://www.ed.ac.uk/news/algae-microbots-take-aim-at-bladder-cancer', 'University of Edinburgh', ['bars', '×', [['Microbots', 10], ['Usual', 1]]]],
  ['ward', 'Robot helpers on the ward', 'comp', 2028, 2, 'robot', 'nccj', { g: { cost: .94 }, rep: 1 }, 'Robots carry samples and medicines. Nurses get time back for patients.',
    5, 2025, 'The hospital robot Moxi has made more than a million deliveries in the USA.', 'https://www.techtarget.com/news/AI-nurse-robots-that-are-changing-healthcare/871919/', 'TechTarget', ['num', '1 million', 'deliveries']],
  ['compan', 'Companion robots', 'comp', 2031, 2, 'ward', 'igr', { fx: { ALL: .04 }, rep: 3 }, 'A friend for long days: it explains, distracts, and calls a human when needed.',
    4, 2026, 'A cancer institute in Montpellier plans a first small study: can a companion robot calm children during radiotherapy?', 'https://clinicaltrials.gov/study/NCT07645950', 'ClinicalTrials.gov', ['num', '6', 'children planned']],
  ['drone', 'Medicine by drone', 'comp', 2030, 2, 'web ward', 'tata', { g: { cost: .96 }, rep: 2 }, 'Short-lived medicines reach islands and villages in time.',
    4, 2022, 'The NHS announced chemotherapy flights to the Isle of Wight. The trip should shrink from four hours to 30 minutes.', 'https://www.england.nhs.uk/2022/07/worlds-first-chemo-drone-delivery-marks-nhs-birthday/', 'NHS England', ['bars', 'min', [['Road, sea', 240], ['Drone', 30]]]],
]);
add('ai', [
  ['callai', 'AI patient call centre', 'comp', 2028, 2, 'deepl web', 'mda', { g: { cost: .92, enrol: 1.03 }, rep: 1 }, 'It answers at three in the morning, spots danger signs and wakes a nurse.',
    4, 2026, 'At Duke Cancer Institute an AI voice took over many first calls. Symptoms still go to nurses. The company reported this itself.', 'https://www.oncnursingnews.com/view/ai-agent-cuts-oncology-calls-routed-directly-to-triage-nurses-to-26-', 'Oncology Nursing News', ['bars', '%', [['Before', 75], ['With AI', 26]]]],
  ['aiscr', 'AI-supported screening', 'diag', 2027, 2, 'mammo aipath', 'ki', { fx: { BRE: .08, LUN: .05, CRC: .04 } }, 'A second pair of eyes that is never tired. Radiologists decide.',
    4, 2026, 'In a trial with over 100,000 Swedish women, fewer cancers appeared between screenings when AI helped.', 'https://www.eurekalert.org/news-releases/1114399', 'The Lancet, via EurekAlert', ['num', '12% fewer', 'cancers between screenings']],
  ['aitrial', 'AI trial matching', 'comp', 2028, 2, 'basket deepl', 'nci', { g: { enrol: 1.06 } }, 'Reads the whole record and finds the study that fits this patient.',
    2, 2024, 'With TrialGPT, clinicians needed less time to check patients and stayed as accurate.', 'https://www.nlm.nih.gov/news/AI_algorithm_volunteers_clinical_trials.html', 'US National Library of Medicine', ['num', '40% less', 'screening time']],
  ['cosci', 'AI co-scientist', 'comp', 2029, 3, 'genai', 'dfci', { g: { research: 1.08 } }, 'Reads every paper, proposes an idea and says how to prove it wrong.',
    2, 2025, 'An AI by Google and Yale proposed a drug pair that makes tumours more visible to immunity. Living cells confirmed it.', 'https://blog.google/technology/ai/google-gemma-ai-cancer-therapy-discovery/', 'Google', ['num', 'about 50% more', 'tumour flags on the cell']],
  ['vcell', 'The virtual cell', 'bio', 2033, 4, 'cosci tcga', 'hutch', { g: { research: 1.08, trial: 1.03 } }, 'Try a drug on a simulated cell in seconds. Test only the best ideas in glass.',
    1, 2025, 'Arc Institute released a model trained on data from about 170 million cells. It predicts how cells react to drugs.', 'https://arcinstitute.org/news/virtual-cell-model-state', 'Arc Institute', ['num', '170 million', 'cells to learn from']],
  ['silvax', 'In silico vaccine design', 'immuno', 2035, 4, 'neoag vcell', 'dkfz', { ind: { MEL: [.2, 2037], LUN: [.16, 2037], PAN: [.16, 2038], CRC: [.16, 2038], GBM: [.12, 2039], OVA: [.14, 2039], BRE: [.12, 2039] } }, 'From tumour sample to finished vaccine design overnight, tested first on a virtual immune system.',
    3, 2026, 'In Sydney, an owner used AI tools to help design an mRNA vaccine for Rosie, his dog. Most tumours shrank, but she may not be cured.', 'https://fortune.com/2026/03/15/australian-tech-entrepreneur-ai-cancer-vaccine-dog-rosie-unsw-mrna/', 'Fortune', ['num', '1 dog', 'a story, not yet proof']],
]);
add('front', [
  ['organoid', 'Tumour organoids', 'diag', 2029, 3, 'ngspan', 'nki', { g: { trial: 1.05, target: 1.05 } }, 'Grow a copy of the patient’s tumour and try the drugs there first.',
    4, 2024, 'Mini tumours predicted how patients with advanced bowel cancer would respond, with 90% accuracy. A trial must show that this helps patients.', 'https://www.wehi.edu.au/news/lab-grown-tumours-predict-treatment-outcomes-in-landmark-study/', 'WEHI, Melbourne', ['bars', '%', [['Correct', 90], ['Wrong', 10]]]],
  ['chip', 'Organ-on-a-chip', 'comp', 2030, 3, 'organoid', 'dfci', { g: { trial: 1.05 }, rep: 2 }, 'Living human cells in tiny channels show side effects before any patient does.',
    2, 2025, 'The FDA plans to replace many animal tests with computer models and human mini organs.', 'https://www.fda.gov/news-events/press-announcements/fda-announces-plan-phase-out-animal-testing-requirement-monoclonal-antibodies-and-other-drugs', 'US FDA'],
  ['home', 'Hospital at home', 'comp', 2029, 2, 'web car', 'pmcc', { g: { cost: .94, data: 1.1 }, rep: 2 }, 'A small sensor watches for fever. The patient sleeps in their own bed.',
    4, 2026, 'One pilot follows patients at home after CAR-T therapy. A sensor warns them and their nurse at the first fever.', 'https://www.ajmc.com/view/careology-shows-how-remote-monitoring-works-in-4-very-different-rooms-', 'AJMC', ['num', '38 °C', 'sets off the alarm']],
  ['orbit', 'Cancer laboratory in orbit', 'bio', 2032, 4, 'organoid', 'mda', { g: { research: 1.04, target: 1.05 } }, 'Without gravity, mini tumours grow faster and drug crystals grow more evenly.',
    2, 2026, 'Some mini tumours on the space station tripled in size in ten days. On Earth that could take years.', 'https://www.sciencefriday.com/segments/cancer-research-space-microgravity-tumors/', 'Science Friday', ['num', '×3', 'in 10 days']],
  ['bact', 'Engineered bacteria', 'immuno', 2037, 4, 'crispr tme', 'msk', { ind: { CRC: [.2, 2039], PAN: [.18, 2040], LIV: [.15, 2040], STO: [.15, 2040] } }, 'Harmless bacteria settle inside the tumour and build the medicine there.',
    3, 2024, 'Engineered gut bacteria shrank tumours in mice, and sometimes removed them completely.', 'https://www.cancer.gov/news-events/cancer-currents-blog/2024/engineering-ecoli-bacteria-cancer-immunotherapy', 'US National Cancer Institute'],
]);

// Older projections get a theme and, where the press gave one, an example.
for (const [th, ids] of Object.entries({ ai: 'genai fednet evomap twin', robo: 'autolab insens', front: 'mced metbio panvuln' })) for (const id of ids.split(' ')) T[id].th = th;
for (const t of Object.values(T)) if (t.fut) t.th ??= 'next';
T.genai.ex = { s: 4, y: 2025, d: 'Rentosertib, designed with generative AI, finished a phase 2a trial. It treats a lung disease, not cancer.', u: 'https://www.nature.com/articles/s41591-025-03743-2', by: 'Nature Medicine' };
T.autolab.ex = { s: 2, y: 2026, d: 'LUMI-lab in Toronto joins AI and robots to test new molecules quickly. It could help mRNA vaccines and gene editing.', u: 'https://www.uhnresearch.ca/news/4-16-2026/drug-discovery-with-ai-and-robotics', by: 'University Health Network' };
T.neoag.ex = { s: 4, y: 2026, d: 'In a phase 3 trial with 1,137 people, a personal mRNA vaccine added to pembrolizumab cut the risk of melanoma return or death.', u: 'https://www.cancernetwork.com/view/interpath-001-data-detail-survival-subgroup-and-safety-findings-in-melanoma', by: 'CancerNetwork', v: ['num', '42% lower', 'risk of return or death'] };
// The road to the universal therapy now runs through these tools.
T.autolab.pre.push('cosci'); T.twin.pre.push('vcell'); T.panvuln.pre.push('qbio');

Object.assign(G.mech, {
  qchem: ['qubit', 'Weighs many molecule shapes at once'], qbio: ['qfind', 'Finds signals that belong together'], qlight: ['glow', 'Light switches the drug on inside the tumour'], qplan: ['choose', 'Picks the best beams out of millions'], qsense: ['diamond', 'A diamond feels the magnetic tracer'],
  asurg: ['arm', 'The robot cuts, the surgeon supervises'], microbot: ['swarm', 'Magnets steer the swarm to the tumour'], ward: ['trolley', 'Brings medicine and samples to the nurse'], compan: ['pal', 'Company, comfort and a quick alarm'], drone: ['fly', 'Flies medicine over water and traffic'], autolab: ['arm2', 'Robots test, AI plans the next round'],
  callai: ['call', 'AI listens, a nurse takes the urgent calls'], aiscr: ['frame', 'AI marks what a doctor should look at'], aitrial: ['match', 'Links each patient to the right study'], cosci: ['think', 'Idea, test, better idea'], vcell: ['half', 'A living cell and its digital copy'], silvax: ['print', 'Tumour genes, computer design, vaccine'], genai: ['think', 'AI proposes, the laboratory answers'],
  organoid: ['dish', 'Try the drugs on a copy of the tumour'], chip: ['chan', 'Human cells live in tiny channels'], home: ['house', 'The sensor calls the hospital'], orbit: ['space', 'Mini tumours grow without gravity'], bact: ['germ', 'Bacteria make the drug inside the tumour'],
});

G.events.push(...[
  ['voice', 2029, 4, 'The caller is not human', 'Your AI call centre is so good that some patients never notice.', [['Always say it is an AI', { rep: 5 }], ['Let it sound human', { rep: -4, mod: ['enrol', 1.12, 24] }]]],
  ['qrace', 2031, 9, 'The quantum race', 'Three companies offer time on their quantum computers.', [['Buy a year of time', { f: -5, tech: { qchem: .25, qbio: .2 } }], ['Stay with ordinary computers', { mod: ['research', 1.05, 24] }]]],
  ['pal', 2032, 11, 'The robot and the little girl', 'A child will only enter the treatment room if the ward robot comes too.', [['Send the robot along', { f: -1, rep: 5 }], ['Call a play therapist', { rep: 4 }]]],
  ['blackbox', 2033, 2, 'The machine cannot explain', 'An AI proposes a treatment. It works in the laboratory, but nobody knows why.', [['Test it in a careful trial', { f: -4, data: .08 }], ['Understand it first', { rep: 3, tech: { vcell: .15 } }]]],
  ['cargo', 2034, 6, 'Three, two, one', 'A rocket to the new space station has room for one more experiment.', [['Send mini tumours', { f: -4, tech: { orbit: .3 } }], ['Send drug crystals', { f: -3, tech: { nano: .15 } }]]],
  ['scalpel', 2038, 5, 'Who holds the scalpel?', 'A robot surgeon makes fewer errors than people. Patients want to know who is responsible.', [['A surgeon always supervises', { rep: 6 }], ['Let it work alone at night', { rep: -5, mod: ['enrol', 1.15, 36] }]]],
].map(e => ({ id: e[0], y: e[1], m: e[2], n: e[3], d: e[4], ch: e[5] })));
}
