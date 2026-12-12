function buildStructuredNcertChapters(classNum, subject, bookTitle, officialUrl = 'https://ncert.nic.in/textbook.php', pdfUrl = '') {
  const cls = Number(classNum) || 10;
  const sub = String(subject || 'General').trim();

  const templates = {
    Polity: [
      {
        title: 'Chapter 1: Constitutional Foundations & Preamble',
        summary: `Philosophical framework of the Indian Constitution, Constituent Assembly debates, and the Preamble (Class ${cls} Polity).`,
        keyPoints: [
          'Preamble declares India as Sovereign, Socialist, Secular, Democratic, Republic with Justice, Liberty, Equality, and Fraternity.',
          'Basic Structure Doctrine (Kesavananda Bharati v. State of Kerala, 1973) limits Parliament’s amending power under Article 368.',
          'Constituent Assembly adopted the Constitution on 26 November 1949; it came into force on 26 January 1950.',
          'Separation of powers & checks and balances across Legislature, Executive, and Independent Judiciary.'
        ],
        examFocus: 'UPSC Prelims & Boards frequently test the sequence of words in the Preamble and 42nd Amendment additions (Socialist, Secular, Integrity).'
      },
      {
        title: 'Chapter 2: Fundamental Rights, Duties & DPSPs',
        summary: 'Enforceable Fundamental Rights (Part III, Arts 12–35), Directive Principles (Part IV, Arts 36–51), and Fundamental Duties (Art 51A).',
        keyPoints: [
          'Six Fundamental Rights: Equality (14–18), Freedom (19–22), Against Exploitation (23–24), Religion (25–28), Cultural & Educational (29–30), Constitutional Remedies (32).',
          'Article 32 empowers the Supreme Court to issue 5 writs: Habeas Corpus, Mandamus, Prohibition, Certiorari, and Quo Warranto.',
          '42nd Amendment (1976) added 10 Fundamental Duties on Swaran Singh Committee recommendation; 86th Amendment (2002) added the 11th duty (Art 51A(k)).',
          'Minerva Mills (1980) established harmonious balance between Fundamental Rights and Directive Principles.'
        ],
        examFocus: 'Distinguish justiciable Rights (Part III) from non-justiciable DPSPs (Part IV) and match each writ to its exact legal purpose.'
      },
      {
        title: 'Chapter 3: Parliament, Executive & Judiciary',
        summary: 'Structure and legislative powers of Lok Sabha & Rajya Sabha, Union Executive, and Supreme Court jurisdiction.',
        keyPoints: [
          'Union Executive comprises President, Vice-President, Prime Minister, Council of Ministers, and Attorney General (Art 76).',
          'Money Bill (Article 110) can only be introduced in Lok Sabha with prior Presidential recommendation; Speaker certifies it.',
          'Rajya Sabha enjoys special powers under Article 249 (State List legislation) and Article 312 (All India Services).',
          'Supreme Court exercises Original (Art 131), Writ (Art 32), Appellate, and Advisory (Art 143) jurisdictions.'
        ],
        examFocus: 'Compare Money Bill vs. Financial Bill vs. Ordinary Bill and Joint Sitting (Article 108) applicability.'
      },
      {
        title: 'Chapter 4: Federalism & Local Self-Government',
        summary: 'Centre-State relations, Seventh Schedule distribution of powers, and 73rd/74th Constitutional Amendments.',
        keyPoints: [
          'Seventh Schedule divides powers into Union List (Defence, Foreign Affairs), State List (Police, Public Health), and Concurrent List (Education, Forests).',
          '73rd Amendment Act (1992) added Part IX & 11th Schedule (29 subjects) for Panchayati Raj Institutions.',
          '74th Amendment Act (1992) added Part IXA & 12th Schedule (18 subjects) for Urban Local Bodies.',
          'Mandatory provisions: 5-year regular elections, 1/3rd reservation for women, State Election Commission, and State Finance Commission.'
        ],
        examFocus: 'Know which subjects moved from State List to Concurrent List via the 42nd Amendment (Education, Forests, Weights & Measures).'
      }
    ],
    History: [
      {
        title: 'Chapter 1: Harappan Civilization & Early States',
        summary: `Indus Valley urban planning, Vedic transition, 16 Mahajanapadas, and Mauryan Empire (Class ${cls} History).`,
        keyPoints: [
          'Harappan cities (Mohenjo-daro, Harappa, Dholavira, Lothal) featured grid streets, covered brick drains, Great Bath, and standardized weights.',
          'Transition from Early Vedic pastoralism to Later Vedic settled agriculture and 16 Mahajanapadas (Magadha emerged supreme).',
          'Mauryan administration under Chandragupta Maurya & Ashoka; Ashokan Dhamma rock/pillar edicts deciphered by James Prinsep (1837).',
          'Kautilya’s Arthashastra & Megasthenes’ Indica provide key administrative details.'
        ],
        examFocus: 'Match Harappan sites with unique findings (Lothal: Dockyard; Kalibangan: Ploughed field; Dholavira: Water reservoirs).'
      },
      {
        title: 'Chapter 2: Bhakti, Sufi Traditions & Mughal Polity',
        summary: 'Syncretic devotional movements, agrarian revenue systems, and regional empires of Medieval India.',
        keyPoints: [
          'Alvars (Vishnu) and Nayanars (Shiva) pioneered early Tamil Bhakti; Basavanna led Virashaiva movement in Karnataka.',
          'Nirguna Bhakti (Kabir, Guru Nanak) rejected ritual orthodoxy; Saguna Bhakti (Mirabai, Tulsidas, Surdas) emphasized personal devotion.',
          'Sufi silsilas (Chishti, Suhrawardi) promoted Khanqah hospices, Sama music, and inclusive charity.',
          'Akbar’s Zabti/Dahsala revenue system (Todar Mal), Mansabdari ranking (Zat & Sawar), and Sulh-i-Kul policy.'
        ],
        examFocus: 'Differentiate Nirguna vs. Saguna saints and understand Mansabdari Zat (personal rank) vs. Sawar (cavalry).'
      },
      {
        title: 'Chapter 3: Colonialism, 1857 Uprising & Social Reforms',
        summary: 'Economic drain under British rule, 19th-century socio-religious reform movements, and the Revolt of 1857.',
        keyPoints: [
          'Land revenue systems: Permanent Settlement (Cornwallis, 1793), Ryotwari (Munro/Read), and Mahalwari (Holt Mackenzie).',
          'Dadabhai Naoroji’s Drain of Wealth theory (Poverty and Un-British Rule in India) & R.C. Dutt’s Economic History.',
          'Reformers: Raja Ram Mohan Roy (Brahmo Samaj, Abolition of Sati 1829), Jyotiba Phule (Satyashodhak Samaj), Dayananda Saraswati (Arya Samaj).',
          '1857 Revolt centers: Delhi (Bahadur Shah II), Kanpur (Nana Saheb), Lucknow (Begum Hazrat Mahal), Jhansi (Rani Lakshmibai).'
        ],
        examFocus: 'Memorize the three colonial land revenue systems, their regions, and key social reform acts.'
      },
      {
        title: 'Chapter 4: Indian National Movement & Independence',
        summary: 'Swadeshi, Gandhian mass movements, Revolutionary trends, and Constitutional evolution up to 1947.',
        keyPoints: [
          'Partition of Bengal (1905) sparked Swadeshi & Boycott; Surat Split (1907) divided Moderates & Extremists.',
          'Gandhian milestones: Champaran (1917), Kheda & Ahmedabad Mill Strike (1918), Non-Cooperation (1920–22), Civil Disobedience/Dandi March (1930), Quit India (1942).',
          'Poona Pact (1932) between Gandhi and Ambedkar replaced separate electorates with reserved seats.',
          'Cabinet Mission (1946) led to the Constituent Assembly; Indian Independence Act (1947).'
        ],
        examFocus: 'Chronology of Congress sessions (Lahore 1929 Purna Swaraj, Karachi 1931 Fundamental Rights) is heavily tested.'
      }
    ],
    Geography: [
      {
        title: 'Chapter 1: Earth Interior, Plate Tectonics & Landforms',
        summary: `Crust-Mantle-Core structure, seismic waves, plate boundaries, and geomorphic processes (Class ${cls} Geography).`,
        keyPoints: [
          'P-waves (longitudinal) travel through solids, liquids & gases; S-waves (transverse) cannot pass through the liquid outer core.',
          'Convergent boundaries form fold mountains & trenches; divergent boundaries create mid-oceanic ridges.',
          'Endogenic forces (volcanism, earthquakes) build relief; exogenic forces (weathering, erosion, deposition) wear it down.',
          'Fluvial, glacial, aeolian, and karst landforms (meanders, oxbow lakes, moraines, barkhans, stalactites).'
        ],
        examFocus: 'Understand seismic shadow zones (105°–145° for P-waves, >105° for S-waves) and erosional vs. depositional landforms.'
      },
      {
        title: 'Chapter 2: Indian Physiography, Soils & River Systems',
        summary: 'Himalayas, Indo-Gangetic Plains, Peninsular Plateau, Indian Soils, and Drainage Basins.',
        keyPoints: [
          'Himalayan rivers (Indus, Ganga, Brahmaputra) are perennial & antecedent; Peninsular rivers (Godavari, Krishna, Narmada) are mostly seasonal.',
          'Narmada & Tapi flow westward through rift valleys into the Arabian Sea forming estuaries, not deltas.',
          'Soil types: Alluvial (most fertile, Khadar vs Bhangar), Black/Regur (cotton, self-ploughing), Red (iron oxide), Laterite (intense leaching).',
          'Western Ghats are higher and continuous than the dissected Eastern Ghats.'
        ],
        examFocus: 'Distinguish east-flowing deltaic rivers from west-flowing estuarine rivers and Khadar vs. Bhangar.'
      },
      {
        title: 'Chapter 3: Climate, Indian Monsoon & Natural Vegetation',
        summary: 'Atmospheric circulation, ITCZ shift, El Nino/La Nina, Western Disturbances, and Indian biomes.',
        keyPoints: [
          'Southwest Monsoon arrives in two branches (Arabian Sea & Bay of Bengal) driven by differential heating & northward shift of ITCZ.',
          'Retreating Monsoon (Oct–Nov) brings heavy rainfall to the Coromandel Coast (Tamil Nadu).',
          'Western Disturbances (Mediterranean origin) bring winter rain vital for Rabi wheat in NW India.',
          'Forest types: Tropical Evergreen (>200 cm rain), Tropical Deciduous (most widespread, 70–200 cm), Thorn (<70 cm), Mangrove/Littoral.'
        ],
        examFocus: 'Know why Tamil Nadu receives winter rain and why Tropical Deciduous forests cover the largest area in India.'
      },
      {
        title: 'Chapter 4: Agriculture, Minerals & Sustainable Resources',
        summary: 'Cropping seasons, mineral belts, energy resources, and population/transport patterns.',
        keyPoints: [
          'Cropping seasons: Kharif (June–Oct: Rice, Cotton, Bajra), Rabi (Oct–Apr: Wheat, Mustard, Gram), Zaid (Summer: Watermelon, Cucumber).',
          'Chotanagpur Plateau is the mineral heartland (coal, iron ore, mica); Bombay High & Assam lead petroleum.',
          'Solar (Rajasthan/Gujarat) & wind corridors drive India’s non-fossil renewable transition.',
          'Golden Quadrilateral & Dedicated Freight Corridors connect major economic hubs.'
        ],
        examFocus: 'Classify Kharif vs. Rabi crops and identify major coal/iron-ore belts.'
      }
    ],
    Economy: [
      {
        title: 'Chapter 1: National Income, GDP & Growth Indicators',
        summary: `GDP, GNP, NDP, NNP, Real vs. Nominal GDP, and Circular Flow of Income (Class ${cls} Economy).`,
        keyPoints: [
          'GDP = Total market value of final goods & services produced within domestic territory in a financial year.',
          'GNP = GDP + Net Factor Income from Abroad (NFIA); NNP = GNP - Depreciation.',
          'Real GDP uses constant base-year prices (adjusted for inflation); Nominal GDP uses current market prices.',
          'Three methods of GDP calculation: Value Added (Product), Income, and Expenditure (C + I + G + X - M).'
        ],
        examFocus: 'Remember GDP Deflator = (Nominal GDP / Real GDP) × 100 and exclude intermediate goods to avoid double counting.'
      },
      {
        title: 'Chapter 2: Money, Banking & Monetary Policy (RBI)',
        summary: 'Functions of money, money supply measures (M1–M4), RBI tools, and inflation targeting.',
        keyPoints: [
          'High-powered money (M0) = Currency with public + Bank reserves with RBI.',
          'Quantitative RBI tools: Repo Rate, Reverse Repo/SDF, CRR, SLR, Bank Rate, Open Market Operations (OMO).',
          'CRR is cash kept with RBI (earns no interest); SLR is liquid assets (cash/gold/G-Secs) kept by banks themselves.',
          'Monetary Policy Committee (MPC) targets CPI inflation at 4% (±2%).'
        ],
        examFocus: 'Know how raising Repo Rate or CRR contracts money supply and reins in inflation.'
      },
      {
        title: 'Chapter 3: Government Budget & Fiscal Policy',
        summary: 'Revenue vs. Capital receipts/expenditure, Fiscal Deficit, Primary Deficit, and GST framework.',
        keyPoints: [
          'Revenue Receipts (Tax + Non-Tax) neither create liabilities nor reduce assets; Capital Receipts (borrowings, disinvestment) do.',
          'Fiscal Deficit = Total Expenditure - Total Receipts (excluding borrowings).',
          'Primary Deficit = Fiscal Deficit - Interest Payments (shows current year borrowing need excluding past debt interest).',
          'GST (101st Constitutional Amendment) subsumed multiple indirect taxes into a destination-based VAT.'
        ],
        examFocus: 'Master the difference between Revenue Deficit, Fiscal Deficit, and Primary Deficit.'
      },
      {
        title: 'Chapter 4: Indian Economic Reforms, Poverty & External Sector',
        summary: '1991 LPG reforms, Balance of Payments, Exchange Rate, and Human Capital indicators.',
        keyPoints: [
          '1991 Reforms: Liberalization (end of License Raj), Privatization (disinvestment), Globalization (tariff reduction).',
          'Balance of Payments (BoP) = Current Account (Trade in goods/services, remittances) + Capital Account (FDI, FPI, ECB).',
          'FDI represents long-term physical/equity investment with management control; FPI is short-term financial market investment.',
          'Human Development Index (UNDP) combines Life Expectancy, Education, and Per Capita Income (GNI PPP).'
        ],
        examFocus: 'Identify which items fall under Current Account vs. Capital Account of BoP.'
      }
    ],
    Physics: [
      {
        title: 'Chapter 1: Units, Kinematics & Laws of Motion',
        summary: `Dimensional analysis, projectile motion, Newton’s laws, friction, and circular dynamics (Class ${cls} Physics).`,
        keyPoints: [
          'Dimensions check equation homogeneity; e.g., [Force] = [M L T^-2], [Energy] = [M L^2 T^-2].',
          'Projectile motion: horizontal velocity u cosθ stays constant; maximum range at θ = 45° (R = u^2/g).',
          'Newton’s Second Law: F = dp/dt; Impulse J = ∫F dt = Δp.',
          'Limiting static friction fs(max) = μs N; banking of roads reduces tyre wear at v = √(rg tanθ).'
        ],
        examFocus: 'Draw Free-Body Diagrams (FBD) first and resolve forces along and perpendicular to the incline.'
      },
      {
        title: 'Chapter 2: Work, Energy, Rotation & Gravitation',
        summary: 'Work-Energy Theorem, Moment of Inertia, Angular Momentum, Kepler’s Laws, and Escape Velocity.',
        keyPoints: [
          'Work-Energy Theorem: W_net = ΔK. Total mechanical energy is conserved when only conservative forces act.',
          'Parallel Axis Theorem: I = I_cm + Md^2; Perpendicular Axis Theorem (planar): I_z = I_x + I_y.',
          'Rolling acceleration on incline: a = g sinθ / (1 + I/MR^2). Solid sphere beats hollow sphere.',
          'Orbital velocity v_o = √(GM/r); Escape velocity v_e = √(2GM/R) = √2 v_o (≈ 11.2 km/s on Earth).'
        ],
        examFocus: 'Remember g varies with depth d as g(1 - d/R) and height h as g(1 - 2h/R) for h << R.'
      },
      {
        title: 'Chapter 3: Thermodynamics, Waves & Electrostatics',
        summary: 'First & Second Laws of Thermodynamics, SHM/Waves, Gauss Law, and Capacitors.',
        keyPoints: [
          'First Law: ΔQ = ΔU + ΔW; Carnot efficiency η = 1 - T_2/T_1 (depends only on source/sink Kelvin temps).',
          'Standing waves: fundamental frequency of open organ pipe = v/2L; closed pipe = v/4L (only odd harmonics).',
          'Gauss Law: Φ = ∮E·dA = q_enclosed / ε_0.',
          'Parallel-plate capacitor C = ε_0 A / d; dielectric slab of constant K increases capacitance to K·C.'
        ],
        examFocus: 'Watch Kelvin conversion in Carnot questions and odd/all harmonics in organ pipes.'
      },
      {
        title: 'Chapter 4: Current Electricity, Magnetism, Optics & Modern Physics',
        summary: 'Kirchhoff laws, EMI, Wave Optics (YDSE), Photoelectric Effect, and Nuclear Binding Energy.',
        keyPoints: [
          'Wheatstone bridge balanced condition: R_1/R_2 = R_3/R_4 (zero galvanometer current).',
          'Faraday Law: ε = -dΦ/dt; Lenz Law enforces conservation of energy.',
          'YDSE fringe width β = λD/d; interference redistribution conserves total energy.',
          'Einstein photoelectric equation: K_max = hν - φ_0; de Broglie wavelength λ = h/p.'
        ],
        examFocus: 'Photoelectric K_max depends linearly on frequency ν (not intensity), while photocurrent depends on intensity.'
      }
    ],
    Chemistry: [
      {
        title: 'Chapter 1: Atomic Structure, Periodicity & Bonding',
        summary: `Quantum numbers, periodic trends, VSEPR shapes, and Molecular Orbital Theory (Class ${cls} Chemistry).`,
        keyPoints: [
          'Four quantum numbers (n, l, m_l, m_s); Pauli Exclusion states no two electrons share all 4 quantum numbers.',
          'Atomic radius decreases across a period and increases down a group; half-filled/fully-filled subshells raise Ionization Enthalpy (e.g., N > O).',
          'VSEPR: lone pair-lone pair > lone pair-bond pair > bond pair-bond pair repulsion (NH3: 107°, H2O: 104.5°).',
          'MOT bond order = (N_b - N_a)/2; O2 is paramagnetic due to two unpaired electrons in π* orbitals.'
        ],
        examFocus: 'Memorize anomalous IE trends (Be > B, N > O) and MOT paramagnetism of O2 and B2.'
      },
      {
        title: 'Chapter 2: Thermodynamics, Equilibrium & Electrochemistry',
        summary: 'Gibbs free energy, Le Chatelier principle, pH/Buffers, and Nernst Equation.',
        keyPoints: [
          'Spontaneity: ΔG = ΔH - TΔS < 0; at equilibrium ΔG = 0 and ΔG° = -RT ln K.',
          'Le Chatelier: increasing pressure shifts equilibrium toward fewer gas moles; temperature alone changes K_eq.',
          'Buffer pH (Henderson-Hasselbalch): pH = pKa + log([Salt]/[Acid]).',
          'Nernst Equation at 298 K: E_cell = E°_cell - (0.059/n) log Q.'
        ],
        examFocus: 'Never forget that equilibrium constant K depends ONLY on temperature, not pressure or catalyst.'
      },
      {
        title: 'Chapter 3: Organic Mechanisms & Hydrocarbons',
        summary: 'Electronic effects, Carbocation stability, SN1 vs SN2, and Electrophilic Aromatic Substitution.',
        keyPoints: [
          'Carbocation stability: 3° > 2° > 1° > CH3+ (hyperconjugation + inductive effect); resonance stabilizes allylic/benzylic ions.',
          'SN1 is 2-step via planar carbocation (racemization, favored by 3° & polar protic solvents); SN2 is 1-step backside attack (inversion, favored by 1° & polar aprotic solvents).',
          'Markovnikov rule: H+ adds to the alkene carbon with more hydrogens to form the more stable carbocation.',
          'Ortho/para directors (-OH, -NH2, -R) activate benzene ring; meta directors (-NO2, -CHO, -COOH) deactivate it.'
        ],
        examFocus: 'Compare SN1 vs SN2 stereochemistry, rate law, and solvent preference.'
      },
      {
        title: 'Chapter 4: Coordination Compounds & Biomolecules',
        summary: 'Crystal Field Theory, IUPAC naming, Carbohydrates, Proteins, and Nucleic Acids.',
        keyPoints: [
          'Strong-field ligands (CN-, CO, en) cause pairing (low-spin); weak-field ligands (I-, Br-, Cl-, F-) give high-spin complexes.',
          'Chelate effect (polydentate ligands like EDTA, en) dramatically increases complex stability.',
          'Peptide bond (-CONH-) links amino acids; denaturation disrupts secondary/tertiary protein structure without breaking primary peptide bonds.',
          'DNA has deoxyribose & A-T (2 H-bonds), G-C (3 H-bonds); RNA has ribose & Uracil instead of Thymine.'
        ],
        examFocus: 'Practice spectrochemical series order and magnetic moment μ = √(n(n+2)) BM.'
      }
    ],
    Biology: [
      {
        title: 'Chapter 1: Cell Structure, Biomolecules & Cell Cycle',
        summary: `Prokaryotic vs Eukaryotic organelles, enzyme kinetics, Mitosis, and Meiosis (Class ${cls} Biology).`,
        keyPoints: [
          'Fluid Mosaic Model (Singer & Nicolson): phospholipid bilayer with integral/peripheral proteins allowing lateral movement.',
          'Mitochondria & Chloroplasts are semi-autonomous organelles with 70S ribosomes and circular DNA.',
          'Meiosis Prophase I substages: Leptotene, Zygotene (synapsis), Pachytene (crossing over via recombinase), Diplotene (chiasmata), Diakinesis.',
          'Enzymes lower activation energy without altering ΔG of reaction; competitive inhibitors increase Km without changing Vmax.'
        ],
        examFocus: 'Pachytene crossing over and S-phase DNA replication (2C → 4C while chromosome number 2n stays constant) are top NEET questions.'
      },
      {
        title: 'Chapter 2: Plant Physiology (Photosynthesis & Respiration)',
        summary: 'C3 vs C4 pathways, Photophosphorylation, Glycolysis, Krebs Cycle, and Plant Growth Regulators.',
        keyPoints: [
          'Light reactions occur in thylakoid membranes (PS II splits H2O, releasing O2); Calvin cycle occurs in stroma via RuBisCO.',
          'C4 plants (Maize, Sugarcane) show Kranz anatomy and PEPcase in mesophyll cells, avoiding photorespiration.',
          'Glycolysis (cytoplasm) produces 2 Pyruvate, 2 ATP (net), 2 NADH; Krebs cycle occurs in mitochondrial matrix.',
          'PGRs: Auxin (apical dominance), Gibberellin (bolting), Cytokinin (delays senescence), ABA (stress hormone, stomatal closure), Ethylene (fruit ripening).'
        ],
        examFocus: 'Contrast C3 vs C4 CO2-fixation enzymes and exact ATP/NADPH cost (18 ATP, 12 NADPH per glucose in C3).'
      },
      {
        title: 'Chapter 3: Human Physiology & Immunity',
        summary: 'Breathing/Oxygen dissociation, Cardiac cycle, Nephron counter-current, Neural impulse & Endocrine glands.',
        keyPoints: [
          'Oxygen-hemoglobin dissociation curve is sigmoid; Bohr effect shifts it right at high pCO2 / H+ / temperature.',
          'Cardiac output = Stroke volume (~70 mL) × Heart rate (~72/min) ≈ 5 L/min; SA node is the natural pacemaker.',
          'Counter-current mechanism between Loop of Henle & Vasa Recta concentrates urine up to 1200 mOsmol/L.',
          'Anterior pituitary secretes GH, TSH, ACTH, FSH, LH, Prolactin; Posterior pituitary releases Oxytocin & ADH (synthesized in hypothalamus).'
        ],
        examFocus: 'Master ECG waves (P = atrial depolarization, QRS = ventricular depolarization, T = ventricular repolarization).'
      },
      {
        title: 'Chapter 4: Genetics, Biotechnology & Ecology',
        summary: 'Mendelian laws, Molecular inheritance, PCR/rDNA tools, and Ecosystem energetics.',
        keyPoints: [
          'DNA replication is semiconservative (Meselson & Stahl); leading strand is continuous (5′→3′), lagging strand forms Okazaki fragments.',
          'Lac Operon: inducible operon; allolactose inactivates repressor allowing lacZ, lacY, lacA transcription.',
          'PCR steps: Denaturation (94°C), Annealing (50–60°C), Extension (72°C with Taq polymerase).',
          'Ecological pyramids: energy pyramid is ALWAYS upright (Lindeman’s 10% law); biomass pyramid in sea can be inverted.'
        ],
        examFocus: 'Know restriction enzyme palindromic sites (EcoRI: 5′-GAATTC-3′) and selectable markers in pBR322.'
      }
    ],
    Science: [
      {
        title: 'Chapter 1: Chemical Reactions, Acids, Bases & Metals',
        summary: `Balancing reactions, pH scale, reactivity series, and corrosion prevention (Class ${cls} Science).`,
        keyPoints: [
          'Oxidation = gain of oxygen / loss of electrons; Reduction = loss of oxygen / gain of electrons (Redox).',
          'pH < 7 is acidic, pH = 7 neutral, pH > 7 basic; tooth enamel decays below pH 5.5.',
          'Amphoteric oxides (Al2O3, ZnO) react with both acids and bases to form salt and water.',
          'Galvanization coats iron with zinc to prevent rusting even if scratched.'
        ],
        examFocus: 'Remember common indicators (Phenolphthalein turns pink in base, Methyl orange turns red in acid) and pH values.'
      },
      {
        title: 'Chapter 2: Life Processes, Control & Heredity',
        summary: 'Nutrition, respiration, human heart/kidney, reflex arc, and Mendelian traits.',
        keyPoints: [
          'Autotrophic photosynthesis: 6CO2 + 12H2O → C6H12O6 + 6O2 + 6H2O in presence of chlorophyll & sunlight.',
          'Human heart has 4 chambers preventing mixing of oxygenated and deoxygenated blood (double circulation).',
          'Reflex arc bypasses conscious brain processing via spinal cord for rapid protective response.',
          'Sex determination in humans: XX (female) and XY (male) — father’s chromosome determines child’s sex.'
        ],
        examFocus: 'Compare aerobic (38/36 ATP) vs anaerobic respiration in yeast (ethanol) and muscle cells (lactic acid).'
      },
      {
        title: 'Chapter 3: Light, Human Eye & Electricity',
        summary: 'Reflection/Refraction, lens formula, myopia/hypermetropia, Ohm’s law, and electric power.',
        keyPoints: [
          'Mirror formula: 1/f = 1/v + 1/u; Lens formula: 1/f = 1/v - 1/u; Power P = 1/f(m) in Dioptres.',
          'Myopia (nearsightedness) corrected by concave lens; Hypermetropia (farsightedness) corrected by convex lens.',
          'Ohm’s Law: V = IR; Resistance R = ρL/A; Series R_eq = R1 + R2, Parallel 1/R_eq = 1/R1 + 1/R2.',
          'Joule heating: H = I^2 R t; Electric Power P = VI = I^2 R = V^2/R.'
        ],
        examFocus: 'Apply New Cartesian Sign Convention carefully before substituting u, v, and f.'
      },
      {
        title: 'Chapter 4: Magnetic Effects & Our Environment',
        summary: 'Right-hand thumb rule, Fleming’s rules, food chains, and ozone depletion.',
        keyPoints: [
          'Maxwell’s Right-Hand Thumb Rule gives magnetic field direction around a straight current-carrying conductor.',
          'Fleming’s Left-Hand Rule gives force direction on a current-carrying wire in a magnetic field (motor).',
          'Only 10% of energy transfers to the next trophic level; toxic chemicals accumulate via biological magnification.',
          'CFCs deplete stratospheric ozone (O3), which shields Earth from harmful UV-B radiation.'
        ],
        examFocus: 'Distinguish Fleming’s Left-Hand Rule (force/motor) from Right-Hand Rule (induced current/generator).'
      }
    ],
    Mathematics: [
      {
        title: 'Chapter 1: Number Systems, Polynomials & Quadratics',
        summary: `Euclid’s division lemma, Fundamental Theorem of Arithmetic, zeros of polynomials, and quadratic discriminant (Class ${cls} Maths).`,
        keyPoints: [
          'HCF(a, b) × LCM(a, b) = a × b for any two positive integers a and b.',
          'For quadratic ax^2 + bx + c = 0: sum of roots α+β = -b/a, product αβ = c/a.',
          'Discriminant D = b^2 - 4ac: D > 0 (two distinct real roots), D = 0 (equal real roots), D < 0 (no real roots).',
          'Factor & Remainder Theorems link polynomial roots directly to linear factors.'
        ],
        examFocus: 'Check D >= 0 whenever a problem asks for real roots and verify rational/irrational root proofs.'
      },
      {
        title: 'Chapter 2: Coordinate Geometry & Trigonometry',
        summary: 'Distance & Section formulas, trigonometric identities, and heights & distances.',
        keyPoints: [
          'Distance between (x1, y1) and (x2, y2): √[(x2 - x1)^2 + (y2 - y1)^2]; Midpoint: ((x1+x2)/2, (y1+y2)/2).',
          'Fundamental identities: sin^2 θ + cos^2 θ = 1, 1 + tan^2 θ = sec^2 θ, 1 + cot^2 θ = csc^2 θ.',
          'Standard values at 0°, 30°, 45°, 60°, 90°: sin 30° = 1/2, cos 60° = 1/2, tan 45° = 1.',
          'Angle of elevation equals angle of depression for parallel horizontal sightlines.'
        ],
        examFocus: 'Sketch a right-angled triangle immediately for Heights & Distances questions.'
      },
      {
        title: 'Chapter 3: Triangles, Circles & Mensuration',
        summary: 'Thales (BPT) Theorem, Pythagoras, circle tangents, and surface areas/volumes.',
        keyPoints: [
          'Basic Proportionality Theorem (Thales): a line parallel to one side of a triangle divides the other two sides in the same ratio.',
          'Tangent to a circle is perpendicular to the radius at the point of contact; tangents from an external point are equal in length.',
          'Cylinder volume = πr^2h; Cone volume = (1/3)πr^2h; Sphere volume = (4/3)πr^3, surface area = 4πr^2.',
          'Area of sector = (θ/360°) × πr^2.'
        ],
        examFocus: 'In combined solids, add exposed curved surface areas (never subtract hidden bases) and conserve volume when recasting.'
      },
      {
        title: 'Chapter 4: Progressions, Statistics & Probability',
        summary: 'Arithmetic Progressions (AP), Mean/Median/Mode empirical relation, and classical probability.',
        keyPoints: [
          'AP nth term: a_n = a + (n-1)d; Sum of n terms: S_n = (n/2)[2a + (n-1)d] = (n/2)(a + l).',
          'Empirical relationship: 3 Median = Mode + 2 Mean.',
          'Probability P(E) = Favourable outcomes / Total equally likely outcomes; 0 ≤ P(E) ≤ 1.',
          'Complementary event: P(E) + P(not E) = 1.'
        ],
        examFocus: 'Practice coin/dice/deck sample spaces and grouped data median class identification.'
      }
    ],
    Civics: [
      {
        title: 'Chapter 1: Power Sharing & Federalism',
        summary: `Horizontal & vertical power sharing, Belgium vs Sri Lanka models, and Indian federalism (Class ${cls} Civics).`,
        keyPoints: [
          'Horizontal power sharing: Legislature, Executive, Judiciary check each other.',
          'Vertical power sharing: Union, State, and Local governments (Federalism).',
          'Linguistic states & 3-language formula strengthened Indian unity rather than weakening it.',
          '1992 Decentralization gave constitutional status to Panchayats and Municipalities.'
        ],
        examFocus: 'Contrast Belgium’s accommodation model with Sri Lanka’s majoritarianism.'
      },
      {
        title: 'Chapter 2: Democracy, Political Parties & Outcomes',
        summary: 'Electoral competition, national vs regional parties, and democratic accountability.',
        keyPoints: [
          'Democracy ensures accountable, responsive, and legitimate government through free & fair elections.',
          'Election Commission of India (Art 324) recognizes National & State parties based on vote share & seats.',
          'Anti-Defection Law (10th Schedule, 52nd Amendment) curbs MLA/MP party switching.',
          'Right to Information (RTI Act 2005) empowers citizens as watchdogs of democracy.'
        ],
        examFocus: 'Know the criteria for National Party status and functions of political parties.'
      },
      {
        title: 'Chapter 3: Gender, Caste, Religion & Social Justice',
        summary: 'Secularism, constitutional safeguards against discrimination, and women’s representation.',
        keyPoints: [
          'India follows principled secularism (no official state religion; equal respect and freedom under Arts 25–28).',
          'Equal Remuneration Act mandates equal pay for equal work regardless of gender.',
          '1/3rd seats reserved for women in Panchayats & Municipalities; Nari Shakti Vandan Adhiniyam extends this to Lok Sabha & Assemblies.',
          'Untouchability is abolished under Article 17.'
        ],
        examFocus: 'Connect constitutional Articles (15, 17, 25) to everyday social justice themes.'
      }
    ],
    English: [
      {
        title: 'Chapter 1: Reading Comprehension & Inference Skills',
        summary: `Analyzing unseen passages, author’s tone, central idea, and contextual vocabulary (Class ${cls} English).`,
        keyPoints: [
          'Skim paragraph topic sentences first to map the passage structure before reading questions.',
          'Distinguish explicit facts from author’s implied tone (analytical, satirical, objective, cautionary).',
          'Context clues (contrast words like "however", "nevertheless") reveal unfamiliar word meanings.',
          'Eliminate extreme options that go beyond the passage scope.'
        ],
        examFocus: 'Never import outside assumptions into reading comprehension answers—rely strictly on passage evidence.'
      },
      {
        title: 'Chapter 2: Grammar, Tenses, Modals & Voice',
        summary: 'Subject-verb agreement, reported speech, active/passive voice, and determiners.',
        keyPoints: [
          'Collective nouns take singular verbs when acting as a unit; "Each/Every/Neither" take singular verbs.',
          'Reported speech backshifts present tense to past tense when the reporting verb is in past tense.',
          'Passive voice converts object to subject using "be + V3 (past participle)".',
          'Conditionals: Zero (facts), First (likely future), Second (hypothetical present), Third (unreal past).'
        ],
        examFocus: 'Watch subject-verb agreement traps like "The quality of the mangoes WAS good" and "Neither A nor B".'
      },
      {
        title: 'Chapter 3: Formal Writing, Literature & Poetic Devices',
        summary: 'Formal letters, analytical paragraphs, metaphors, alliteration, irony, and prose themes.',
        keyPoints: [
          'Formal letters require Sender Address, Date, Receiver Address, Subject, Salutation, Body, and Subscription.',
          'Poetic devices: Simile (like/as), Metaphor (direct comparison), Personification, Alliteration, Oxymoron, Enjambment.',
          'Dramatic & situational irony heighten literary themes in NCERT Flamingo/First Flight texts.',
          'Analytical paragraphs synthesize chart/table data using comparative connectors.'
        ],
        examFocus: 'Identify exact poetic devices in stanza extracts and maintain formal register in writing tasks.'
      }
    ],
    Hindi: [
      {
        title: 'Chapter 1: गद्य एवं काव्य बोध (Prose & Poetry Analysis)',
        summary: `अपठित गद्यांश, काव्य सौंदर्य, भावार्थ और प्रमुख साहित्यिक विधाएँ (Class ${cls} Hindi).`,
        keyPoints: [
          'गद्यांश का शीर्षक हमेशा केंद्रीय भाव पर आधारित संक्षिप्त व सटीक होना चाहिए।',
          'काव्य सौंदर्य में भावपक्ष (रस, संदेश) और कलापक्ष (भाषा, छंद, अलंकार) दोनों का उल्लेख करें।',
          'प्रमुख गद्य विधाएँ: कहानी, निबंध, संस्मरण, रेखाचित्र, आत्मकथा और एकांकी।',
          'संदर्भ, प्रसंग और व्याख्या के क्रम में उत्तर लिखने से पूर्ण अंक मिलते हैं।'
        ],
        examFocus: 'अलंकार पहचान (उपमा, रूपक, उत्प्रेक्षा, अनुप्रास, यमक, श्लेष) और रस के स्थायी भाव याद रखें।'
      },
      {
        title: 'Chapter 2: हिंदी व्याकरण — समास, संधि, मुहावरे व वाक्य भेद',
        summary: 'रचना के आधार पर वाक्य भेद, वाच्य परिवर्तन, समास विग्रह और पद परिचय।',
        keyPoints: [
          'रचना के आधार पर वाक्य के तीन भेद: सरल वाक्य, संयुक्त वाक्य (और, किंतु, इसलिए), मिश्र वाक्य (जो, क्योंकि, जब-तब)।',
          'वाच्य के तीन भेद: कर्तृवाच्य, कर्मवाच्य और भाववाच्य।',
          'समास: अव्ययीभाव, तत्पुरुष, कर्मधारय, द्विगु, द्वंद्व और बहुव्रीहि।',
          'संधि: स्वर संधि (दीर्घ, गुण, वृद्धि, यण, अयादि), व्यंजन संधि और विसर्ग संधि।'
        ],
        examFocus: 'कर्मधारय व बहुव्रीहि समास के अंतर को विग्रह के आधार पर पहचानें।'
      },
      {
        title: 'Chapter 3: रचनात्मक लेखन (पत्र, अनुच्छेद व विज्ञापन लेखन)',
        summary: 'औपचारिक-अनौपचारिक पत्र, अनुच्छेद लेखन, संदेश और विज्ञापन प्रारूप।',
        keyPoints: [
          'औपचारिक पत्र में विषय स्पष्ट और भाषा संयत होनी चाहिए।',
          'अनुच्छेद लेखन में विषय-विस्तार एक ही अनुच्छेद में सुसंगत क्रम से लिखें।',
          'विज्ञापन लेखन बॉक्स के अंदर आकर्षक शीर्षक, विशेषताएँ और संपर्क विवरण सहित बनाएँ।',
          'शब्द-सीमा और वर्तनी की शुद्धता का विशेष ध्यान रखें।'
        ],
        examFocus: 'पत्र और विज्ञापन के मानक प्रारूप (Box, Subject, Date) का सही पालन करें।'
      }
    ]
  };

  const EXTRA_OFFICIAL_CHAPTERS = {
    Polity: [
      'Chapter 5: Election & Representation',
      'Chapter 6: Executive & Accountability',
      'Chapter 7: Judiciary & Judicial Review',
      'Chapter 8: Secularism, Citizenship & Rights',
      'Chapter 9: Challenges to Democracy & Reforms',
      'Chapter 10: Political Parties & Pressure Groups'
    ],
    History: [
      'Chapter 5: The First Cities & Early Empires',
      'Chapter 6: Thinkers, Beliefs & Cultural Buildings',
      'Chapter 7: Through the Eyes of Travellers',
      'Chapter 8: An Imperial Capital — Vijayanagara',
      'Chapter 9: Peasants, Zamindars & the Mughal State',
      'Chapter 10: Framing the Constitution'
    ],
    Geography: [
      'Chapter 5: Minerals, Energy & Manufacturing Industries',
      'Chapter 6: Lifelines of National Economy & Transport',
      'Chapter 7: Natural Vegetation, Wildlife & Conservation',
      'Chapter 8: Water Resources & Watershed Management',
      'Chapter 9: Atmospheric Circulation & Weather Systems',
      'Chapter 10: Human Settlements & Sustainable Development'
    ],
    Economy: [
      'Chapter 5: Money, Banking & Monetary Policy (RBI)',
      'Chapter 6: Government Budget & Fiscal Policy',
      'Chapter 7: Open Economy Macroeconomics & BoP',
      'Chapter 8: Indian Economy on the Eve of Independence',
      'Chapter 9: Liberalisation, Privatisation & Globalisation (1991)',
      'Chapter 10: Human Capital Formation & Rural Development'
    ],
    Physics: [
      'Chapter 5: Laws of Motion & Friction',
      'Chapter 6: Work, Energy, Power & Collisions',
      'Chapter 7: System of Particles & Rotational Motion',
      'Chapter 8: Gravitation & Satellite Motion',
      'Chapter 9: Mechanical Properties of Solids & Fluids',
      'Chapter 10: Thermal Properties & Thermodynamics',
      'Chapter 11: Oscillations & Waves',
      'Chapter 12: Electrostatics, Current & Magnetism'
    ],
    Chemistry: [
      'Chapter 5: Chemical Bonding & Molecular Structure',
      'Chapter 6: Thermodynamics & Chemical Equilibrium',
      'Chapter 7: Redox Reactions & Electrochemistry',
      'Chapter 8: s-Block, p-Block & d/f-Block Elements',
      'Chapter 9: Organic Chemistry — Basic Principles & Hydrocarbons',
      'Chapter 10: Solutions, Chemical Kinetics & Biomolecules'
    ],
    Biology: [
      'Chapter 5: Morphology & Anatomy of Flowering Plants',
      'Chapter 6: Biomolecules, Cell Cycle & Cell Division',
      'Chapter 7: Photosynthesis & Respiration in Plants',
      'Chapter 8: Human Physiology — Digestion, Breathing & Circulation',
      'Chapter 9: Neural Control, Coordination & Chemical Integration',
      'Chapter 10: Principles of Inheritance, Biotechnology & Ecology'
    ],
    Mathematics: [
      'Chapter 5: Complex Numbers & Quadratic Equations',
      'Chapter 6: Permutations, Combinations & Binomial Theorem',
      'Chapter 7: Sequences, Series & Straight Lines',
      'Chapter 8: Conic Sections & 3D Geometry',
      'Chapter 9: Limits, Derivatives & Integrals',
      'Chapter 10: Vectors, Linear Programming & Probability'
    ],
    Science: [
      'Chapter 5: Life Processes — Nutrition, Respiration & Transport',
      'Chapter 6: Control, Coordination & Reproduction',
      'Chapter 7: Heredity, Evolution & Our Environment',
      'Chapter 8: Light — Reflection, Refraction & Human Eye',
      'Chapter 9: Electricity & Magnetic Effects of Current',
      'Chapter 10: Sources of Energy & Sustainable Management'
    ],
    English: [
      'Chapter 4: Reading Comprehension & Inference Skills',
      'Chapter 5: Precis, Note-Making & Summary Writing',
      'Chapter 6: Flamingo / First Flight Prose Deep Dive',
      'Chapter 7: Vistas / Footprints Without Feet Themes',
      'Chapter 8: Advanced Vocabulary, Idioms & Editing'
    ],
    Hindi: [
      'Chapter 4: क्षितिज / आरोह — गद्य खंड प्रमुख पाठ',
      'Chapter 5: क्षितिज / आरोह — काव्य खंड प्रमुख कविताएँ',
      'Chapter 6: कृतिका / वितान — पूरक पाठ्यपुस्तक विश्लेषण',
      'Chapter 7: शब्द-भंडार, पर्यायवाची, विलोम एवं मुहावरे',
      'Chapter 8: निबंध, प्रतिवेदन एवं कार्यालयी हिंदी'
    ]
  };

  const baseTemplates = templates[sub] || templates.Polity.map((item, idx) => ({
    title: `Chapter ${idx + 1}: Core Concepts of Class ${cls} ${sub}`,
    summary: `Structured NCERT overview and exam-ready takeaways for Class ${cls} ${sub} (${bookTitle || sub}).`,
    keyPoints: item.keyPoints,
    examFocus: `Focus on NCERT definitions, in-text examples, and practice Easy → Medium → Hard tests for Class ${cls} ${sub}.`
  }));

  const extraTitles = EXTRA_OFFICIAL_CHAPTERS[sub] || [];
  const extraChapters = extraTitles.map((t, i) => ({
    title: t,
    summary: `Official NCERT Class ${cls} ${sub} curriculum unit: ${t.replace(/^Chapter \d+:\s*/, '')}.`,
    keyPoints: [
      `Core NCERT syllabus definitions, diagrams, and formulas for ${t}.`,
      `Exam-oriented NCERT summary aligned with CBSE Class ${cls} & competitive assessments.`
    ],
    examFocus: `Practice Easy, Medium, and Hard chapter tests after reviewing ${t} on ncert.nic.in.`
  }));

  const chosen = [...baseTemplates, ...extraChapters];
  const codeMatch = String(officialUrl || '').match(/\?([a-z0-9]+)=/i);
  const bookCode = codeMatch ? codeMatch[1] : '';

  return chosen.map((ch, idx) => {
    const startPage = idx * 16 + 1;
    const endPage = (idx + 1) * 16;
    const mid = Math.ceil(ch.keyPoints.length / 2);
    const firstHalf = ch.keyPoints.slice(0, mid);
    const secondHalf = ch.keyPoints.slice(mid);
    const focusText = ch.examFocus || `Official NCERT Curriculum Reference: ${officialUrl}${pdfUrl ? ' • PDF Linked' : ''}`;
    const chPad = String(idx + 1).padStart(2, '0');
    const chapterPdfUrl = bookCode ? `https://ncert.nic.in/textbook/pdf/${bookCode}${chPad}.pdf` : (pdfUrl || '');
    const officialChapterUrl = bookCode ? `https://ncert.nic.in/textbook.php?${bookCode}=${idx + 1}-${chosen.length}` : (officialUrl || 'https://ncert.nic.in/textbook.php');

    const bookPages = [
      {
        pageNumber: 1,
        sectionTitle: `${ch.title} — Overview & Foundations`,
        paragraphs: [
          ch.summary,
          `In NCERT Class ${cls} ${sub}, this unit builds the conceptual bedrock required for both Board examinations and competitive assessments (UPSC, JEE, NEET). Read each highlighted principle carefully before moving to the next page.`,
          ...firstHalf
        ],
        boxTitle: 'NCERT Learning Objective',
        boxText: `Understand the foundational terminology and primary mechanisms of ${ch.title}.`
      },
      {
        pageNumber: 2,
        sectionTitle: 'Core Concepts & Analytical Takeaways',
        paragraphs: [
          ...secondHalf,
          'When revising this section, connect each rule or historical milestone with its cause, boundary conditions, and standard NCERT examples.'
        ],
        boxTitle: 'Remember for Exams',
        boxText: focusText
      },
      {
        pageNumber: 3,
        sectionTitle: 'Chapter Summary & Self-Check',
        paragraphs: [
          `Quick Recap: ${ch.summary}`,
          `You have completed all core study points for Chapter ${idx + 1}. Next, switch to the Chapter Test tab and benchmark yourself across Easy, Medium, and Hard levels — your score is saved automatically to your Profile Progress Report.`
        ],
        boxTitle: 'Next Step',
        boxText: 'Attempt Easy (Foundation) → Medium (Conceptual) → Hard (Exam Pro) to earn 100% chapter mastery.'
      }
    ];

    return {
      number: idx + 1,
      title: ch.title,
      pages: `${startPage} - ${endPage}`,
      summary: ch.summary,
      content: ch.keyPoints,
      examFocus: focusText,
      chapterPdfUrl,
      officialChapterUrl,
      bookPages
    };
  });
}

function getChapterTestQuestions(classNum, subject, chapter, level) {
  const cls = Number(classNum) || 10;
  const sub = String(subject || 'Polity').trim();
  const lvl = ['easy', 'medium', 'hard'].includes(String(level).toLowerCase()) ? String(level).toLowerCase() : 'easy';

  const bank = {
    Polity: {
      easy: [
        { q: 'Which part of the Indian Constitution is described as its "Identity Card" or "Philosophy"?', opts: ['Fundamental Duties', 'The Preamble', 'Schedule VIII', 'Emergency Provisions'], ans: 1, exp: 'N.A. Palkhivala called the Preamble the Identity Card of the Constitution; it summarizes India as Sovereign, Socialist, Secular, Democratic Republic.' },
        { q: 'Which Article guarantees the Right to Constitutional Remedies ("Heart & Soul" of the Constitution)?', opts: ['Article 14', 'Article 21', 'Article 32', 'Article 44'], ans: 2, exp: 'Dr. B.R. Ambedkar called Article 32 the Heart and Soul of the Constitution because citizens can move the Supreme Court directly via writs.' },
        { q: 'How many lists exist in the Seventh Schedule dividing Union and State legislative powers?', opts: ['Two Lists', 'Three Lists (Union, State, Concurrent)', 'Four Lists', 'Five Lists'], ans: 1, exp: 'The Seventh Schedule divides legislative subjects into Union List, State List, and Concurrent List.' },
        { q: 'On which date was the Constitution of India adopted by the Constituent Assembly?', opts: ['15 August 1947', '26 November 1949', '26 January 1950', '2 October 1948'], ans: 1, exp: 'The Constitution was adopted on 26 November 1949 and came fully into force on 26 January 1950.' },
        { q: 'Which Article of the Indian Constitution abolishes Untouchability?', opts: ['Article 15', 'Article 16', 'Article 17', 'Article 18'], ans: 2, exp: 'Article 17 abolishes untouchability and forbids its practice in any form.' }
      ],
      medium: [
        { q: 'Which Constitutional Amendment Act added the 10 Fundamental Duties to Part IVA of the Constitution?', opts: ['24th Amendment Act', '42nd Amendment Act (1976)', '44th Amendment Act (1978)', '73rd Amendment Act (1992)'], ans: 1, exp: 'Based on the Swaran Singh Committee, the 42nd Amendment Act 1976 added Part IVA (Article 51A) with 10 Fundamental Duties.' },
        { q: 'In case of a conflict between a Central Law and a State Law on a Concurrent List subject, which law generally prevails?', opts: ['State Law always', 'Central Law (unless State Law got Presidential assent)', 'High Court decides', 'Governor decides'], ans: 1, exp: 'Under Article 254, Parliamentary law prevails on Concurrent subjects unless the State law received Presidential assent.' },
        { q: 'Who certifies whether a Bill introduced in Parliament is a Money Bill under Article 110?', opts: ['President of India', 'Finance Minister', 'Speaker of the Lok Sabha', 'Chairman of Rajya Sabha'], ans: 2, exp: 'The Speaker of the Lok Sabha has final authority to certify a Money Bill under Article 110(3).' },
        { q: 'Which writ is issued by a higher court to a lower court to prevent it from exceeding its jurisdiction?', opts: ['Habeas Corpus', 'Prohibition', 'Quo Warranto', 'Mandamus'], ans: 1, exp: 'Prohibition directs an inferior court or tribunal to stop proceedings outside its jurisdiction.' },
        { q: 'Which Amendment moved Education and Forests from the State List to the Concurrent List?', opts: ['42nd Amendment', '44th Amendment', '52nd Amendment', '86th Amendment'], ans: 0, exp: 'The 42nd Constitutional Amendment Act (1976) transferred 5 subjects including Education and Forests to the Concurrent List.' }
      ],
      hard: [
        { q: 'Consider statements on Basic Structure Doctrine: (1) It was propounded in Golaknath Case. (2) Judicial Review & Federalism are part of Basic Structure. Which is correct?', opts: ['1 only', '2 only', 'Both 1 and 2', 'Neither 1 nor 2'], ans: 1, exp: 'Basic Structure Doctrine was propounded in Kesavananda Bharati v. State of Kerala (1973), NOT Golaknath (1967).' },
        { q: 'Which judgment established the "Golden Triangle" linking Articles 14, 19, and 21 with fairness?', opts: ['A.K. Gopalan (1950)', 'Maneka Gandhi v. Union of India (1978)', 'S.R. Bommai (1994)', 'Indra Sawhney (1992)'], ans: 1, exp: 'Maneka Gandhi (1978) held that any law depriving liberty under Art 21 must also pass Art 14 & Art 19 reasonableness tests.' },
        { q: 'Under the 73rd Amendment, which of the following is a MANDATORY provision for States?', opts: ['Reservation for OBCs in Panchayats', 'One-third reservation for women & 5-year State Finance Commission', 'Giving MPs voting rights in Gram Sabha', 'Direct election of District Chairperson'], ans: 1, exp: 'One-third seats for women (Art 243D) and a 5-year State Finance Commission (Art 243I) are compulsory provisions.' },
        { q: 'A Joint Sitting of Parliament under Article 108 CANNOT be summoned for which type of Bill?', opts: ['Ordinary Bill', 'Financial Bill Category I', 'Constitutional Amendment Bill (Art 368)', 'Banking Regulation Bill'], ans: 2, exp: 'Under Article 368, each House must pass a Constitutional Amendment Bill separately; there is no provision for a joint sitting.' },
        { q: 'Which Article empowers Rajya Sabha to pass a resolution enabling Parliament to legislate on a State List subject in national interest?', opts: ['Article 248', 'Article 249', 'Article 252', 'Article 312'], ans: 1, exp: 'Article 249 allows Rajya Sabha (by 2/3rd majority of members present and voting) to empower Parliament to make laws on a State List matter.' }
      ]
    },
    History: {
      easy: [
        { q: 'Which Harappan site is famous for its ancient brick dockyard?', opts: ['Mohenjo-daro', 'Lothal', 'Kalibangan', 'Banawali'], ans: 1, exp: 'Lothal in Gujarat had a well-engineered tidal brick dockyard connected to the Sabarmati/Bhogava river system.' },
        { q: 'Who deciphered the Ashokan Brahmi and Kharosthi scripts in 1837?', opts: ['Alexander Cunningham', 'James Prinsep', 'John Marshall', 'Mortimer Wheeler'], ans: 1, exp: 'James Prinsep, an officer of the East India Company Mint, deciphered Brahmi and Kharosthi in 1837.' },
        { q: 'Who founded the Brahmo Samaj in 1828 to reform social and religious practices?', opts: ['Swami Vivekananda', 'Raja Ram Mohan Roy', 'Dayananda Saraswati', 'Ishwar Chandra Vidyasagar'], ans: 1, exp: 'Raja Ram Mohan Roy founded the Brahmo Samaj in Calcutta in 1828 and campaigned against Sati.' },
        { q: 'In which year did Mahatma Gandhi launch the Dandi Salt March?', opts: ['1920', '1928', '1930', '1942'], ans: 2, exp: 'Gandhiji began the Salt March from Sabarmati Ashram to Dandi in March 1930, launching the Civil Disobedience Movement.' },
        { q: 'Who authored the ancient treatise "Arthashastra" on statecraft and economy?', opts: ['Megasthenes', 'Kautilya (Chanakya)', 'Banabhatta', 'Kalidasa'], ans: 1, exp: 'Kautilya (Chanakya), advisor to Chandragupta Maurya, authored the Arthashastra.' }
      ],
      medium: [
        { q: 'Which Mughal revenue system under Akbar fixed land tax based on a 10-year average of crop yields?', opts: ['Iqtadari', 'Dahsala (Zabti) System', 'Ryotwari', 'Permanent Settlement'], ans: 1, exp: 'Raja Todar Mal introduced the Dahsala system, assessing average produce and prices over 10 years.' },
        { q: 'The Poona Pact (1932) was signed between Mahatma Gandhi and Dr. B.R. Ambedkar regarding:', opts: ['Separate electorates vs. reserved seats for Depressed Classes', 'Partition of Bengal', 'Salt Tax abolition', 'Quit India launch'], ans: 0, exp: 'The Poona Pact replaced the Communal Award’s separate electorates with increased reserved seats in provincial legislatures.' },
        { q: 'Who wrote "Poverty and Un-British Rule in India", articulating the Drain of Wealth theory?', opts: ['Gopal Krishna Gokhale', 'Dadabhai Naoroji', 'R.C. Dutt', 'Bal Gangadhar Tilak'], ans: 1, exp: 'Dadabhai Naoroji, the Grand Old Man of India, explained how British rule drained Indian wealth.' },
        { q: 'At which Congress session (1929) was the resolution for "Purna Swaraj" (Complete Independence) passed?', opts: ['Calcutta Session', 'Lahore Session', 'Karachi Session', 'Lucknow Session'], ans: 1, exp: 'Under Jawaharlal Nehru’s presidency, the Lahore Session (Dec 1929) declared Purna Swaraj.' },
        { q: 'In Mansabdari administration, what did the term "Sawar" indicate?', opts: ['Personal salary rank', 'Number of cavalrymen a Mansabdar had to maintain', 'Land revenue collector', 'Royal court poet'], ans: 1, exp: 'Zat denoted personal rank and salary, whereas Sawar denoted the cavalry contingent maintained.' }
      ],
      hard: [
        { q: 'Consider Harappan sites: (1) Dholavira had unique water reservoirs & 3-part town division. (2) Kalibangan yielded ploughed fields. Which is correct?', opts: ['1 only', '2 only', 'Both 1 and 2', 'Neither 1 nor 2'], ans: 2, exp: 'Both statements are accurate NCERT facts: Dholavira (Rann of Kutch) had 3 divisions & reservoirs, while Kalibangan showed early ploughed furrows.' },
        { q: 'Which pair of 1857 Revolt leaders and centres is INCORRECTLY matched?', opts: ['Kanpur — Nana Saheb', 'Lucknow — Begum Hazrat Mahal', 'Bihar (Arrah) — Kunwar Singh', 'Jhansi — Tantia Tope'], ans: 3, exp: 'Rani Lakshmibai led Jhansi; Tantia Tope assisted Nana Saheb in Kanpur and later joined Rani Lakshmibai in Gwalior.' },
        { q: 'Why did the Cabinet Mission Plan (1946) reject the demand for a sovereign Pakistan?', opts: ['Due to British support for Quit India', 'A separate Pakistan would not solve the communal minority problem and would disrupt communications & defence', 'Congress had zero seats', 'World War II was still ongoing'], ans: 1, exp: 'The Cabinet Mission noted that large non-Muslim minorities would remain in Pakistan and partition would fracture defence and rail/postal networks.' },
        { q: 'Which Bhakti saint belonged to the Virashaiva tradition of 12th-century Karnataka?', opts: ['Basavanna', 'Kabir', 'Chaitanya Mahaprabhu', 'Tukaram'], ans: 0, exp: 'Basavanna led the Virashaiva/Lingayat movement in Karnataka, challenging caste and ritual orthodoxy.' },
        { q: 'Which Act first introduced separate electorates for Muslims in British India?', opts: ['Indian Councils Act 1892', 'Indian Councils Act 1909 (Morley-Minto)', 'Government of India Act 1919', 'Government of India Act 1935'], ans: 1, exp: 'The Morley-Minto Reforms (1909) legally introduced separate electorates for Muslims.' }
      ]
    },
    Geography: {
      easy: [
        { q: 'Which seismic waves CANNOT pass through the liquid outer core of the Earth?', opts: ['P-waves', 'S-waves', 'Surface waves only', 'Sound waves'], ans: 1, exp: 'S-waves (transverse shear waves) require rigidity and cannot travel through liquids.' },
        { q: 'Which Indian soil is also known as "Regur Soil" and is ideal for cotton cultivation?', opts: ['Alluvial Soil', 'Black Soil', 'Laterite Soil', 'Red Soil'], ans: 1, exp: 'Black (Regur) soil retains moisture and develops deep cracks in summer, aiding aeration for cotton.' },
        { q: 'Which two major peninsular rivers flow westward into the Arabian Sea through rift valleys?', opts: ['Godavari and Krishna', 'Narmada and Tapi', 'Mahanadi and Kaveri', 'Ganga and Yamuna'], ans: 1, exp: 'Narmada and Tapi flow westwards in rift valleys and form estuaries instead of deltas.' },
        { q: 'Which type of natural vegetation covers the largest area in India?', opts: ['Tropical Evergreen Forests', 'Tropical Deciduous (Monsoon) Forests', 'Alpine Forests', 'Mangrove Forests'], ans: 1, exp: 'Tropical Deciduous Forests (70–200 cm rainfall) are the most widespread forest biome in India.' },
        { q: 'Which cropping season in India begins with the onset of the Southwest Monsoon in June?', opts: ['Rabi', 'Kharif', 'Zaid', 'Winter'], ans: 1, exp: 'Kharif crops (rice, maize, cotton, bajra) are sown with monsoon onset in June–July.' }
      ],
      medium: [
        { q: 'Why does the Coromandel Coast (Tamil Nadu) receive significant rainfall during October–December?', opts: ['Southwest Monsoon Arabian branch', 'Retreating Northeast Monsoon picking moisture over Bay of Bengal', 'Western Disturbances', 'Orographic lift from Aravallis'], ans: 1, exp: 'Northeast trade winds pick up moisture over the Bay of Bengal and strike the Tamil Nadu coast.' },
        { q: 'What is the difference between Khadar and Bhangar alluvial soils?', opts: ['Khadar is older; Bhangar is newer', 'Khadar is newer, more fertile flood-plain alluvium; Bhangar is older terrace alluvium with Kankar', 'Both are volcanic', 'Bhangar is coastal sand'], ans: 1, exp: 'Khadar is renewed annually by floods and is finer/more fertile than older Bhangar.' },
        { q: 'Which wind system brings winter rainfall beneficial to Rabi wheat crops in Punjab and Haryana?', opts: ['Loo', 'Western Disturbances', 'Southwest Monsoon', 'Kalbaisakhi'], ans: 1, exp: 'Extratropical cyclones originating over the Mediterranean Sea (Western Disturbances) bring winter rain to NW India.' },
        { q: 'Which plateau in India is known as the mineral heartland for coal, iron ore, and mica?', opts: ['Malwa Plateau', 'Chotanagpur Plateau', 'Deccan Trap', 'Shillong Plateau'], ans: 1, exp: 'Chotanagpur Plateau (Jharkhand, Odisha, West Bengal belt) holds rich Gondwana coal and iron-ore reserves.' },
        { q: 'Which boundary type creates mid-oceanic ridges through seafloor spreading?', opts: ['Convergent boundary', 'Divergent boundary', 'Transform boundary', 'Subduction zone'], ans: 1, exp: 'At divergent boundaries, plates pull apart and magma wells up to form new oceanic crust.' }
      ],
      hard: [
        { q: 'Consider statements about seismic shadow zones: (1) S-wave shadow zone covers 105° to 105° across the opposite side. (2) P-wave shadow zone lies between 105° and 145°. Which is correct?', opts: ['1 only', '2 only', 'Both 1 and 2', 'Neither 1 nor 2'], ans: 2, exp: 'S-waves disappear beyond 105° due to the liquid outer core; P-waves refract inside the core creating a 105°–145° shadow band.' },
        { q: 'During an El Nino year, what typically happens to the Indian Southwest Monsoon?', opts: ['Becomes stronger than normal', 'Weakens due to warm Eastern Pacific waters shifting Walker circulation', 'Remains unaffected', 'Brings snow to Kerala'], ans: 1, exp: 'El Nino warms the eastern equatorial Pacific, weakening the pressure gradient and suppressing Indian monsoon rainfall.' },
        { q: 'Why are Laterite soils rich in iron and aluminium oxides yet poor in nitrogen and humus?', opts: ['Formed by glaciers', 'Intense leaching under high temperature and heavy rainfall washes away silica and bases', 'Zero rainfall', 'Volcanic ash'], ans: 1, exp: 'High tropical heat and heavy seasonal rain cause intense leaching and rapid bacterial breakdown of humus.' },
        { q: 'Which statement correctly compares Western Ghats and Eastern Ghats?', opts: ['Eastern Ghats are higher and continuous', 'Western Ghats are higher (avg 900–1600 m), continuous, and cause heavy orographic rainfall', 'Both have identical elevation', 'Western Ghats are older fold mountains'], ans: 1, exp: 'Western Ghats form a continuous escarpment blocking SW Monsoon winds, whereas Eastern Ghats are lower and dissected by rivers.' },
        { q: 'Which river is known as the "Dakshina Ganga" and forms the largest Peninsular drainage basin?', opts: ['Krishna', 'Kaveri', 'Godavari', 'Mahanadi'], ans: 2, exp: 'Godavari is the longest Peninsular river (~1,465 km) and is called Dakshina Ganga.' }
      ]
    },
    Economy: {
      easy: [
        { q: 'What is the full form of GDP?', opts: ['Gross Domestic Product', 'General Development Plan', 'Gross Debt Ratio', 'Global Domestic Price'], ans: 0, exp: 'GDP stands for Gross Domestic Product — total value of final goods and services produced within domestic territory.' },
        { q: 'Which institution is the central bank and monetary authority of India?', opts: ['SBI', 'SEBI', 'Reserve Bank of India (RBI)', 'NABARD'], ans: 2, exp: 'RBI regulates currency, banking, and monetary policy in India.' },
        { q: 'Which tax was introduced by the 101st Constitutional Amendment Act in India?', opts: ['Income Tax', 'Goods and Services Tax (GST)', 'Wealth Tax', 'Corporate Tax'], ans: 1, exp: 'GST unified multiple indirect taxes across India as a destination-based consumption tax.' },
        { q: 'What does "Real GDP" adjust for compared to "Nominal GDP"?', opts: ['Population growth', 'Inflation (measured at constant base-year prices)', 'Exports only', 'Exchange rate'], ans: 1, exp: 'Real GDP uses base-year constant prices so price inflation does not distort real output growth.' },
        { q: 'Which formula gives Net National Product (NNP) from Gross National Product (GNP)?', opts: ['GNP + Depreciation', 'GNP - Depreciation', 'GDP + Taxes', 'GDP - Exports'], ans: 1, exp: 'Subtracting depreciation (consumption of fixed capital) from Gross converts it to Net.' }
      ],
      medium: [
        { q: 'How is Primary Deficit calculated from Fiscal Deficit?', opts: ['Fiscal Deficit + Interest Payments', 'Fiscal Deficit - Interest Payments', 'Revenue Deficit - Capital Expenditure', 'Total Borrowing + Grants'], ans: 1, exp: 'Primary Deficit = Fiscal Deficit - Interest Payments on past debt.' },
        { q: 'If RBI raises the Repo Rate and CRR, what is the immediate effect on market liquidity?', opts: ['Liquidity increases', 'Liquidity tightens/decreases to curb inflation', 'Taxes automatically rise', 'Exports double'], ans: 1, exp: 'Higher Repo and CRR make bank borrowing costlier and lock more reserves, reducing money supply.' },
        { q: 'What is the difference between CRR and SLR?', opts: ['CRR is kept with RBI as cash; SLR is maintained by banks themselves in liquid assets', 'Both are kept with SEBI', 'SLR earns no return', 'CRR is optional'], ans: 0, exp: 'Cash Reserve Ratio (CRR) is held with RBI; Statutory Liquidity Ratio (SLR) is held by banks in cash, gold, or G-Secs.' },
        { q: 'Which of the following is a Capital Receipt rather than a Revenue Receipt in the Union Budget?', opts: ['Income Tax collection', 'GST revenue', 'Disinvestment proceeds & market borrowings', 'Dividends from PSUs'], ans: 2, exp: 'Disinvestment reduces government assets and borrowings create liabilities, making both Capital Receipts.' },
        { q: 'What is the inflation target band mandated for the Monetary Policy Committee (MPC) in India?', opts: ['2% (±1%)', '4% CPI (±2%)', '6% WPI (±1%)', '8% (±2%)'], ans: 1, exp: 'India’s flexible inflation targeting framework sets CPI inflation at 4% with a ±2% tolerance band (2%–6%).' }
      ],
      hard: [
        { q: 'In Balance of Payments (BoP), which item belongs to the Capital Account rather than the Current Account?', opts: ['Merchandise exports', 'Remittances from NRIs', 'Foreign Direct Investment (FDI) & External Commercial Borrowings', 'Software service exports'], ans: 2, exp: 'Goods, services, and transfers (remittances) belong to Current Account; FDI, FPI, and loans belong to Capital Account.' },
        { q: 'If Nominal GDP is ₹240 lakh crore and Real GDP is ₹200 lakh crore, what is the GDP Deflator?', opts: ['83.3', '120', '40', '140'], ans: 1, exp: 'GDP Deflator = (Nominal GDP / Real GDP) × 100 = (240 / 200) × 100 = 120.' },
        { q: 'Which statement correctly distinguishes FDI from FPI?', opts: ['FPI gives management control', 'FDI is long-term equity/physical investment with lasting management interest; FPI is short-term financial investment', 'Both are identical', 'FDI is banned in India'], ans: 1, exp: 'FDI involves >=10% equity/long-term operational stake, whereas FPI targets liquid financial securities.' },
        { q: 'Why are intermediate goods excluded from GDP calculation?', opts: ['They have no value', 'To prevent double counting of value already embedded in final goods', 'They are imported', 'Only services count'], ans: 1, exp: 'Counting both raw inputs and final products would inflate GDP artificially.' },
        { q: 'Which three dimensions form the UNDP Human Development Index (HDI)?', opts: ['GDP, Defence, Exports', 'Health (Life Expectancy), Education (Mean/Expected Schooling), Standard of Living (GNI per capita PPP)', 'Inflation, Fiscal Deficit, Forex', 'Population, Land area, Literacy'], ans: 1, exp: 'HDI combines a long and healthy life, access to knowledge, and a decent standard of living.' }
      ]
    },
    Physics: {
      easy: [
        { q: 'What is the SI unit of Impulse?', opts: ['kg·m/s²', 'N·s (or kg·m/s)', 'Joule', 'Watt'], ans: 1, exp: 'Impulse = Force × time = change in momentum, so its SI unit is N·s or kg·m/s.' },
        { q: 'In projectile motion (ignoring air resistance), which quantity remains constant throughout the flight?', opts: ['Vertical velocity', 'Horizontal component of velocity', 'Kinetic energy', 'Speed'], ans: 1, exp: 'Since gravitational acceleration acts strictly vertically downward (ax = 0), horizontal velocity u cosθ remains constant.' },
        { q: 'Which law explains why passengers lurch forward when a moving bus stops suddenly?', opts: ['Newton First Law (Inertia)', 'Newton Third Law', 'Pascal Law', 'Hooke Law'], ans: 0, exp: 'Inertia of motion keeps the upper body moving forward while the feet stop with the bus floor.' },
        { q: 'At what launch angle θ is the horizontal range of a projectile maximum (on level ground)?', opts: ['30°', '45°', '60°', '90°'], ans: 1, exp: 'Range R = u² sin(2θ)/g, which maximizes when sin(2θ) = 1, i.e., θ = 45°.' },
        { q: 'What is the approximate escape velocity from Earth’s surface?', opts: ['7.9 km/s', '11.2 km/s', '9.8 km/s', '15.6 km/s'], ans: 1, exp: 'v_e = √(2gR) ≈ 11.2 km/s for Earth.' }
      ],
      medium: [
        { q: 'If the radius of Earth shrinks by 1% while mass stays constant, how does g at the surface change?', opts: ['Decreases by 2%', 'Increases by 2%', 'Increases by 1%', 'Unchanged'], ans: 1, exp: 'g = GM/R². Taking fractional change: Δg/g = -2(ΔR/R) = -2(-1%) = +2% increase.' },
        { q: 'A solid sphere and a hollow sphere of identical mass & radius roll down an incline without slipping. Which reaches the bottom first?', opts: ['Hollow sphere', 'Solid sphere', 'Both together', 'Depends on mass'], ans: 1, exp: 'Solid sphere has smaller I = (2/5)MR² vs (2/3)MR², giving higher linear acceleration a = g sinθ / (1 + I/MR²).' },
        { q: 'In Young Double Slit Experiment, if slit separation d is halved and screen distance D is doubled, fringe width β becomes:', opts: ['2 times', '4 times', 'Half', 'Same'], ans: 1, exp: 'Fringe width β = λD/d. Doubling D and halving d multiplies β by 2 / (1/2) = 4.' },
        { q: 'What is the efficiency of a Carnot engine operating between 600 K and 300 K?', opts: ['25%', '50%', '75%', '100%'], ans: 1, exp: 'η = 1 - T_2/T_1 = 1 - 300/600 = 0.5 = 50%.' },
        { q: 'When a dielectric slab (K > 1) is inserted between plates of an isolated charged capacitor, its capacitance:', opts: ['Decreases by K', 'Increases K times', 'Stays constant', 'Becomes zero'], ans: 1, exp: 'C = K ε_0 A / d, so capacitance increases by factor K.' }
      ],
      hard: [
        { q: 'Two identical satellites orbit Earth at radii R and 4R. What is the ratio of their orbital speeds v1 : v2?', opts: ['1 : 2', '2 : 1', '4 : 1', '1 : 4'], ans: 1, exp: 'Orbital velocity v = √(GM/r). So v1/v2 = √(4R/R) = 2 : 1.' },
        { q: 'In the photoelectric effect, doubling the frequency of incident light above threshold causes stopping potential Vs to:', opts: ['Exactly double', 'Increase by MORE than double', 'Stay same', 'Become half'], ans: 1, exp: 'eVs = hν - φ. Vs(2ν) = (2hν - φ)/e = 2Vs(ν) + φ/e > 2Vs(ν).' },
        { q: 'A soap bubble of radius R is blown from a soap solution of surface tension T. The excess pressure inside is:', opts: ['2T/R', '4T/R', 'T/R', '8T/R'], ans: 1, exp: 'A soap bubble has TWO free surfaces (inner and outer), so excess pressure ΔP = 4T/R.' },
        { q: 'In a closed organ pipe of length L, which harmonics are present?', opts: ['All harmonics', 'Only odd harmonics (1, 3, 5...)', 'Only even harmonics', 'None'], ans: 1, exp: 'Boundary conditions (node at closed end, antinode at open end) permit only odd multiples of v/4L.' },
        { q: 'Lenz’s Law is a direct consequence of the law of conservation of:', opts: ['Charge', 'Energy', 'Angular momentum', 'Mass'], ans: 1, exp: 'Induced EMF opposes the change producing it so mechanical work must be done to generate electrical energy.' }
      ]
    },
    Chemistry: {
      easy: [
        { q: 'Which rule states that no two electrons in an atom can have the same set of four quantum numbers?', opts: ['Hund’s Rule', 'Pauli Exclusion Principle', 'Aufbau Principle', 'Heisenberg Principle'], ans: 1, exp: 'Pauli Exclusion Principle limits each orbital to at most 2 electrons with opposite spins.' },
        { q: 'What is the bond angle in a methane (CH4) molecule with sp3 hybridization?', opts: ['90°', '109.5°', '120°', '180°'], ans: 1, exp: 'CH4 has tetrahedral geometry with 109.5° bond angles.' },
        { q: 'What is the pH of a neutral aqueous solution at 25°C?', opts: ['0', '7', '14', '5.5'], ans: 1, exp: 'At 25°C, [H+] = 10^-7 M, giving pH = 7.' },
        { q: 'Which gas is evolved when an active metal like Zinc reacts with dilute HCl?', opts: ['Oxygen', 'Hydrogen', 'Nitrogen', 'Chlorine'], ans: 1, exp: 'Zn + 2HCl → ZnCl2 + H2↑.' },
        { q: 'Which base is present in RNA but NOT in DNA?', opts: ['Adenine', 'Guanine', 'Uracil', 'Cytosine'], ans: 2, exp: 'RNA contains Uracil instead of Thymine.' }
      ],
      medium: [
        { q: 'Why is the first ionization enthalpy of Nitrogen higher than that of Oxygen?', opts: ['Nitrogen has larger radius', 'Nitrogen has a stable half-filled 2p3 configuration', 'Oxygen is a metal', 'Nuclear charge of N is higher'], ans: 1, exp: 'Half-filled 2p3 subshell in N has extra exchange stability compared to 2p4 in O.' },
        { q: 'Which condition guarantees that a chemical reaction is spontaneous at constant T and P?', opts: ['ΔH > 0', 'ΔG < 0', 'ΔS < 0', 'ΔG > 0'], ans: 1, exp: 'Gibbs free energy change ΔG = ΔH - TΔS must be negative for spontaneity.' },
        { q: 'What is the correct stability order of carbocations?', opts: ['1° > 2° > 3°', '3° > 2° > 1° > CH3+', 'CH3+ > 1° > 2°', '2° > 3° > 1°'], ans: 1, exp: 'More alkyl groups stabilize positive charge via +I inductive effect and hyperconjugation.' },
        { q: 'Why does H2O have a much higher boiling point than H2S?', opts: ['Higher molar mass', 'Strong intermolecular Hydrogen Bonding in H2O', 'Ionic bonding', 'Smaller dipole'], ans: 1, exp: 'Oxygen’s high electronegativity enables strong intermolecular H-bonds in water.' },
        { q: 'Which factor alone changes the value of the equilibrium constant K_eq?', opts: ['Pressure', 'Catalyst', 'Temperature', 'Concentration'], ans: 2, exp: 'Equilibrium constant K_eq depends strictly on temperature.' }
      ],
      hard: [
        { q: 'According to Molecular Orbital Theory (MOT), why is O2 paramagnetic?', opts: ['It has a triple bond', 'It has two unpaired electrons in degenerate π*2p antibonding orbitals', 'All electrons are paired', 'It lacks σ orbitals'], ans: 1, exp: 'O2 has 16 electrons leaving 2 unpaired electrons in π*2px and π*2py orbitals.' },
        { q: 'Which statement accurately describes an SN2 nucleophilic substitution reaction?', opts: ['Proceeds via planar carbocation', 'Single-step concerted backside attack causing Walden inversion (rate = k[R-X][Nu-])', 'Favored by 3° halides', 'Gives racemic mixture'], ans: 1, exp: 'SN2 is bimolecular, 1-step, shows inversion of configuration, and is fastest for methyl/1° substrates.' },
        { q: 'Which group is an ortho/para-directing ring ACTIVATOR in electrophilic aromatic substitution?', opts: ['-NO2', '-COOH', '-NH2 / -OH', '-CN'], ans: 2, exp: 'Lone-pair resonance donation (+M) from -NH2 or -OH increases electron density at ortho and para positions.' },
        { q: 'In an acidic buffer (CH3COOH + CH3COONa), if [Salt] = [Acid], then pH equals:', opts: ['7', 'pKa', '14 - pKa', '0'], ans: 1, exp: 'By Henderson-Hasselbalch: pH = pKa + log(1) = pKa.' },
        { q: 'What happens to protein structure during denaturation (e.g., boiling egg white)?', opts: ['Primary peptide bonds break', 'Secondary and tertiary structures unfold while primary sequence remains intact', 'DNA replicates', 'Amino acids turn into lipids'], ans: 1, exp: 'Denaturation disrupts H-bonds and disulfide/hydrophobic folds, leaving the primary peptide chain intact.' }
      ]
    },
    Biology: {
      easy: [
        { q: 'Which cell organelles are semi-autonomous because they possess their own circular DNA and 70S ribosomes?', opts: ['Golgi & Lysosome', 'Mitochondria & Chloroplasts', 'Ribosome & Vacuole', 'Centriole & ER'], ans: 1, exp: 'Mitochondria and chloroplasts have their own circular DNA and 70S ribosomes.' },
        { q: 'Which enzyme catalyzes carbon fixation in the Calvin Cycle (C3 pathway)?', opts: ['Amylase', 'RuBisCO', 'Lipase', 'Catalase'], ans: 1, exp: 'RuBisCO is the most abundant enzyme on Earth and fixes CO2 in the stroma.' },
        { q: 'Which structure acts as the natural pacemaker of the human heart?', opts: ['AV Node', 'SA Node (Sino-atrial node)', 'Bundle of His', 'Purkinje fibres'], ans: 1, exp: 'The SA node in the right atrium initiates rhythmic action potentials (~70–75/min).' },
        { q: 'Which plant hormone is primarily responsible for fruit ripening?', opts: ['Auxin', 'Ethylene', 'Gibberellin', 'Cytokinin'], ans: 1, exp: 'Ethylene is a gaseous PGR that accelerates fruit ripening and senescence.' },
        { q: 'In an ecosystem, which ecological pyramid is ALWAYS upright?', opts: ['Pyramid of Biomass', 'Pyramid of Numbers', 'Pyramid of Energy', 'All pyramids'], ans: 2, exp: 'Energy always decreases at higher trophic levels (Lindeman’s 10% law), so the energy pyramid is never inverted.' }
      ],
      medium: [
        { q: 'During which substage of Meiosis Prophase I does crossing over occur?', opts: ['Leptotene', 'Zygotene', 'Pachytene', 'Diakinesis'], ans: 2, exp: 'Recombination nodules mediate crossing over between non-sister chromatids during Pachytene.' },
        { q: 'What special leaf anatomy allows C4 plants (e.g., Maize, Sugarcane) to minimize photorespiration?', opts: ['Spongy mesophyll only', 'Kranz anatomy (bundle sheath + mesophyll)', 'Aerenchyma', 'Absence of stomata'], ans: 1, exp: 'Kranz anatomy concentrates CO2 around RuBisCO in bundle sheath cells, suppressing oxygenase activity.' },
        { q: 'What does the QRS complex in a standard human ECG represent?', opts: ['Atrial depolarization', 'Ventricular depolarization', 'Ventricular repolarization', 'SA node pause'], ans: 1, exp: 'P = atrial depolarization, QRS = ventricular depolarization, T = ventricular repolarization.' },
        { q: 'In the Lac Operon, which molecule acts as the inducer by binding and inactivating the repressor?', opts: ['Glucose', 'Allolactose (lactose isomer)', 'RNA Polymerase', 'tryptophan'], ans: 1, exp: 'Allolactose binds the lac repressor, freeing the operator for transcription.' },
        { q: 'Which thermostable DNA polymerase is used in PCR?', opts: ['DNA Ligase', 'Taq Polymerase (from Thermus aquaticus)', 'Reverse Transcriptase', 'Helicase'], ans: 1, exp: 'Taq polymerase survives the 94°C denaturation step of PCR.' }
      ],
      hard: [
        { q: 'If a diploid cell (2n) has 2C DNA content in G1 phase, what are its chromosome number and DNA content after S phase?', opts: ['4n and 4C', '2n and 4C', 'n and 2C', '2n and 2C'], ans: 1, exp: 'During S-phase, DNA duplicates (2C → 4C), while chromosome number (centromere count) stays 2n.' },
        { q: 'How many ATP and NADPH molecules are required to fix 6 CO2 into 1 glucose molecule in the C3 cycle?', opts: ['12 ATP, 12 NADPH', '18 ATP, 12 NADPH', '30 ATP, 12 NADPH', '6 ATP, 6 NADPH'], ans: 1, exp: 'Each CO2 needs 3 ATP and 2 NADPH, so 6 CO2 require 18 ATP and 12 NADPH.' },
        { q: 'Which factor shifts the Oxygen-Hemoglobin dissociation curve to the RIGHT (Bohr effect)?', opts: ['Low pCO2 and high pH', 'High pCO2, high H+ (low pH), and high temperature', 'Fetal hemoglobin', 'Carbon monoxide'], ans: 1, exp: 'Metabolically active tissues have high CO2, low pH, and higher temperature, promoting O2 unloading (right shift).' },
        { q: 'Which two hormones are synthesized in the hypothalamus and stored/released by the posterior pituitary?', opts: ['GH and TSH', 'Oxytocin and ADH (Vasopressin)', 'FSH and LH', 'Prolactin and ACTH'], ans: 1, exp: 'Hypothalamic neurosecretory cells synthesize Oxytocin and ADH and transport them axonally to the neurohypophysis.' },
        { q: 'Why does the counter-current mechanism between Loop of Henle and Vasa Recta help concentrate urine?', opts: ['It dilutes medullary osmolarity', 'It maintains an increasing osmolarity gradient from 300 to 1200 mOsmol/L in the renal medulla', 'It blocks ADH', 'It stops filtration'], ans: 1, exp: 'The medullary osmolarity gradient allows water reabsorption from the collecting duct under ADH.' }
      ]
    }
  };

  // Provide tailored questions for Science, Mathematics, Civics, English, Hindi or fall back cleanly
  const extraBanks = {
    Science: {
      easy: [
        { q: 'What is the pH of a neutral solution like pure water at 25°C?', opts: ['0', '5', '7', '14'], ans: 2, exp: 'Pure water has pH = 7 (neither acidic nor basic).' },
        { q: 'Which lens is used to correct Myopia (nearsightedness)?', opts: ['Convex lens', 'Concave lens', 'Cylindrical lens', 'Plane glass'], ans: 1, exp: 'A diverging concave lens shifts the focused image back onto the retina.' },
        { q: 'Which gas is produced during photosynthesis and released through stomata?', opts: ['Carbon dioxide', 'Oxygen', 'Nitrogen', 'Methane'], ans: 1, exp: 'Photolysis of water releases O2 as a byproduct.' },
        { q: 'What is the SI unit of Electric Power?', opts: ['Joule', 'Watt', 'Volt', 'Ohm'], ans: 1, exp: 'Electric power P = VI is measured in Watts (J/s).' },
        { q: 'How many chambers does a normal human heart have?', opts: ['Two', 'Three', 'Four', 'Five'], ans: 2, exp: 'Four chambers (2 atria, 2 ventricles) prevent mixing of oxygenated and deoxygenated blood.' }
      ],
      medium: [
        { q: 'What are Amphoteric oxides? Give an NCERT example.', opts: ['Oxides reacting only with acids', 'Oxides reacting with BOTH acids and bases (e.g., Al2O3, ZnO)', 'Neutral gases', 'Pure metals'], ans: 1, exp: 'Al2O3 and ZnO react with both HCl and NaOH to yield salt and water.' },
        { q: 'If two resistors of 6 Ω each are connected in parallel, what is their equivalent resistance?', opts: ['12 Ω', '3 Ω', '6 Ω', '1 Ω'], ans: 1, exp: '1/R_eq = 1/6 + 1/6 = 2/6 ⇒ R_eq = 3 Ω.' },
        { q: 'Which part of the central nervous system controls quick involuntary reflex actions?', opts: ['Cerebrum', 'Spinal Cord', 'Cerebellum', 'Pituitary'], ans: 1, exp: 'Reflex arcs connect sensory and motor neurons directly via the spinal cord.' },
        { q: 'Why is iron galvanized with a thin layer of Zinc?', opts: ['To increase weight', 'Zinc protects iron from rusting sacrificially even if scratched', 'To make it magnetic', 'To reduce conductivity'], ans: 1, exp: 'Zinc is more reactive than iron, preventing oxidation of iron.' },
        { q: 'Which rule gives the direction of force on a current-carrying conductor in a magnetic field?', opts: ['Ohm’s Law', 'Fleming’s Left-Hand Rule', 'Snell’s Law', 'Boyle’s Law'], ans: 1, exp: 'Fleming’s Left-Hand Rule relates Magnetic Field (Forefinger), Current (Middle finger), and Force/Motion (Thumb).' }
      ],
      hard: [
        { q: 'If 1000 J of solar energy is captured by plants, how much energy reaches a tertiary consumer (3rd step up) by the 10% law?', opts: ['100 J', '10 J', '1 J', '0.1 J'], ans: 2, exp: 'Producers (1000 J) → Primary consumers (100 J) → Secondary (10 J) → Tertiary consumers (1 J).' },
        { q: 'An electric bulb rated 220 V, 100 W is operated at 110 V. What power will it consume?', opts: ['100 W', '50 W', '25 W', '200 W'], ans: 2, exp: 'Resistance R = V²/P is constant, so P ∝ V². Halving voltage reduces power to 1/4th = 25 W.' },
        { q: 'Why does anaerobic respiration in human muscle cells during heavy exercise cause cramps?', opts: ['Ethanol builds up', 'Pyruvate converts to Lactic Acid in absence of sufficient O2', 'Glucose turns to starch', 'Heart stops'], ans: 1, exp: 'Accumulation of lactic acid in muscle fibres causes fatigue and cramps.' },
        { q: 'A convex lens of focal length +20 cm has what optical power?', opts: ['+2 D', '+5 D', '-5 D', '+0.5 D'], ans: 1, exp: 'Power P = 1 / f(in meters) = 1 / 0.20 = +5 Dioptres.' },
        { q: 'Why are CFCs harmful to the upper atmosphere?', opts: ['They cool oceans', 'They release chlorine radicals that destroy stratospheric Ozone (O3)', 'They increase oxygen', 'They cause earthquakes'], ans: 1, exp: 'Stratospheric ozone depletion allows harmful UV-B radiation to reach Earth.' }
      ]
    },
    Mathematics: {
      easy: [
        { q: 'If HCF(a, b) = 6 and LCM(a, b) = 72, what is the product a × b?', opts: ['78', '432', '12', '360'], ans: 1, exp: 'HCF × LCM = a × b = 6 × 72 = 432.' },
        { q: 'What is the value of sin² 30° + cos² 30°?', opts: ['0', '1/2', '1', '√3/2'], ans: 2, exp: 'By fundamental identity, sin² θ + cos² θ = 1 for every angle θ.' },
        { q: 'What is the distance of point P(3, 4) from the origin (0, 0)?', opts: ['7', '5', '1', '25'], ans: 1, exp: '√(3² + 4²) = √25 = 5.' },
        { q: 'What is the sum of probabilities of an event E and its complement (not E)?', opts: ['0', '0.5', '1', '2'], ans: 2, exp: 'P(E) + P(not E) = 1.' },
        { q: 'How many tangents can be drawn to a circle from a point lying INSIDE the circle?', opts: ['Zero', 'One', 'Two', 'Infinite'], ans: 0, exp: 'Every line through an interior point intersects the circle at two points (secant), so 0 tangents.' }
      ],
      medium: [
        { q: 'For quadratic equation 2x² - 4x + 2 = 0, what is the nature of its roots?', opts: ['Two distinct real roots', 'Two equal real roots', 'No real roots', 'Irrational roots'], ans: 1, exp: 'Discriminant D = (-4)² - 4(2)(2) = 16 - 16 = 0 ⇒ equal real roots.' },
        { q: 'Find the 10th term of the AP: 2, 7, 12, ...', opts: ['45', '47', '52', '42'], ans: 1, exp: 'a_10 = a + 9d = 2 + 9(5) = 47.' },
        { q: 'If Mean = 24 and Median = 26, what is the Mode using the empirical relation?', opts: ['28', '30', '25', '22'], ans: 1, exp: '3 Median = Mode + 2 Mean ⇒ Mode = 3(26) - 2(24) = 78 - 48 = 30.' },
        { q: 'The ratio of volumes of a cone and a cylinder of the SAME radius and height is:', opts: ['1 : 2', '1 : 3', '2 : 3', '3 : 1'], ans: 1, exp: 'Cone volume = (1/3)πr²h vs Cylinder = πr²h.' },
        { q: 'If sin A = 3/5 (A acute), what is tan A?', opts: ['4/5', '3/4', '4/3', '5/3'], ans: 1, exp: 'Base = √(5² - 3²) = 4, so tan A = Perpendicular/Base = 3/4.' }
      ],
      hard: [
        { q: 'If α and β are zeros of x² - 5x + 6, what is the value of α² + β²?', opts: ['25', '13', '19', '11'], ans: 1, exp: 'α+β = 5, αβ = 6. α² + β² = (α+β)² - 2αβ = 25 - 12 = 13.' },
        { q: 'Two dice are thrown simultaneously. What is the probability that the sum of numbers is 9?', opts: ['1/12', '1/9', '1/6', '5/36'], ans: 1, exp: 'Favourable pairs: (3,6), (4,5), (5,4), (6,3) = 4 out of 36 ⇒ 4/36 = 1/9.' },
        { q: 'A metallic sphere of radius 3 cm is melted and recast into small spheres of radius 1 cm. How many small spheres are formed?', opts: ['9', '27', '3', '81'], ans: 1, exp: 'Ratio of volumes = (R/r)³ = (3/1)³ = 27.' },
        { q: 'If the sum of first n terms of an AP is S_n = 3n² + 2n, what is its common difference d?', opts: ['3', '6', '5', '2'], ans: 1, exp: 'S_1 = a_1 = 5; S_2 = 16 ⇒ a_2 = 11 ⇒ d = 11 - 5 = 6.' },
        { q: 'In ΔABC, DE || BC with AD = 3 cm, DB = 6 cm, and AE = 4 cm. What is AC?', opts: ['8 cm', '12 cm', '10 cm', '6 cm'], ans: 1, exp: 'By Thales Theorem: AD/DB = AE/EC ⇒ 3/6 = 4/EC ⇒ EC = 8 cm, so AC = 4 + 8 = 12 cm.' }
      ]
    }
  };

  const chosenBank = bank[sub] || extraBanks[sub] || bank.Polity;
  const rawList = chosenBank[lvl] || chosenBank.easy;
  return rawList.map((item, idx) => ({
    id: `${cls}-${sub}-${lvl}-${idx + 1}`,
    question: item.q,
    options: item.opts,
    correctAnswerIndex: item.ans,
    explanation: item.exp,
    topic: `${chapter} • Class ${cls} ${sub}`
  }));
}

module.exports = {
  buildStructuredNcertChapters,
  getChapterTestQuestions
};
