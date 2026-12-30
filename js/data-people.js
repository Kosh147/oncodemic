// Scientists. Historical people can be recruited only inside their active window, and none after 2025.
// Entries describe public scientific work only. From 2026 the game generates fictional people.
{
const G = globalThis.G = globalThis.G || {};
// [id, name, from, to, category, bonus %, signature techs, required reputation, note]
G.people = [
  ['farber', 'Sidney Farber', 1950, 1973, 'chemo', 25, 'mtx vinca', 20, 'Pathologist. Achieved the first remissions in childhood leukaemia, in 1947.'],
  ['wright', 'Jane C. Wright', 1950, 1987, 'chemo', 18, 'mtx fu', 10, 'Tested drugs on patients’ own tumour tissue to choose treatment. Co-founder of ASCO.'],
  ['elion', 'Gertrude Elion', 1950, 1983, 'chemo', 25, 'mp arac', 22, 'Chemist. Designed mercaptopurine. Nobel Prize 1988.'],
  ['hitch', 'George Hitchings', 1950, 1975, 'chemo', 18, 'mp mtx', 18, 'Pioneer of rational drug design. Nobel Prize 1988.'],
  ['huggins', 'Charles Huggins', 1950, 1969, 'chemo', 15, 'tam lhrh', 18, 'Showed that prostate cancer depends on hormones. Nobel Prize 1966.'],
  ['papa', 'Georgios Papanicolaou', 1950, 1961, 'diag', 22, 'pap', 12, 'Created the smear test for cervical cancer.'],
  ['doll', 'Richard Doll', 1950, 1983, 'prev', 28, 'smoke meta regis', 14, 'Epidemiologist. Established the link between smoking and lung cancer.'],
  ['skipper', 'Howard Skipper', 1950, 1986, 'bio', 16, 'logkill screen', 12, 'Founder of the cell-kill model.'],
  ['heidel', 'Charles Heidelberger', 1950, 1983, 'chemo', 18, 'fu', 14, 'Designed fluorouracil.'],
  ['bergel', 'Franz Bergel', 1950, 1966, 'chemo', 12, 'melph busul', 6, 'Chemist at the Chester Beatty Research Institute.'],
  ['umezawa', 'Hamao Umezawa', 1950, 1986, 'chemo', 18, 'bleo dox', 10, 'Found bleomycin in soil bacteria.'],
  ['minchiu', 'Min Chiu Li', 1953, 1978, 'chemo', 20, 'mtx pvb', 10, 'First to cure a solid tumour with a drug, choriocarcinoma, in 1956.'],
  ['larionov', 'Leonid Larionov', 1950, 1973, 'chemo', 12, 'melph cpa', 6, 'Developed sarcolysin in the USSR.'],
  ['blokhin', 'Nikolai Blokhin', 1950, 1988, 'local', 14, 'dox', 14, 'Surgeon and founder of the Moscow cancer centre.'],
  ['kaplan', 'Henry Kaplan', 1950, 1984, 'local', 26, 'linac cobalt', 16, 'Radiologist. Brought the linear accelerator to patients with Hodgkin lymphoma.'],
  ['leksell', 'Lars Leksell', 1950, 1974, 'local', 20, 'gamma', 14, 'Neurosurgeon. Inventor of the Gamma Knife.'],
  ['frei', 'Emil Frei III', 1955, 1997, 'chemo', 22, 'vamp arac', 20, 'Co-designer of combination chemotherapy.'],
  ['freir', 'Emil J Freireich', 1955, 2012, 'chemo', 22, 'vamp arac', 20, 'Co-designer of VAMP and pioneer of platelet transfusion.'],
  ['holland', 'James Holland', 1953, 2010, 'comp', 16, 'vamp rct arac', 16, 'Built the cooperative trial groups.'],
  ['thomas', 'E. Donnall Thomas', 1955, 1990, 'immuno', 28, 'bmt', 22, 'Father of bone marrow transplantation. Nobel Prize 1990.'],
  ['fisherb', 'Bernard Fisher', 1957, 2001, 'local', 22, 'lump cmf tam', 20, 'Surgeon. Proved with randomised trials that breast cancer needs less surgery and more systemic treatment.'],
  ['pinkel', 'Donald Pinkel', 1960, 1994, 'chemo', 22, 'total', 18, 'First director of St. Jude. Set out to cure childhood leukaemia.'],
  ['rosenb', 'Barnett Rosenberg', 1961, 1997, 'chemo', 20, 'cis carbo', 12, 'Biophysicist. Discovered the effect of cisplatin.'],
  ['wall', 'Monroe Wall and Mansukh Wani', 1960, 1998, 'chemo', 20, 'taxol folfox', 14, 'Isolated paclitaxel and camptothecin.'],
  ['rowley', 'Janet Rowley', 1962, 2010, 'bio', 24, 'ph oncog atra', 18, 'Showed that the Philadelphia chromosome is an exchange between two chromosomes.'],
  ['devita', 'Vincent DeVita', 1963, 2015, 'chemo', 22, 'mopp chop', 20, 'Led MOPP and later the National Cancer Institute.'],
  ['bonad', 'Gianni Bonadonna', 1962, 2005, 'chemo', 24, 'abvd cmf dox', 18, 'Author of ABVD and of adjuvant CMF.'],
  ['veron', 'Umberto Veronesi', 1960, 2014, 'local', 22, 'lump', 18, 'Surgeon. Introduced breast-conserving surgery.'],
  ['folk', 'Judah Folkman', 1965, 2007, 'bio', 22, 'angio bev', 20, 'Surgeon. Founded the field of tumour angiogenesis.'],
  ['houns', 'Godfrey Hounsfield', 1964, 1986, 'diag', 28, 'ct mri', 20, 'Engineer. Built the first clinical CT scanner. Nobel Prize 1979.'],
  ['knud', 'Alfred Knudson', 1966, 2010, 'bio', 20, 'twohit brca', 18, 'Geneticist. Author of the two-hit hypothesis.'],
  ['milst', 'César Milstein', 1963, 2000, 'immuno', 26, 'mab ritux', 22, 'Co-inventor of monoclonal antibodies. Nobel Prize 1984.'],
  ['einh', 'Lawrence Einhorn', 1973, 2024, 'chemo', 20, 'pvb cis', 18, 'Made spread testicular cancer curable.'],
  ['jordan', 'V. Craig Jordan', 1972, 2023, 'chemo', 22, 'tam ai_br', 16, 'Turned tamoxifen into a targeted treatment and a preventive one.'],
  ['zur', 'Harald zur Hausen', 1970, 2010, 'prev', 28, 'hpv hpvvax', 20, 'Found that papillomavirus causes cervical cancer. Nobel Prize 2008.'],
  ['varmus', 'Harold Varmus', 1972, 2024, 'bio', 24, 'oncog egfr tcga', 28, 'Co-discovered cellular oncogenes. Nobel Prize 1989.'],
  ['weinb', 'Robert Weinberg', 1975, 2024, 'bio', 26, 'ras hall metbio', 28, 'Isolated the first human oncogene. Co-author of the Hallmarks.'],
  ['wangz', 'Wang Zhen-yi', 1978, 2010, 'chemo', 20, 'atra', 14, 'Introduced tretinoin differentiation therapy.'],
  ['king', 'Mary-Claire King', 1976, 2024, 'bio', 24, 'brca', 24, 'Mapped BRCA1.'],
  ['srosen', 'Steven Rosenberg', 1976, 2024, 'immuno', 25, 'til car ctla', 26, 'Surgeon. Pioneer of cell therapy for cancer.'],
  ['levy', 'Ronald Levy', 1977, 2024, 'immuno', 20, 'ritux mab', 22, 'Showed that antibodies can treat lymphoma.'],
  ['volg', 'Bert Vogelstein', 1980, 2024, 'bio', 26, 'twohit liqbx tcga', 28, 'Traced the sequence of mutations in bowel cancer.'],
  ['slamon', 'Dennis Slamon', 1983, 2024, 'target', 24, 'her2 trast cdk', 22, 'Linked HER2 to breast cancer and to its treatment.'],
  ['druker', 'Brian Druker', 1988, 2024, 'target', 26, 'imat', 22, 'Led imatinib from the laboratory to patients.'],
  ['allison', 'James Allison', 1985, 2024, 'immuno', 28, 'ctla pd1bio', 26, 'Founder of checkpoint therapy. Nobel Prize 2018.'],
  ['honjo', 'Tasuku Honjo', 1984, 2024, 'immuno', 28, 'pd1bio pd1', 26, 'Discovered PD-1. Nobel Prize 2018.'],
  ['june', 'Carl June', 1990, 2024, 'immuno', 26, 'car solid', 26, 'Led the first successful CAR-T treatments.'],
  ['kariko', 'Katalin Karikó', 1990, 2024, 'immuno', 22, 'mrna neoag', 10, 'Made mRNA usable as a medicine. Nobel Prize 2023. Undervalued for decades, so easy to recruit early.'],
  ['swanton', 'Charles Swanton', 2005, 2024, 'bio', 24, 'clonal evomap', 24, 'Maps how lung tumours evolve.'],
  ['doudna', 'Jennifer Doudna', 2008, 2024, 'comp', 24, 'crispr', 34, 'Co-inventor of CRISPR gene editing. Nobel Prize 2020.'],
].map(a => ({ id: a[0], n: a[1], from: a[2], to: a[3], cat: a[4], b: a[5], sig: a[6].split(' '), rep: a[7], d: a[8] }));

G.fictFirst = 'Amara Mateo Ingrid Kenji Leila Tomasz Priya Oluwaseun Mei Rafael Sofia Dmitri Aylin Nikhil Hana Lucía Emeka Freja Arman Thandiwe Joon Beatriz Samir Elif Noor Viktor Yara Anouk Kofi Linh'.split(' ');
G.fictLast = 'Okonjo-Reyes Halvorsen Tanaka-Mbeki Vasquez-Lind Banerji-Holt Kowalczuk-Adeyemi Lindqvist-Rao Moreau-Sato Petrenko-Diaz Nakamura-Osei Castellan Iyer-Brandt Zhao-Fontaine Achterberg Dlamini-Cruz Eriksen-Patel Haddad-Novak Ferreira-Kim Oyelaran-Vos Solberg-Chandra Tamm-Oliveira Wierzbicka-Noor'.split(' ');
G.fictNote = {
  bio: ['Models how tumours evolve under treatment', 'Studies why some metastases sleep for years'], diag: ['Builds sensors that count single tumour cells', 'Reads methylation patterns in blood'],
  local: ['Shapes ultra-fast radiation beams', 'Combines surgical robots with live imaging'], chemo: ['Rethinks old cytotoxics as precise payloads', 'Finds the lowest dose that still controls a tumour'],
  target: ['Designs degraders for proteins without pockets', 'Searches for traps that evolution cannot leave'], immuno: ['Programs T cells inside the body', 'Teaches immune cells to enter solid tumours'],
  prev: ['Runs vaccine trials for people at high inherited risk', 'Works on prevention in low-income regions'], comp: ['Builds validated digital twins of patients', 'Leads a robotic laboratory'],
};
}
