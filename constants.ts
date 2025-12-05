import { SyllabusItem } from './types';

export const BREAK_ACTIVITIES = [
  { type: 'Stretch', icon: '🧘', text: 'Neck Rolls: Gently roll your head in a circle. 5 times clockwise, 5 times counter-clockwise.' },
  { type: 'Stretch', icon: '🙆', text: 'Overhead Reach: Interlace fingers and stretch arms up towards the ceiling for 15 seconds.' },
  { type: 'Vision', icon: '👁️', text: '20-20-20 Rule: Look at something 20 feet away for 20 seconds to rest your eyes.' },
  { type: 'Mindfulness', icon: '🌬️', text: 'Box Breathing: Inhale 4s, Hold 4s, Exhale 4s, Hold 4s. Repeat 4 times.' },
  { type: 'Hydration', icon: '💧', text: 'Drink a glass of water. Your brain needs hydration to function optimally.' },
  { type: 'Trivia', icon: '💡', text: 'Did you know? The Preamble was amended only once by the 42nd Constitutional Amendment Act of 1976.' },
  { type: 'Trivia', icon: '💡', text: 'Fact: The concept of "Judicial Review" in India is borrowed from the USA.' },
  { type: 'Trivia', icon: '💡', text: 'Geography: The Tropic of Cancer passes through 8 Indian states.' },
  { type: 'Trivia', icon: '💡', text: 'History: The "Quit India Movement" was launched at the Bombay session of the All-India Congress Committee.' },
];

const evergreenRaw = `
Evergreen Topics | History | Indus Valley Civilization | Ancient
Evergreen Topics | History | Vedic Age (Early + Later) | Ancient
Evergreen Topics | History | Jainism | Ancient
Evergreen Topics | History | Buddhism | Ancient
Evergreen Topics | History | Mauryan Administration | Ancient
Evergreen Topics | History | Ashoka & Dhamma | Ancient
Evergreen Topics | History | Sangam Age | Ancient
Evergreen Topics | History | Gupta Empire | Ancient
Evergreen Topics | History | Pallavas | Ancient
Evergreen Topics | History | Cholas | Ancient
Evergreen Topics | History | Temple Architecture | Ancient
Evergreen Topics | History | Stupas & Cave Architecture | Ancient
Evergreen Topics | History | Sultanate – Administrative changes | Medieval
Evergreen Topics | History | Alauddin Khalji reforms | Medieval
Evergreen Topics | History | Bhakti Movement | Medieval
Evergreen Topics | History | Sufi Movement | Medieval
Evergreen Topics | History | Mughal Administration | Medieval
Evergreen Topics | History | Akbar’s policies | Medieval
Evergreen Topics | History | Mansabdari System | Medieval
Evergreen Topics | History | Marathas – Shivaji administration | Medieval
Evergreen Topics | History | Vijayanagar Empire | Medieval
Evergreen Topics | History | Medieval art & architecture | Medieval
Evergreen Topics | History | Indo-Islamic culture | Medieval
Evergreen Topics | History | Regional kingdoms (Rajputs, Bengal, Deccan) | Medieval
Evergreen Topics | History | Mughal decline | Medieval
Evergreen Topics | History | Advent of Europeans | Modern
Evergreen Topics | History | Battle of Plassey | Modern
Evergreen Topics | History | Battle of Buxar | Modern
Evergreen Topics | History | British administration reforms | Modern
Evergreen Topics | History | Charter Acts | Modern
Evergreen Topics | History | 1857 Revolt | Modern
Evergreen Topics | History | Social-religious reform movements | Modern
Evergreen Topics | History | Moderates vs Extremists | Modern
Evergreen Topics | History | Partition of Bengal | Modern
Evergreen Topics | History | Swadeshi movement | Modern
Evergreen Topics | History | Home Rule Movement | Modern
Evergreen Topics | History | Gandhi’s movements (NCM, CDM, Quit India) | Modern
Evergreen Topics | History | Simon Commission | Modern
Evergreen Topics | History | Cripps Mission | Modern
Evergreen Topics | History | Cabinet Mission | Modern
Evergreen Topics | History | Constituent Assembly | Modern
Evergreen Topics | History | Indian National Army | Modern
Evergreen Topics | History | Princely State integration | Modern
Evergreen Topics | History | Land revenue systems | Modern
Evergreen Topics | History | Tribal uprisings | Modern
Evergreen Topics | History | Female reformers (Pandita Ramabai, etc.) | Modern
Evergreen Topics | History | Education reforms | Modern
Evergreen Topics | History | Press Acts | Modern
Evergreen Topics | History | Post-Independence reorganization | Modern
Evergreen Topics | History | Indian renaissance | Modern
Evergreen Topics | Geography | Earthquakes | Physical
Evergreen Topics | Geography | Volcanoes | Physical
Evergreen Topics | Geography | Plate tectonics | Physical
Evergreen Topics | Geography | Types of rocks | Physical
Evergreen Topics | Geography | Weathering | Physical
Evergreen Topics | Geography | Soil formation | Physical
Evergreen Topics | Geography | Monsoon mechanism | Physical
Evergreen Topics | Geography | Jet streams | Physical
Evergreen Topics | Geography | Cyclones | Physical
Evergreen Topics | Geography | El-Nino / La-Nina | Physical
Evergreen Topics | Geography | Ocean currents | Physical
Evergreen Topics | Geography | Coral reefs | Physical
Evergreen Topics | Geography | Mangroves | Physical
Evergreen Topics | Geography | Climate classification | Physical
Evergreen Topics | Geography | Biodiversity hotspots | Physical
Evergreen Topics | Geography | Himalayas | Indian
Evergreen Topics | Geography | Peninsular Plateau | Indian
Evergreen Topics | Geography | Indo-Gangetic Plains | Indian
Evergreen Topics | Geography | Western & Eastern Ghats | Indian
Evergreen Topics | Geography | Indian rivers (Himalayan + Peninsular) | Indian
Evergreen Topics | Geography | Floods & droughts | Indian
Evergreen Topics | Geography | Indian monsoon | Indian
Evergreen Topics | Geography | Forest types | Indian
Evergreen Topics | Geography | Soil types | Indian
Evergreen Topics | Geography | Agriculture regions | Indian
Evergreen Topics | Geography | Cropping patterns | Indian
Evergreen Topics | Geography | Mineral distribution | Indian
Evergreen Topics | Geography | Energy resources | Indian
Evergreen Topics | Geography | Irrigation types | Indian
Evergreen Topics | Geography | Green Revolution | Indian
Evergreen Topics | Geography | Urbanisation | Indian
Evergreen Topics | Geography | Population distribution | Indian
Evergreen Topics | Geography | Migration patterns | Indian
Evergreen Topics | Geography | Industrial corridors | Indian
Evergreen Topics | Geography | Transport networks | Indian
Evergreen Topics | Geography | Population theories | Human–Economic
Evergreen Topics | Geography | Demographic transition | Human–Economic
Evergreen Topics | Geography | Human development index | Human–Economic
Evergreen Topics | Geography | Settlement patterns | Human–Economic
Evergreen Topics | Geography | Urban planning | Human–Economic
Evergreen Topics | Geography | Trade patterns | Human–Economic
Evergreen Topics | Geography | Tourism geography | Human–Economic
Evergreen Topics | Geography | Resource distribution | Human–Economic
Evergreen Topics | Geography | Industrial location theory | Human–Economic
Evergreen Topics | Geography | Food security | Human–Economic
Evergreen Topics | Geography | Climate change impact | Human–Economic
Evergreen Topics | Geography | Desertification | Human–Economic
Evergreen Topics | Geography | Sustainable development | Human–Economic
Evergreen Topics | Geography | Land degradation | Human–Economic
Evergreen Topics | Geography | Ecosystem services | Human–Economic
Evergreen Topics | Polity & Governance | Preamble | Constitution
Evergreen Topics | Polity & Governance | FRs (especially Art 14, 19, 21, 32) | Constitution
Evergreen Topics | Polity & Governance | DPSPs | Constitution
Evergreen Topics | Polity & Governance | Fundamental Duties | Constitution
Evergreen Topics | Polity & Governance | Constitutional amendments | Constitution
Evergreen Topics | Polity & Governance | Basic structure doctrine | Constitution
Evergreen Topics | Polity & Governance | Separation of powers | Constitution
Evergreen Topics | Polity & Governance | Judicial review | Constitution
Evergreen Topics | Polity & Governance | Federalism | Constitution
Evergreen Topics | Polity & Governance | Centre–State relations | Constitution
Evergreen Topics | Polity & Governance | Emergency provisions | Constitution
Evergreen Topics | Polity & Governance | Schedules (7th & 8th) | Constitution
Evergreen Topics | Polity & Governance | Anti-defection law | Constitution
Evergreen Topics | Polity & Governance | Local bodies amendments (73rd, 74th) | Constitution
Evergreen Topics | Polity & Governance | Tribunals | Constitution
Evergreen Topics | Polity & Governance | Parliament — powers & committees | Governance
Evergreen Topics | Polity & Governance | President — ordinance & veto powers | Governance
Evergreen Topics | Polity & Governance | Governor — discretionary powers | Governance
Evergreen Topics | Polity & Governance | PM & Cabinet — powers | Governance
Evergreen Topics | Polity & Governance | Civil service reforms | Governance
Evergreen Topics | Polity & Governance | NITI Aayog | Governance
Evergreen Topics | Polity & Governance | Election Commission | Governance
Evergreen Topics | Polity & Governance | CAG | Governance
Evergreen Topics | Polity & Governance | Finance Commission | Governance
Evergreen Topics | Polity & Governance | Judiciary — SC/HC structure | Governance
Evergreen Topics | Polity & Governance | Judicial activism | Governance
Evergreen Topics | Polity & Governance | PIL | Governance
Evergreen Topics | Polity & Governance | RTI | Governance
Evergreen Topics | Polity & Governance | Citizen charter | Governance
Evergreen Topics | Polity & Governance | Social audit | Governance
Evergreen Topics | Polity & Governance | Education policies | Social Justice / Welfare
Evergreen Topics | Polity & Governance | Health policies | Social Justice / Welfare
Evergreen Topics | Polity & Governance | Poverty reduction schemes | Social Justice / Welfare
Evergreen Topics | Polity & Governance | Women safety laws | Social Justice / Welfare
Evergreen Topics | Polity & Governance | Protection of minorities | Social Justice / Welfare
Evergreen Topics | Polity & Governance | Disability rights | Social Justice / Welfare
Evergreen Topics | Polity & Governance | Child rights | Social Justice / Welfare
Evergreen Topics | Polity & Governance | Urban poverty | Social Justice / Welfare
Evergreen Topics | Polity & Governance | Rural poverty | Social Justice / Welfare
Evergreen Topics | Polity & Governance | Welfare NGOs | Social Justice / Welfare
Evergreen Topics | Polity & Governance | SHGs | Social Justice / Welfare
Evergreen Topics | Polity & Governance | Food security | Social Justice / Welfare
Evergreen Topics | Polity & Governance | Transgender rights | Social Justice / Welfare
Evergreen Topics | Polity & Governance | Social empowerment | Social Justice / Welfare
Evergreen Topics | Polity & Governance | Inclusive governance | Social Justice / Welfare
Evergreen Topics | Polity & Governance | Human rights | Social Justice / Welfare
Evergreen Topics | Polity & Governance | Prison reforms | Social Justice / Welfare
Evergreen Topics | Polity & Governance | Police reforms | Social Justice / Welfare
Evergreen Topics | Polity & Governance | Administrative accountability | Social Justice / Welfare
Evergreen Topics | Polity & Governance | Governance indices | Social Justice / Welfare
Evergreen Topics | Economy | GDP, GNP | Macro
Evergreen Topics | Economy | Inflation types | Macro
Evergreen Topics | Economy | WPI, CPI | Macro
Evergreen Topics | Economy | Unemployment | Macro
Evergreen Topics | Economy | Fiscal deficit | Macro
Evergreen Topics | Economy | Fiscal policy | Macro
Evergreen Topics | Economy | Monetary policy | Macro
Evergreen Topics | Economy | Repo/Reverse Repo | Macro
Evergreen Topics | Economy | FRBM Act | Macro
Evergreen Topics | Economy | Budget types | Macro
Evergreen Topics | Economy | Tax reforms (GST) | Macro
Evergreen Topics | Economy | Public expenditure | Macro
Evergreen Topics | Economy | Balance of Payments | Macro
Evergreen Topics | Economy | Exchange rate systems | Macro
Evergreen Topics | Economy | Current Account Deficit | Macro
Evergreen Topics | Economy | RBI structure | Banking/Finance
Evergreen Topics | Economy | NBFCs | Banking/Finance
Evergreen Topics | Economy | Basel norms | Banking/Finance
Evergreen Topics | Economy | NPAs | Banking/Finance
Evergreen Topics | Economy | Financial inclusion | Banking/Finance
Evergreen Topics | Economy | JAM trinity | Banking/Finance
Evergreen Topics | Economy | Digital payments | Banking/Finance
Evergreen Topics | Economy | Cryptocurrency regulation | Banking/Finance
Evergreen Topics | Economy | Inflation targeting | Banking/Finance
Evergreen Topics | Economy | Banking mergers | Banking/Finance
Evergreen Topics | Economy | Insurance sector | Banking/Finance
Evergreen Topics | Economy | Mutual funds | Banking/Finance
Evergreen Topics | Economy | Bond market | Banking/Finance
Evergreen Topics | Economy | Foreign investment | Banking/Finance
Evergreen Topics | Economy | MSME sector | Banking/Finance
Evergreen Topics | Economy | Green Revolution | Agriculture/Development
Evergreen Topics | Economy | MSP system | Agriculture/Development
Evergreen Topics | Economy | PDS reforms | Agriculture/Development
Evergreen Topics | Economy | APMC | Agriculture/Development
Evergreen Topics | Economy | Crop diversification | Agriculture/Development
Evergreen Topics | Economy | Agricultural credit | Agriculture/Development
Evergreen Topics | Economy | Irrigation | Agriculture/Development
Evergreen Topics | Economy | Organic farming | Agriculture/Development
Evergreen Topics | Economy | Food processing | Agriculture/Development
Evergreen Topics | Economy | Buffer stocks | Agriculture/Development
Evergreen Topics | Economy | Farmer distress | Agriculture/Development
Evergreen Topics | Economy | Land reforms | Agriculture/Development
Evergreen Topics | Economy | Contract farming | Agriculture/Development
Evergreen Topics | Economy | Cooperatives | Agriculture/Development
Evergreen Topics | Economy | Infrastructure (roads, ports, railways) | Agriculture/Development
Evergreen Topics | Economy | Energy sector | Agriculture/Development
Evergreen Topics | Economy | Startups | Agriculture/Development
Evergreen Topics | Economy | Make in India | Agriculture/Development
Evergreen Topics | Economy | Skill India | Agriculture/Development
Evergreen Topics | Economy | Labour laws | Agriculture/Development
Evergreen Topics | Environment | Food chain / food web | Ecology
Evergreen Topics | Environment | Ecological pyramids | Ecology
Evergreen Topics | Environment | Biomes | Ecology
Evergreen Topics | Environment | Ecotone | Ecology
Evergreen Topics | Environment | Primary productivity | Ecology
Evergreen Topics | Environment | Bioaccumulation | Ecology
Evergreen Topics | Environment | Bio-magnification | Ecology
Evergreen Topics | Environment | Biodiversity levels | Ecology
Evergreen Topics | Environment | Hotspots | Ecology
Evergreen Topics | Environment | Invasive species | Ecology
Evergreen Topics | Environment | Ecosystem services | Ecology
Evergreen Topics | Environment | Species interactions | Ecology
Evergreen Topics | Environment | Carbon cycle | Ecology
Evergreen Topics | Environment | Nitrogen cycle | Ecology
Evergreen Topics | Environment | Trophic levels | Ecology
Evergreen Topics | Environment | Ecological succession | Ecology
Evergreen Topics | Environment | Wetlands | Ecology
Evergreen Topics | Environment | Coral reefs | Ecology
Evergreen Topics | Environment | Mangroves | Ecology
Evergreen Topics | Environment | Estuaries | Ecology
Evergreen Topics | Environment | National parks | Conservation & Climate
Evergreen Topics | Environment | Wildlife sanctuaries | Conservation & Climate
Evergreen Topics | Environment | Biosphere reserves | Conservation & Climate
Evergreen Topics | Environment | Tiger reserves | Conservation & Climate
Evergreen Topics | Environment | Ramsar sites | Conservation & Climate
Evergreen Topics | Environment | Climate agreements | Conservation & Climate
Evergreen Topics | Environment | UNEP | Conservation & Climate
Evergreen Topics | Environment | IPCC reports | Conservation & Climate
Evergreen Topics | Environment | Paris Agreement | Conservation & Climate
Evergreen Topics | Environment | Montreal Protocol | Conservation & Climate
Evergreen Topics | Environment | Ozone depletion | Conservation & Climate
Evergreen Topics | Environment | GHGs | Conservation & Climate
Evergreen Topics | Environment | Carbon credit | Conservation & Climate
Evergreen Topics | Environment | Climate finance | Conservation & Climate
Evergreen Topics | Environment | REDD+ | Conservation & Climate
Evergreen Topics | Environment | Desertification | Conservation & Climate
Evergreen Topics | Environment | Land degradation | Conservation & Climate
Evergreen Topics | Environment | Water pollution | Conservation & Climate
Evergreen Topics | Environment | Air pollution | Conservation & Climate
Evergreen Topics | Environment | Solid waste mgmt | Conservation & Climate
Evergreen Topics | Environment | EPA Act 1986 | Environment Laws
Evergreen Topics | Environment | Forest Act | Environment Laws
Evergreen Topics | Environment | Wildlife Act | Environment Laws
Evergreen Topics | Environment | Biodiversity Act | Environment Laws
Evergreen Topics | Environment | CAMPA | Environment Laws
Evergreen Topics | Environment | EIA | Environment Laws
Evergreen Topics | Environment | Green tribunals | Environment Laws
Evergreen Topics | Environment | CPCB/SPCB | Environment Laws
Evergreen Topics | Environment | Sustainable development | Environment Laws
Evergreen Topics | Environment | Environmental ethics | Environment Laws
Evergreen Topics | Science & Tech | ISRO missions | Space
Evergreen Topics | Science & Tech | NASA missions | Space
Evergreen Topics | Science & Tech | Chandrayaan | Space
Evergreen Topics | Science & Tech | Mangalyaan | Space
Evergreen Topics | Science & Tech | Satellites | Space
Evergreen Topics | Science & Tech | Rocket systems | Space
Evergreen Topics | Science & Tech | Space agencies | Space
Evergreen Topics | Science & Tech | CRISPR | Biotech
Evergreen Topics | Science & Tech | GM crops | Biotech
Evergreen Topics | Science & Tech | Stem cell therapy | Biotech
Evergreen Topics | Science & Tech | Biotechnology applications | Biotech
Evergreen Topics | Science & Tech | DNA fingerprinting | Biotech
Evergreen Topics | Science & Tech | Nanotechnology | Frontier Tech
Evergreen Topics | Science & Tech | AI & Machine Learning | Frontier Tech
Evergreen Topics | Science & Tech | Robotics | Frontier Tech
Evergreen Topics | Science & Tech | Quantum computing | Frontier Tech
Evergreen Topics | Science & Tech | 5G / 6G | Frontier Tech
Evergreen Topics | Science & Tech | Cyber security | Frontier Tech
Evergreen Topics | Science & Tech | Blockchain | Frontier Tech
Evergreen Topics | Science & Tech | Drones | Frontier Tech
Evergreen Topics | Science & Tech | Defence technology | Defence/Nuclear
Evergreen Topics | Science & Tech | Missiles | Defence/Nuclear
Evergreen Topics | Science & Tech | DRDO systems | Defence/Nuclear
Evergreen Topics | Science & Tech | Nuclear technology | Defence/Nuclear
Evergreen Topics | Science & Tech | Fission vs fusion | Defence/Nuclear
Evergreen Topics | Science & Tech | Radiation | Defence/Nuclear
Evergreen Topics | Science & Tech | Biomedical devices | Health Tech
Evergreen Topics | Science & Tech | Vaccines | Health Tech
Evergreen Topics | Science & Tech | mRNA technology | Health Tech
Evergreen Topics | Science & Tech | Renewable energy | Energy
Evergreen Topics | Science & Tech | Solar energy | Energy
Evergreen Topics | Science & Tech | Wind energy | Energy
Evergreen Topics | Science & Tech | Hydrogen fuel | Energy
Evergreen Topics | Science & Tech | Green hydrogen | Energy
Evergreen Topics | Science & Tech | Batteries | Energy
Evergreen Topics | Science & Tech | Semiconductors | Digital Tech
Evergreen Topics | Science & Tech | Microprocessors | Digital Tech
Evergreen Topics | Science & Tech | Cloud computing | Digital Tech
Evergreen Topics | Science & Tech | IoT | Digital Tech
Evergreen Topics | Science & Tech | Digital public infrastructure | Digital Tech
Evergreen Topics | Science & Tech | E-governance | Governance/IT
Evergreen Topics | Science & Tech | IT laws | Governance/IT
Evergreen Topics | Science & Tech | Privacy | Governance/IT
Evergreen Topics | Science & Tech | Deepfake challenges | Governance/IT
Evergreen Topics | Science & Tech | Digital divide | Governance/IT
Evergreen Topics | Science & Tech | Smart cities | Governance/IT
Evergreen Topics | Science & Tech | Telemedicine | Governance/IT
Evergreen Topics | Science & Tech | Space debris | Space Risk
Evergreen Topics | Science & Tech | Big data | Data
Evergreen Topics | Science & Tech | Internet ethics | Ethics
Evergreen Topics | International Relations | India–China relations | Bilateral
Evergreen Topics | International Relations | India–Pakistan relations | Bilateral
Evergreen Topics | International Relations | India–USA relations | Bilateral
Evergreen Topics | International Relations | India–Russia relations | Bilateral
Evergreen Topics | International Relations | India–Japan | Bilateral
Evergreen Topics | International Relations | India–EU | Bilateral
Evergreen Topics | International Relations | India–Neighbourhood policy | Neighbourhood
Evergreen Topics | International Relations | SAARC | Regional
Evergreen Topics | International Relations | ASEAN | Regional
Evergreen Topics | International Relations | BIMSTEC | Regional
Evergreen Topics | International Relations | QUAD | Regional
Evergreen Topics | International Relations | BRICS | Regional
Evergreen Topics | International Relations | SCO | Regional
Evergreen Topics | International Relations | UN reforms | Global Governance
Evergreen Topics | International Relations | UNSC | Global Governance
Evergreen Topics | International Relations | WTO issues | Global Governance
Evergreen Topics | International Relations | IMF role | Global Governance
Evergreen Topics | International Relations | World Bank reforms | Global Governance
Evergreen Topics | International Relations | AIIB | Global Governance
Evergreen Topics | International Relations | Climate diplomacy | Global Governance
Evergreen Topics | International Relations | Global terrorism | Security
Evergreen Topics | International Relations | Cyber warfare | Security
Evergreen Topics | International Relations | Indo-Pacific strategy | Security
Evergreen Topics | International Relations | Maritime security | Security
Evergreen Topics | International Relations | Energy security | Security
Evergreen Topics | International Relations | African relations | Regions
Evergreen Topics | International Relations | Middle-East relations | Regions
Evergreen Topics | International Relations | Israel–Palestine | Regions
Evergreen Topics | International Relations | Taliban issue | Regions
Evergreen Topics | International Relations | Refugee crisis | Regions
Evergreen Topics | International Relations | Diaspora | Soft Power
Evergreen Topics | International Relations | Strategic partnerships | Soft Power
Evergreen Topics | International Relations | Defence cooperation | Soft Power
Evergreen Topics | International Relations | Technology cooperation | Soft Power
Evergreen Topics | International Relations | Space diplomacy | Soft Power
Evergreen Topics | International Relations | Soft power | Soft Power
Evergreen Topics | International Relations | Cultural diplomacy | Soft Power
Evergreen Topics | International Relations | Vaccine diplomacy | Soft Power
Evergreen Topics | International Relations | Indian Ocean geopolitics | Regions
Evergreen Topics | International Relations | BRI project | Regions
Evergreen Topics | International Relations | Debt trap diplomacy | Economy/Geo
Evergreen Topics | International Relations | International sanctions | Economy/Geo
Evergreen Topics | International Relations | Global trade wars | Economy/Geo
Evergreen Topics | International Relations | Semiconductor geopolitics | Economy/Geo
Evergreen Topics | International Relations | Global financial crisis | Economy/Geo
Evergreen Topics | International Relations | Ukraine war impact | Conflicts
Evergreen Topics | International Relations | UN peacekeeping | Conflicts
Evergreen Topics | International Relations | WTO disputes | Economy/Geo
Evergreen Topics | International Relations | Arctic geopolitics | Regions
Evergreen Topics | International Relations | West Asia conflicts | Regions
Evergreen Topics | Ethics | Ethics & Human Interface | Core Concepts
Evergreen Topics | Ethics | Values | Core Concepts
Evergreen Topics | Ethics | Morality | Core Concepts
Evergreen Topics | Ethics | Attitude | Core Concepts
Evergreen Topics | Ethics | Emotional intelligence | Core Concepts
Evergreen Topics | Ethics | Aptitude | Core Concepts
Evergreen Topics | Ethics | Public service values | Public Service
Evergreen Topics | Ethics | Integrity | Public Service
Evergreen Topics | Ethics | Impartiality | Public Service
Evergreen Topics | Ethics | Objectivity | Public Service
Evergreen Topics | Ethics | Dedication to public service | Public Service
Evergreen Topics | Ethics | Compassion | Public Service
Evergreen Topics | Ethics | Accountability | Systems
Evergreen Topics | Ethics | Transparency | Systems
Evergreen Topics | Ethics | Ethical dilemmas | Systems
Evergreen Topics | Ethics | Probity | Systems
Evergreen Topics | Ethics | Code of conduct | Systems
Evergreen Topics | Ethics | Code of ethics | Systems
Evergreen Topics | Ethics | Work culture | Systems
Evergreen Topics | Ethics | Civil service ethics | Systems
Evergreen Topics | Ethics | Corruption | Misconduct
Evergreen Topics | Ethics | Vigilance | Misconduct
Evergreen Topics | Ethics | Lokpal | Misconduct
Evergreen Topics | Ethics | Citizen-centric administration | Governance
Evergreen Topics | Ethics | Social influence | Governance
Evergreen Topics | Ethics | Persuasion | Governance
Evergreen Topics | Ethics | Moral judgement | Decision-making
Evergreen Topics | Ethics | Utilitarianism | Theories
Evergreen Topics | Ethics | Deontology | Theories
Evergreen Topics | Ethics | Virtue ethics | Theories
Evergreen Topics | Ethics | Rawls’ justice theory | Theories
Evergreen Topics | Ethics | Weber’s ethics | Thinkers
Evergreen Topics | Ethics | Gandhi’s ethics | Thinkers
Evergreen Topics | Ethics | Administrative ethics | Applied
Evergreen Topics | Ethics | Privacy issues | Applied
Evergreen Topics | Ethics | Whistleblowing | Applied
Evergreen Topics | Ethics | Conflict of interest | Applied
Evergreen Topics | Ethics | Emotional quotient | Applied
Evergreen Topics | Ethics | Case study ethics | Applied
Evergreen Topics | Ethics | Disaster ethics | Applied
Evergreen Topics | Ethics | Environmental ethics | Applied
Evergreen Topics | Ethics | Technology ethics | Applied
Evergreen Topics | Ethics | AI ethics | Applied
Evergreen Topics | Ethics | Digital ethics | Applied
Evergreen Topics | Ethics | Social media ethics | Applied
Evergreen Topics | Ethics | Integrity vs efficiency | Applied
Evergreen Topics | Ethics | Ethical leadership | Leadership
Evergreen Topics | Ethics | Crisis management ethics | Leadership
Evergreen Topics | Ethics | Ethical communication | Communication
Evergreen Topics | Ethics | Public accountability | Communication
Evergreen Topics | Public Administration | Evolution of Public Administration | Paper I – Theory
Evergreen Topics | Public Administration | New Public Management | Paper I – Theory
Evergreen Topics | Public Administration | Good Governance | Paper I – Theory
Evergreen Topics | Public Administration | Public Choice Theory | Paper I – Theory
Evergreen Topics | Public Administration | Weber’s Bureaucracy | Paper I – Theory
Evergreen Topics | Public Administration | Taylor’s Scientific Management | Paper I – Theory
Evergreen Topics | Public Administration | Fayol’s principles | Paper I – Theory
Evergreen Topics | Public Administration | Gulick & POSDCORB | Paper I – Theory
Evergreen Topics | Public Administration | Simon’s decision-making | Paper I – Theory
Evergreen Topics | Public Administration | Organizational Behaviour | Paper I – Theory
Evergreen Topics | Public Administration | Motivation theories | Paper I – Theory
Evergreen Topics | Public Administration | Leadership theories | Paper I – Theory
Evergreen Topics | Public Administration | Communication | Paper I – Theory
Evergreen Topics | Public Administration | Delegated legislation | Paper I – Theory
Evergreen Topics | Public Administration | Administrative tribunals | Paper I – Theory
Evergreen Topics | Public Administration | Accountability mechanisms | Paper I – Theory
Evergreen Topics | Public Administration | Comparative Public Administration | Paper I – Theory
Evergreen Topics | Public Administration | Riggs’ prismatic model | Paper I – Theory
Evergreen Topics | Public Administration | Development administration | Paper I – Theory
Evergreen Topics | Public Administration | Bureaucracy & development | Paper I – Theory
Evergreen Topics | Public Administration | Personnel administration | Paper I – Theory
Evergreen Topics | Public Administration | Civil service neutrality | Paper I – Theory
Evergreen Topics | Public Administration | Public policy cycles | Paper I – Theory
Evergreen Topics | Public Administration | Budgeting: PPB, ZBB, performance | Paper I – Theory
Evergreen Topics | Public Administration | Audit (CAG) | Paper I – Theory
Evergreen Topics | Public Administration | Evolution of Indian Administration | Paper II – Indian Admin
Evergreen Topics | Public Administration | Constitutional framework | Paper II – Indian Admin
Evergreen Topics | Public Administration | Union government structure | Paper II – Indian Admin
Evergreen Topics | Public Administration | Cabinet Secretariat | Paper II – Indian Admin
Evergreen Topics | Public Administration | PMO | Paper II – Indian Admin
Evergreen Topics | Public Administration | State Secretariat & Chief Secretary | Paper II – Indian Admin
Evergreen Topics | Public Administration | District Administration | Paper II – Indian Admin
Evergreen Topics | Public Administration | 73rd & 74th Amendments | Paper II – Indian Admin
Evergreen Topics | Public Administration | Urban local bodies | Paper II – Indian Admin
Evergreen Topics | Public Administration | PSU reforms | Paper II – Indian Admin
Evergreen Topics | Public Administration | Disinvestment | Paper II – Indian Admin
Evergreen Topics | Public Administration | Police reforms | Paper II – Indian Admin
Evergreen Topics | Public Administration | Criminal justice system | Paper II – Indian Admin
Evergreen Topics | Public Administration | Social welfare administration | Paper II – Indian Admin
Evergreen Topics | Public Administration | Women & child development | Paper II – Indian Admin
Evergreen Topics | Public Administration | e-Governance | Paper II – Indian Admin
Evergreen Topics | Public Administration | RTI Act | Paper II – Indian Admin
Evergreen Topics | Public Administration | Sevottam model | Paper II – Indian Admin
Evergreen Topics | Public Administration | Citizen-centric administration | Paper II – Indian Admin
Evergreen Topics | Public Administration | Finance Commission | Paper II – Indian Admin
Evergreen Topics | Public Administration | GST Council | Paper II – Indian Admin
Evergreen Topics | Public Administration | CAG | Paper II – Indian Admin
Evergreen Topics | Public Administration | Administrative Reforms Commissions (ARC 1 & 2) | Paper II – Indian Admin
Evergreen Topics | Public Administration | Planning system (NITI Aayog) | Paper II – Indian Admin
Evergreen Topics | Public Administration | Disaster management | Paper II – Indian Admin
`;

// Parsing the provided raw text into structured data
const rawData = `
GS I | Indian Constitution Foundations | Preamble | Nature, philosophy, key terms
GS I | Indian Constitution Foundations | Basic Structure Doctrine | Features, origin, key cases (conceptual)
GS I | Indian Constitution Foundations | Fundamental Rights | Equality: Art. 14–18
GS I | Indian Constitution Foundations | Fundamental Rights | Freedom: Art. 19
GS I | Indian Constitution Foundations | Fundamental Rights | Life & Liberty: Art. 21
GS I | Indian Constitution Foundations | FRs vs DPSP | Nature, conflict, harmony
GS I | Indian Constitution Foundations | DPSP | Classification: Socialistic
GS I | Indian Constitution Foundations | DPSP | Classification: Gandhian
GS I | Indian Constitution Foundations | DPSP | Classification: Liberal
GS I | Indian Constitution Foundations | Fundamental Duties | Features, significance (conceptual)
GS I | Indian Constitution Foundations | Significant Amendments | Only conceptual impact (no current affairs)
GS I | Indian Constitution Foundations | Union–State Relations | Basic scheme (concept only)
GS I | Modern History | Revolt of 1857 | Causes
GS I | Modern History | Revolt of 1857 | Course
GS I | Modern History | Revolt of 1857 | Significance, debates
GS I | Modern History | Formation of INC | Context, aims, early phase
GS I | Modern History | Socio-Religious Reform Movements | Raja Ram Mohan Roy
GS I | Modern History | Socio-Religious Reform Movements | Vivekananda
GS I | Modern History | Socio-Religious Reform Movements | Arya Samaj
GS I | Modern History | Socio-Religious Reform Movements | Aligarh Movement
GS I | Modern History | Moderate–Extremist Phase | Moderates – methods, leaders
GS I | Modern History | Moderate–Extremist Phase | Extremists – methods, leaders
GS I | Modern History | Gandhi Era | Champaran
GS I | Modern History | Gandhi Era | Kheda
GS I | Modern History | Gandhi Era | Non-Cooperation
GS I | Modern History | Gandhi Era | Civil Disobedience
GS I | Modern History | Gandhi Era | Quit India
GS I | Modern History | Constitutional Developments till 1947 | Acts & features – conceptual
GS I | Art & Culture | Temple Architecture | Nagara
GS I | Art & Culture | Temple Architecture | Dravida
GS I | Art & Culture | Temple Architecture | Vesara
GS I | Art & Culture | Buddhist Architecture | Stupas
GS I | Art & Culture | Buddhist Architecture | Chaityas/Viharas
GS I | Art & Culture | Schools of Art | Gandhara
GS I | Art & Culture | Schools of Art | Mathura
GS I | Art & Culture | Schools of Art | Amravati
GS I | Art & Culture | Indian Paintings | Ajanta – basics
GS I | Art & Culture | Classical Dances | Conceptual origin only
GS I | Art & Culture | Literature | Vedas – basics only
GS I | Art & Culture | Literature | Sangam – basics only
GS I | Geography – India | Physical Geography | Himalayas – structure, divisions
GS I | Geography – India | Physical Geography | Peninsular Plateau – Deccan
GS I | Geography – India | Physical Geography | Peninsular Plateau – Central Highlands
GS I | Geography – India | Physical Geography | Indo-Gangetic Plain
GS I | Geography – India | Physical Geography | Coastal Plains & Islands
GS I | Geography – India | Climate | Indian Monsoon mechanism
GS I | Geography – India | Climate | Seasons of India
GS I | Geography – India | Climate | Climatic controls
GS I | Geography – India | River Systems | Himalayan – Indus
GS I | Geography – India | River Systems | Himalayan – Ganga
GS I | Geography – India | River Systems | Himalayan – Brahmaputra
GS I | Geography – India | River Systems | Peninsular – Godavari
GS I | Geography – India | River Systems | Peninsular – Krishna
GS I | Geography – India | River Systems | Peninsular – Cauvery
GS I | Geography – India | River Systems | Peninsular – Narmada
GS I | Geography – India | River Systems | Peninsular – Tapi
GS I | Geography – World | Physical Geography | Plate Tectonics – basics
GS I | Geography – World | Physical Geography | Earthquakes – basics
GS I | Geography – World | Physical Geography | Volcanoes – basics
GS I | Geography – World | Landforms | Fluvial – erosional & depositional
GS I | Geography – World | Landforms | Aeolian – basics
GS I | Geography – World | Landforms | Glacial – basics
GS II | Polity – Institutions | Parliament | Powers & functions
GS II | Polity – Institutions | Parliament | Types of majorities
GS II | Polity – Institutions | Parliament | Parliamentary Committees – basics
GS II | Polity – Institutions | Judiciary | Judicial Review – concept
GS II | Polity – Institutions | Judiciary | Judicial Activism – concept
GS II | Polity – Institutions | Judiciary | PIL – concept
GS II | Polity – Institutions | Judiciary | Independence of Judiciary – safeguards
GS II | Polity – Institutions | Federalism | Centre–State relations – basics
GS II | Polity – Institutions | Federalism | Inter-State Councils – concept
GS II | Polity – Institutions | Federalism | Constitutional provisions – overview
GS II | Polity – Institutions | Constitutional Bodies | UPSC – role, functions
GS II | Polity – Institutions | Constitutional Bodies | Election Commission – concept
GS II | Polity – Institutions | Constitutional Bodies | CAG – concept
GS II | Polity – Institutions | Constitutional Bodies | Finance Commission – concept
GS II | Polity – Institutions | Emergency Provisions | National, State, Financial – concept only
GS II | Governance | Transparency | RTI – concept, principles
GS II | Governance | Transparency | Social Audit – concept
GS II | Governance | Accountability | Tools & mechanisms – overview
GS II | Governance | Citizen Interface | Citizen’s Charter – principles, features
GS II | Governance | Civil Services | Role in governance – concept only
GS II | Governance | Concepts | Good Governance – concept
GS II | Governance | Concepts | E-Governance – conceptual
GS III | Economy – Basics | National Income | GDP, GNP, NNP, PPP
GS III | Economy – Basics | National Income | Real vs Nominal GDP
GS III | Economy – Basics | Inflation | Inflation – concept
GS III | Economy – Basics | Inflation | Deflation – concept
GS III | Economy – Basics | Inflation | Stagflation – concept
GS III | Economy – Basics | Cycles | Recession – basics
GS III | Economy – Policy | Monetary Policy (RBI) | Objectives – concept
GS III | Economy – Policy | Monetary Policy (RBI) | CRR – concept
GS III | Economy – Policy | Monetary Policy (RBI) | SLR – concept
GS III | Economy – Policy | Monetary Policy (RBI) | Repo, Reverse Repo – concepts
GS III | Economy – Policy | Monetary Policy (RBI) | OMO – basics
GS III | Economy – Policy | Fiscal | FRBM – concept only
GS III | Economy – Policy | Fiscal | Budget terminology – basics
GS III | Economy – Agrarian | Land Reforms | Zamindari – concept, abolition
GS III | Economy – Agrarian | Land Reforms | Ryotwari – concept, reforms
GS III | Economy – Agrarian | Land Reforms | Tenancy reforms – basics
GS III | Economy – Agrarian | Land Reforms | Ceiling on land holdings – concept
GS III | Science & Tech | Physics | Force, energy – basics
GS III | Science & Tech | Physics | Nuclear, waves – basics
GS III | Science & Tech | Chemistry | Bonding, acids/bases – basics
GS III | Science & Tech | Chemistry | Polymers – basics
GS III | Science & Tech | Biology | Cell – structure, functions
GS III | Science & Tech | Biology | Genetics – basics
GS III | Science & Tech | Biology | Human physiology – basics
GS III | Environment | Ecosystems | Structure, components
GS III | Environment | Ecosystems | Energy flow
GS III | Environment | Ecosystems | Food chains & food webs
GS III | Environment | Cycles | Carbon cycle
GS III | Environment | Cycles | Nitrogen cycle
GS III | Environment | Cycles | Water cycle
GS III | Environment | Biodiversity | Definition, levels
GS III | Environment | Biodiversity | Biodiversity hotspots – concept
GS III | Environment | Pollution | Air pollution – basics
GS III | Environment | Pollution | Water pollution – basics
GS III | Environment | Pollution | Soil pollution – basics
GS III | Environment | Pollution | Basic mitigation – overview
GS III | Environment | Protected Areas | Concept – types overview
GS III | Environment | Protected Areas | National Park vs Wildlife Sanctuary
GS IV | Ethics & Human Interface | Basics | Definition of ethics
GS IV | Ethics & Human Interface | Basics | Determinants of ethics
GS IV | Ethics & Human Interface | Basics | Dimensions of ethics
GS IV | Ethics & Human Interface | Theories | Consequentialism – basics
GS IV | Ethics & Human Interface | Theories | Deontology – basics
GS IV | Ethics & Human Interface | Theories | Virtue ethics – basics
GS IV | Attitude | Basics | Components of attitude
GS IV | Attitude | Basics | Attitude formation
GS IV | Attitude | Basics | Attitude–behaviour relationship
GS IV | Aptitude & Values | Aptitude | Definition, importance
GS IV | Aptitude & Values | Foundational Values | Integrity
GS IV | Aptitude & Values | Foundational Values | Impartiality
GS IV | Aptitude & Values | Foundational Values | Objectivity
GS IV | Aptitude & Values | Foundational Values | Non-partisanship
GS IV | Aptitude & Values | Foundational Values | Dedication to public service
GS IV | Emotional Intelligence | Components | Self-awareness
GS IV | Emotional Intelligence | Components | Empathy
GS IV | Emotional Intelligence | Components | Motivation (incl. self-regulation, social skills – concept)
GS IV | Emotional Intelligence | Application | Use in administration
GS IV | Moral Thinkers | Western | Aristotle – virtue
GS IV | Moral Thinkers | Western | Kant – duty
GS IV | Moral Thinkers | Western | Mill – utilitarianism
GS IV | Moral Thinkers | Western | Rawls – justice
GS IV | Moral Thinkers | Indian | Gandhi – ethics
GS IV | Moral Thinkers | Indian | Vivekananda – ethics
GS IV | Moral Thinkers | Indian | Buddha – ethics
GS IV | Ethics in Public Admin | Concepts | Probity
GS IV | Ethics in Public Admin | Concepts | Accountability
GS IV | Ethics in Public Admin | Concepts | Governance ethics
GS IV | Ethics in Public Admin | Concepts | Ethical dilemmas
GS IV | Ethics in Public Admin | Concepts | Code of conduct vs code of ethics
GS IV | Public Service Values | Values | Integrity, impartiality, non-partisanship, objectivity, transparency, accountability
Pub Ad I | Introduction | Basics | Meaning, scope, significance
Pub Ad I | Introduction | Evolution | Evolution of public administration
Pub Ad I | Introduction | Thinkers | Woodrow Wilson
Pub Ad I | Introduction | Concept | Political–administrative dichotomy
Pub Ad I | Administrative Thought | Taylor | Scientific management
Pub Ad I | Administrative Thought | Weber | Bureaucracy
Pub Ad I | Administrative Thought | Elton Mayo | Human relations
Pub Ad I | Administrative Thought | Herbert Simon | Decision-making
Pub Ad I | Administrative Thought | Barnard | Functions of executive
Pub Ad I | Administrative Thought | Follett | Conflict, authority
Pub Ad I | Administrative Behaviour | Decision-making | Models – concept
Pub Ad I | Administrative Behaviour | Communication | Types, barriers – basics
Pub Ad I | Administrative Behaviour | Leadership | Theories – overview
Pub Ad I | Administrative Behaviour | Motivation | Maslow
Pub Ad I | Administrative Behaviour | Motivation | Herzberg
Pub Ad I | Administrative Behaviour | Motivation | McGregor
Pub Ad I | Organisations | Basics | Types of organisations
Pub Ad I | Organisations | Basics | Principles of organisation
Pub Ad I | Organisations | Basics | Line & staff agencies
Pub Ad I | Organisations | Basics | HQ–field relationships
Pub Ad I | Organisations | Basics | Public–private distinction
Pub Ad I | Accountability & Control | Controls | Legislative control
Pub Ad I | Accountability & Control | Controls | Executive control
Pub Ad I | Accountability & Control | Controls | Judicial control
Pub Ad I | Accountability & Control | Citizen | Citizen–administration interface
Pub Ad I | Accountability & Control | Institutions | Lokpal/Lokayukta – concept
Pub Ad I | Accountability & Control | Institutions | Social audit – concept
Pub Ad I | Administrative Law | Concepts | Delegated legislation
Pub Ad I | Administrative Law | Concepts | Administrative tribunals
Pub Ad I | Administrative Law | Concepts | Rule of law
Pub Ad I | Comparative PA | Riggs | Riggsian models – overview
Pub Ad I | Comparative PA | Riggs | Fused–prismatic–diffused models
Pub Ad I | Development Admin | Basics | Origin, objectives
Pub Ad I | Development Admin | Basics | Bureaucracy & development
Pub Ad I | Public Policy | Stages | Formulation
Pub Ad I | Public Policy | Stages | Implementation
Pub Ad I | Public Policy | Stages | Evaluation
Pub Ad I | Personnel Admin | Civil Services | Concept, role
Pub Ad I | Personnel Admin | HR | Recruitment – basics
Pub Ad I | Personnel Admin | HR | Training – concepts
Pub Ad I | Personnel Admin | HR | UPSC – role
Pub Ad I | Personnel Admin | HR | Promotion systems – concepts
Pub Ad I | Financial Admin | Budget | Types, cycle
Pub Ad I | Financial Admin | Control | Parliamentary control – concept
Pub Ad I | Financial Admin | Audit | CAG – concept
Pub Ad II | Evolution of Indian Admin | Ancient | Kautilya – basics
Pub Ad II | Evolution of Indian Admin | Medieval | Mughal (Akbar)
Pub Ad II | Evolution of Indian Admin | Modern | British legacy
Pub Ad II | Constitutional Framework | System | Parliamentary democracy – basics
Pub Ad II | Constitutional Framework | Offices | President – role
Pub Ad II | Constitutional Framework | Offices | PM, Cabinet – role
Pub Ad II | Constitutional Framework | Machinery | Ministries & Departments – basics
Pub Ad II | Central Administration | Structures | Secretariat & Cabinet Secretariat
Pub Ad II | Central Administration | Structures | PMO – concept
Pub Ad II | Central Administration | Structures | Attached/Subordinate offices – concept
Pub Ad II | State Administration | Structures | Chief Secretary – role
Pub Ad II | State Administration | Structures | State Secretariat
Pub Ad II | State Administration | Structures | Directorate system
Pub Ad II | District Administration | Collector | Role, functions
Pub Ad II | District Administration | Planning | District planning – basics
Pub Ad II | PSUs | Basics | Types of PSUs
Pub Ad II | PSUs | Basics | Disinvestment – concept
Pub Ad II | Civil Services | AIS | Role of All India Services
Pub Ad II | Civil Services | Reforms | Reforms – conceptual
Pub Ad II | Civil Services | Ethics | Code of conduct – basics
Pub Ad II | Financial Management | Budget | Budgeting in India – overview
Pub Ad II | Financial Management | Institutions | Finance Ministry – role
Pub Ad II | Financial Management | Institutions | CAG – role in India
Pub Ad II | Law & Order Admin | Police | Police reforms – concept
Pub Ad II | Law & Order Admin | Justice | Criminal justice system – basics
Pub Ad II | Rural & Urban Admin | PRIs | Panchayati Raj – basics
Pub Ad II | Rural & Urban Admin | ULBs | Municipalities – basics
Pub Ad II | Rural & Urban Admin | 73rd Amendment | Essentials – concept
Pub Ad II | Rural & Urban Admin | 74th Amendment | Essentials – concept
Pub Ad II | Administrative Reforms | ARC | ARC reports – conceptual
Pub Ad II | Administrative Reforms | Governance | Citizen-centric administration – concept
`;

const combinedData = rawData + evergreenRaw;

export const SYLLABUS_DATA: SyllabusItem[] = combinedData
  .trim()
  .split('\n')
  .filter(line => line.trim() !== '')
  .map((line, index) => {
    const parts = line.split('|').map(s => s.trim());
    return {
      id: `topic_${index}`,
      paper: parts[0] || 'Unknown',
      block: parts[1] || 'General',
      topic: parts[2] || 'Topic',
      subTopic: parts[3] || 'Details'
    };
  });