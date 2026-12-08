import { AcademicStream, Course } from '../types';

export const ACADEMIC_STREAMS: AcademicStream[] = [
  {
    id: 'science-life',
    name: 'Science and Life Sciences',
    slug: 'science-and-life-sciences',
    description: 'Explore biological, chemical, and physical sciences driving research, diagnostics, and biotech innovation.',
    icon: 'Microscope',
    color: 'from-violet-600 to-cyan-500',
  },
  {
    id: 'cs-it',
    name: 'Computer Science and IT',
    slug: 'computer-science-and-it',
    description: 'Build software systems, intelligent AI models, resilient networks, and data-driven products.',
    icon: 'Cpu',
    color: 'from-purple-600 to-indigo-500',
  },
  {
    id: 'engineering',
    name: 'Engineering and Technology',
    slug: 'engineering-and-technology',
    description: 'Design infrastructure, machinery, power grids, embedded electronics, and medical devices.',
    icon: 'Cog',
    color: 'from-indigo-600 to-cyan-500',
  },
  {
    id: 'culinary-hospitality',
    name: 'Culinary Arts and Hospitality',
    slug: 'culinary-arts-and-hospitality',
    description: 'Master gastronomy, food innovation, luxury hospitality operations, and guest experience.',
    icon: 'Utensils',
    color: 'from-fuchsia-600 to-purple-500',
  },
  {
    id: 'economics-commerce',
    name: 'Economics and Commerce',
    slug: 'economics-and-commerce',
    description: 'Lead financial strategy, corporate accounting, banking, market analysis, and business growth.',
    icon: 'TrendingUp',
    color: 'from-cyan-600 to-blue-600',
  },
  {
    id: 'arts-humanities',
    name: 'Arts and Humanities',
    slug: 'arts-and-humanities',
    description: 'Shape public discourse, behavioral research, editorial publishing, policy, and human understanding.',
    icon: 'BookOpen',
    color: 'from-violet-500 to-pink-500',
  },
  {
    id: 'healthcare',
    name: 'Healthcare and Allied Sciences',
    slug: 'healthcare-and-allied-sciences',
    description: 'Deliver patient-centered care, clinical nutrition, rehabilitation, diagnostics, and public health.',
    icon: 'HeartPulse',
    color: 'from-cyan-500 to-emerald-500',
  },
  {
    id: 'media-comm',
    name: 'Media and Communication',
    slug: 'media-and-communication',
    description: 'Craft visual storytelling, 3D animation, brand design, journalism, and digital media.',
    icon: 'Film',
    color: 'from-purple-500 to-cyan-500',
  },
  {
    id: 'agri-env',
    name: 'Agriculture and Environmental Sciences',
    slug: 'agriculture-and-environmental-sciences',
    description: 'Advance sustainable farming, crop science, food quality, and climate resilience.',
    icon: 'Sprout',
    color: 'from-emerald-500 to-cyan-600',
  },
];

const courseCatalog: Array<{
  streamId: string;
  items: Array<[string, string, string, string, string[]]>;
}> = [
  {
    streamId: 'science-life',
    items: [
      ['Biotechnology', 'Undergraduate / Postgraduate', '3–4 Years', 'Applies living systems and molecular biology to medicine, diagnostics, and biomanufacturing.', ['PCR & Assay Design', 'Cell Culture', 'Bioinformatics', 'GMP Compliance']],
      ['Microbiology', 'Undergraduate / Postgraduate', '3 Years', 'Studies bacteria, viruses, fungi, and microbial applications in pharma, food, and clinical labs.', ['Aseptic Technique', 'Microbial Assay', 'Quality Control', 'ELISA']],
      ['Chemistry', 'Undergraduate / Postgraduate', '3 Years', 'Covers organic, inorganic, physical, and analytical chemistry for R&D and industrial synthesis.', ['HPLC / GC-MS', 'Titration & Spectroscopy', 'Lab Safety', 'Data Analysis']],
      ['Physics', 'Undergraduate / Postgraduate', '3 Years', 'Explores mechanics, optics, quantum phenomena, and computational modeling.', ['MATLAB / Python', 'Experimental Design', 'Optics & Instrumentation', 'Mathematical Modeling']],
      ['Zoology', 'Undergraduate / Postgraduate', '3 Years', 'Investigates animal biology, genetics, ecology, and wildlife conservation.', ['Field Surveying', 'Taxonomy', 'Genetics Lab', 'Statistical Ecology']],
      ['Botany', 'Undergraduate / Postgraduate', '3 Years', 'Focuses on plant physiology, genetics, ethnobotany, and ecosystem restoration.', ['Plant Tissue Culture', 'Herbarium Curation', 'Molecular Biology', 'GIS Mapping']],
      ['Biochemistry', 'Undergraduate / Postgraduate', '3 Years', 'Bridges biology and chemistry to study metabolic pathways, enzymes, and clinical biomarkers.', ['Protein Purification', 'Spectrophotometry', 'Enzyme Kinetics', 'Clinical Assays']],
    ],
  },
  {
    streamId: 'cs-it',
    items: [
      ['BCA', 'Undergraduate', '3 Years', 'Application-oriented computing degree covering programming, databases, and web technologies.', ['Java / Python', 'SQL', 'Web Development', 'Data Structures']],
      ['B.Sc Computer Science', 'Undergraduate', '3 Years', 'Strong theoretical and practical foundation in algorithms, OS, databases, and analytics.', ['Python & C++', 'SQL & Statistics', 'Algorithms', 'Software Design']],
      ['B.Sc IT', 'Undergraduate', '3 Years', 'Focuses on enterprise IT systems, cloud infrastructure, networking, and full-stack apps.', ['Cloud Basics', 'Networking', 'JavaScript / React', 'Database Admin']],
      ['Data Science', 'Undergraduate / Postgraduate', '3–4 Years', 'Combines statistics, machine learning, and data visualization to derive business decisions.', ['Python & R', 'SQL', 'Machine Learning', 'Tableau / Power BI']],
      ['Artificial Intelligence', 'Undergraduate / Postgraduate', '4 Years', 'Specializes in deep learning, NLP, computer vision, and responsible AI deployment.', ['PyTorch / TensorFlow', 'Linear Algebra', 'LLM Engineering', 'MLOps']],
      ['Cybersecurity', 'Undergraduate / Postgraduate', '3–4 Years', 'Covers network defense, ethical hacking, SIEM monitoring, and cloud security governance.', ['Network Security', 'Linux', 'SIEM & SOC', 'OWASP & Pentesting']],
      ['Software Engineering', 'Undergraduate', '4 Years', 'End-to-end software architecture, testing, DevOps, and scalable product engineering.', ['TypeScript / React', 'Node.js / Go', 'Docker & CI/CD', 'System Design']],
    ],
  },
  {
    streamId: 'engineering',
    items: [
      ['Mechanical', 'B.E. / B.Tech', '4 Years', 'Designs thermal systems, robotics, automotive components, and manufacturing workflows.', ['CAD / SolidWorks', 'FEA Simulation', 'Thermodynamics', 'Lean Manufacturing']],
      ['Civil', 'B.E. / B.Tech', '4 Years', 'Plans and builds structural infrastructure, transportation networks, and sustainable cities.', ['AutoCAD / Revit', 'Structural Analysis', 'Project Scheduling', 'Surveying']],
      ['Electrical', 'B.E. / B.Tech', '4 Years', 'Focuses on power generation, smart grids, control systems, and renewable energy.', ['MATLAB / Simulink', 'Power Systems', 'PLC & SCADA', 'Circuit Protection']],
      ['Electronics', 'B.E. / B.Tech', '4 Years', 'Develops VLSI chips, embedded microcontrollers, IoT hardware, and communication systems.', ['Embedded C', 'Verilog / VHDL', 'PCB Design', 'Signal Processing']],
      ['Biomedical Engineering', 'B.E. / B.Tech', '4 Years', 'Integrates engineering principles with healthcare to build diagnostic devices and prosthetics.', ['Medical Instrumentation', 'Signal Processing', 'ISO 13485', 'Biomechanics']],
    ],
  },
  {
    streamId: 'culinary-hospitality',
    items: [
      ['Culinary Arts', 'Bachelor / Diploma', '3 Years', 'Professional kitchen mastery covering classical techniques, menu engineering, and kitchen leadership.', ['Culinary Techniques', 'Menu Costing', 'HACCP Food Safety', 'Plating & Kitchen Ops']],
      ['Hotel Management', 'Bachelor', '3–4 Years', 'Comprehensive hospitality leadership across front office, housekeeping, F&B, and revenue.', ['PMS Software', 'Revenue Management', 'Guest Relations', 'Operations']],
      ['Food Technology', 'B.Tech / B.Sc', '3–4 Years', 'Applies food chemistry, preservation, sensory evaluation, and packaging science at industrial scale.', ['Food Chemistry', 'FSSAI / ISO 22000', 'Product R&D', 'Quality Assurance']],
      ['Bakery', 'Diploma / Degree', '1–3 Years', 'Artisan bread fermentation, commercial baking science, and bakery production management.', ['Fermentation Science', 'Dough Formulation', 'Production Scaling', 'Food Hygiene']],
      ['Pastry Arts', 'Diploma / Degree', '1–3 Years', 'Fine patisserie, chocolate tempering, sugar craft, and luxury dessert development.', ['Patisserie Science', 'Chocolate Work', 'Recipe Standardization', 'Cost Control']],
      ['Hospitality Management', 'Bachelor / MBA', '3 Years', 'Strategic management of resorts, cruise lines, events, and global hospitality brands.', ['Service Excellence', 'Event Planning', 'P&L Management', 'CRM']],
    ],
  },
  {
    streamId: 'economics-commerce',
    items: [
      ['Economics', 'Undergraduate / Postgraduate', '3 Years', 'Analyzes micro/macro policy, econometrics, market behavior, and quantitative forecasting.', ['Econometrics', 'R / Stata / Python', 'Policy Analysis', 'Financial Modeling']],
      ['B.Com', 'Undergraduate', '3 Years', 'Core foundation in financial accounting, taxation, auditing, and commercial law.', ['Tally / ERP', 'Taxation & GST', 'Financial Accounting', 'Excel']],
      ['Accounting', 'Undergraduate / Professional', '3 Years', 'Focuses on IFRS, statutory audit, cost accounting, and corporate compliance.', ['GAAP / IFRS', 'Audit Procedures', 'Excel & Power Query', 'ERP Systems']],
      ['Finance', 'Undergraduate / Postgraduate', '3 Years', 'Covers corporate finance, valuation, portfolio management, and capital markets.', ['DCF Valuation', 'Financial Modeling', 'Bloomberg / Excel', 'Risk Analysis']],
      ['Banking', 'Undergraduate / Diploma', '3 Years', 'Specializes in retail/corporate banking, credit underwriting, treasury, and fintech compliance.', ['Credit Risk', 'KYC / AML', 'Retail Banking', 'Financial Products']],
      ['Business Administration', 'BBA / MBA', '3 Years', 'Builds leadership across marketing, operations, HR, strategy, and entrepreneurship.', ['Strategic Analysis', 'Project Management', 'CRM & Analytics', 'Presentation']],
    ],
  },
  {
    streamId: 'arts-humanities',
    items: [
      ['English', 'Undergraduate / Postgraduate', '3 Years', 'Develops critical writing, editorial craft, rhetoric, and cross-cultural communication.', ['Editorial Writing', 'Content Strategy', 'Copyediting', 'Research']],
      ['Psychology', 'Undergraduate / Postgraduate', '3–5 Years', 'Studies human behavior, cognitive science, counseling principles, and UX/organizational research.', ['Behavioral Research', 'SPSS / Jamovi', 'Active Listening', 'Psychometrics']],
      ['Sociology', 'Undergraduate / Postgraduate', '3 Years', 'Examines social institutions, demographics, qualitative research, and community development.', ['Qualitative Research', 'Policy Evaluation', 'Survey Design', 'Report Writing']],
      ['History', 'Undergraduate / Postgraduate', '3 Years', 'Trains archival research, synthesis of complex narratives, heritage curation, and policy context.', ['Archival Research', 'Critical Synthesis', 'Museum Curation', 'Academic Writing']],
      ['Journalism', 'Undergraduate / Postgraduate', '3 Years', 'Focuses on investigative reporting, multimedia storytelling, fact-checking, and media law.', ['Investigative Reporting', 'AP/Style Editing', 'Data Journalism', 'Interviewing']],
      ['Political Science', 'Undergraduate / Postgraduate', '3 Years', 'Analyzes governance, international relations, public policy, and legislative frameworks.', ['Policy Briefs', 'Public Affairs', 'Comparative Analysis', 'Debate & Advocacy']],
    ],
  },
  {
    streamId: 'healthcare',
    items: [
      ['Nursing', 'B.Sc Nursing', '4 Years', 'Clinical nursing science, patient triage, pharmacology, and compassionate bedside leadership.', ['Clinical Triage', 'EHR Documentation', 'Patient Safety', 'Critical Care']],
      ['Nutrition', 'B.Sc / M.Sc', '3 Years', 'Clinical dietetics, therapeutic meal planning, sports nutrition, and public nutrition programs.', ['Medical Nutrition Therapy', 'Dietary Assessment', 'Counseling', 'Food Science']],
      ['Physiotherapy', 'BPT', '4.5 Years', 'Musculoskeletal, neurological, and cardiopulmonary rehabilitation through evidence-based therapy.', ['Kinesiology', 'Manual Therapy', 'Rehab Planning', 'Patient Assessment']],
      ['Medical Laboratory Technology', 'B.Sc MLT', '3 Years', 'Performs hematology, clinical biochemistry, microbiology, and pathology diagnostics.', ['Diagnostic Analyzers', 'Phlebotomy', 'Quality Assurance', 'Lab Informatics']],
      ['Public Health', 'BPH / MPH', '2–3 Years', 'Addresses epidemiology, health systems management, biostatistics, and disease prevention.', ['Epidemiology', 'Biostatistics', 'Program Evaluation', 'Health Policy']],
    ],
  },
  {
    streamId: 'media-comm',
    items: [
      ['Visual Communication', 'B.Sc / B.Des', '3–4 Years', 'Blends typography, photography, UI layout, and visual storytelling across print and digital.', ['Figma & Adobe Suite', 'Typography', 'Visual Storytelling', 'Brand Systems']],
      ['Animation', 'B.Sc / B.Des', '3–4 Years', 'Teaches 2D/3D animation, rigging, motion graphics, and visual effects pipelines.', ['Blender / Maya', 'After Effects', 'Storyboarding', 'Motion Principles']],
      ['Graphic Design', 'B.Des / Diploma', '3 Years', 'Focuses on brand identity, packaging, design systems, and digital campaign assets.', ['Illustrator & Photoshop', 'Design Systems', 'Layout & Grid', 'Print & Web']],
      ['Mass Communication', 'BJMC / BA', '3 Years', 'Covers PR, advertising, broadcast production, digital media strategy, and corporate comms.', ['Public Relations', 'Media Production', 'Copywriting', 'Campaign Analytics']],
    ],
  },
  {
    streamId: 'agri-env',
    items: [
      ['Agriculture', 'B.Sc Agriculture', '4 Years', 'Agronomy, soil science, precision farming, crop protection, and agribusiness management.', ['Agronomy', 'Soil Health Testing', 'Precision Ag / GIS', 'Supply Chain']],
      ['Horticulture', 'B.Sc Horticulture', '4 Years', 'Cultivation of fruits, vegetables, floriculture, greenhouse technology, and post-harvest care.', ['Protected Cultivation', 'Nursery Management', 'Post-Harvest Tech', 'Pest IPM']],
      ['Environmental Science', 'B.Sc / M.Sc', '3 Years', 'Environmental impact assessment, ESG sustainability, pollution control, and climate analytics.', ['EIA & ESG Auditing', 'GIS & Remote Sensing', 'Water/Air Testing', 'ISO 14001']],
      ['Food Science', 'B.Sc / B.Tech', '3–4 Years', 'Nutritional formulation, food safety microbiology, shelf-life testing, and regulatory standards.', ['Sensory Testing', 'HACCP / FSSAI', 'Shelf-Life Analysis', 'Food Processing']],
    ],
  },
];

export const INITIAL_COURSES: Course[] = courseCatalog.flatMap((group) => {
  const stream = ACADEMIC_STREAMS.find((s) => s.id === group.streamId)!;
  return group.items.map(([name, degreeLevel, duration, overview, topSkills]) => ({
    id: `${group.streamId}__${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
    streamId: group.streamId,
    streamName: stream.name,
    name,
    degreeLevel,
    duration,
    overview,
    topSkills,
  }));
});

