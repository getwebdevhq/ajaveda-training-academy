const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, '..', 'data');
const MANUALS_DIR = path.join(__dirname, '..', 'manuals');
const OUTPUT_FILE = path.join(__dirname, '..', 'academy_web_data.js');

console.log('Building bundled web dataset for Ajaveda AI Training Academy...');

const v1 = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'Volume1_Diabetes_Consultation_Masterbook.json'), 'utf8'));
const v2 = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'Volume2_Blood_Group_Consultation_Guide.json'), 'utf8'));
const v3 = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'Volume3_Objection_Handling_Playbook.json'), 'utf8'));
const v4 = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'Volume4_BAMS_Doctor_Certification.json'), 'utf8'));
const v5 = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'Volume5_Telecaller_Certification.json'), 'utf8'));
const v6 = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'Volume6_AI_Knowledge_Base_and_Prompts.json'), 'utf8'));
const v7 = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'Volume7_Manager_Dashboard.json'), 'utf8'));

// Load Manuals
const manuals = {};
fs.readdirSync(MANUALS_DIR).forEach(file => {
  if (file.endsWith('.md')) {
    manuals[file] = fs.readFileSync(path.join(MANUALS_DIR, file), 'utf8');
  }
});

const academyWebData = {
  metadata: {
    title: 'Ajaveda AI Sales & Clinical Training Academy',
    version: '2.0.0',
    generated_at: new Date().toISOString(),
    total_records: v1.length + v2.length + v3.length + v4.certification_exam_questions.length + v5.whatsapp_script_library.length + v6.faqs.length + v7.kpi_metrics.length
  },
  volumes: {
    v1: {
      id: 'v1',
      title: 'Volume 1 - Diabetes Consultation Masterbook',
      badge: '450 Clinical Scenarios',
      description: 'Masterbook for Type-2 Diabetes co-management, fasting sugar triage, and patient consultation flows.',
      data: v1
    },
    v2: {
      id: 'v2',
      title: 'Volume 2 - Blood Group Consultation Guide',
      badge: '400 Immuno-Hematology Scenarios',
      description: 'Blood-group customized lectin neutralization flows across A+, A-, B+, B-, O+, O-, AB+, AB-.',
      data: v2
    },
    v3: {
      id: 'v3',
      title: 'Volume 3 - Objection Handling Playbook',
      badge: '500 Objection Handling Protocols',
      description: 'Master playbook addressing price, allopathy continuation, steroid fears, doctor refusal & family objections.',
      data: v3
    },
    v4: {
      id: 'v4',
      title: 'Volume 4 - BAMS Doctor Certification',
      badge: '50 Exam Questions & SOPs',
      description: 'Clinical certification curriculum, safety co-management protocols, and examination questions for BAMS Physicians.',
      data: v4,
      manual: manuals['Volume4_BAMS_Doctor_Certification.md'] || ''
    },
    v5: {
      id: 'v5',
      title: 'Volume 5 - Telecaller Certification & Scripting Guide',
      badge: '5 Consultation Steps & Scripts',
      description: 'Teleconsultation closing flows, WhatsApp lead nurture templates, and performance scorecards.',
      data: v5,
      manual: manuals['Volume5_Telecaller_Certification.md'] || ''
    },
    v6: {
      id: 'v6',
      title: 'Volume 6 - AI Knowledge Base & Voice Prompts',
      badge: '300 FAQs & Vapi / Retell Prompts',
      description: 'Repository of 300 clinical FAQs and ready-to-deploy JSON voice agent prompts for Vapi AI and Retell AI.',
      data: v6,
      manual: manuals['Volume6_AI_Knowledge_Base_and_Prompts.md'] || ''
    },
    v7: {
      id: 'v7',
      title: 'Volume 7 - Manager Dashboard & Performance KPI System',
      badge: 'KPI Metrics & Coaching Rubric',
      description: 'Executive performance benchmarks, daily telecaller scorecards, and coaching triggers.',
      data: v7,
      manual: manuals['Volume7_Manager_Dashboard.md'] || ''
    }
  }
};

const jsContent = `window.AJAVEDA_ACADEMY_DATA = ${JSON.stringify(academyWebData, null, 2)};`;
fs.writeFileSync(OUTPUT_FILE, jsContent, 'utf8');

console.log(`Successfully generated ${OUTPUT_FILE} (${(fs.statSync(OUTPUT_FILE).size / 1024 / 1024).toFixed(2)} MB).`);
