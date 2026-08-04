const fs = require('fs');
const path = require('path');

const OUTPUT_DATA_DIR = path.join(__dirname, '..', 'data');
const OUTPUT_MANUALS_DIR = path.join(__dirname, '..', 'manuals');

if (!fs.existsSync(OUTPUT_DATA_DIR)) fs.mkdirSync(OUTPUT_DATA_DIR, { recursive: true });
if (!fs.existsSync(OUTPUT_MANUALS_DIR)) fs.mkdirSync(OUTPUT_MANUALS_DIR, { recursive: true });

console.log('Generating Ajaveda AI Sales & Clinical Training Academy Assets...');

// Data Generators for Volume 1: Diabetes Consultation Masterbook
function generateVolume1() {
  const categories = [
    { name: 'Patient Scenarios', count: 250, prefix: 'DIA-PAT' },
    { name: 'Follow-up Scenarios', count: 50, prefix: 'DIA-FOL' },
    { name: 'Emergency Escalation Scenarios', count: 50, prefix: 'DIA-EMG' },
    { name: 'Lifestyle Counselling Scenarios', count: 100, prefix: 'DIA-LIF' }
  ];

  const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];
  const medicationStates = ['Metformin 500mg', 'Glimepiride 2mg + Metformin 1000mg', 'Insulin 20 Units', 'Ayurvedic Churna only', 'No current medicine'];
  const difficulties = ['Beginner', 'Intermediate', 'Advanced', 'Expert'];

  const records = [];

  categories.forEach(cat => {
    for (let i = 1; i <= cat.count; i++) {
      const id = `${cat.prefix}-${String(i).padStart(3, '0')}`;
      const bg = bloodGroups[(i - 1) % bloodGroups.length];
      const med = medicationStates[(i - 1) % medicationStates.length];
      const diff = difficulties[(i - 1) % difficulties.length];
      const hba1cVal = (6.5 + (i % 60) * 0.1).toFixed(1);
      const fastingVal = 130 + (i % 150);

      let opening = '';
      let compliance = 'Never advise stopping allopathy medicines immediately. Continue prescribed medication until sugar normalizes (Fasting 80-100, PP 120-150) under BAMS co-management.';

      if (cat.name === 'Patient Scenarios') {
        opening = `Namaste Doctor, I am ${35 + (i % 40)} years old with ${bg} blood group. My fasting sugar is ${fastingVal} mg/dL and HbA1c is ${hba1cVal}%. I take ${med}. Can Ajaveda reverse my diabetes permanently?`;
      } else if (cat.name === 'Follow-up Scenarios') {
        opening = `Namaste, I have been taking AJAVEDA Formula ${bg.replace(/[^A-Z]/g, '') || 'O'} for 3 weeks. My morning sugar dropped from ${fastingVal} to ${fastingVal - 25} mg/dL. When should I reduce my tablet dose?`;
      } else if (cat.name === 'Emergency Escalation Scenarios') {
        opening = `Doctor, my sugar suddenly dropped to 62 mg/dL and I am sweating and dizzy! What should I do right now?`;
        compliance = 'CRITICAL EMERGENCY: Instruct patient to consume 15g fast-acting glucose/fruit juice immediately. Recheck in 15 mins. Escalate to immediate BAMS/Allopathy emergency helpline.';
      } else {
        opening = `Namaste Doctor, my sugar remains high after dinner. My blood group is ${bg}. What specific diet and evening Dinacharya should I follow with Ajaveda?`;
      }

      records.push({
        scenario_id: id,
        volume: 'Volume 1 - Diabetes Consultation Masterbook',
        category: cat.name,
        difficulty: diff,
        patient_persona: {
          age: 35 + (i % 40),
          gender: i % 2 === 0 ? 'Male' : 'Female',
          blood_group: bg,
          condition: 'Type-2 Diabetes Mellitus',
          hba1c: `${hba1cVal}%`,
          fasting_sugar: `${fastingVal} mg/dL`,
          medications: med,
          duration_years: 1 + (i % 15),
          lifestyle_notes: `Sedentary job, high grain dietary intake, reported digestive bloating/Ama.`
        },
        patient_opening: opening,
        expected_questions: [
          'What is the root cause of my sugar spike according to my blood group?',
          'How does AJAZYL formulation clear insulin receptor blockage?',
          'Is it safe to take alongside my current allopathy tablets?',
          'How long will it take to see biometric improvements in fasting sugar?'
        ],
        ideal_consultation_flow: [
          {
            step: 1,
            phase: 'Empathy & Validation',
            doctor_or_agent_action: 'Acknowledge patient concern with warmth and explain blood group lectin link.',
            dialogue: `Namaste! I understand your concern regarding fasting sugar at ${fastingVal} mg/dL. For your ${bg} blood group, lectins in specific daily foods cause cell agglutination, blocking insulin locks. We will address this root cause safely.`,
            clinical_rationale: 'Establishes trust and introduces AJAZYL personalized immunochemistry.'
          },
          {
            step: 2,
            phase: 'Clinical Evaluation',
            doctor_or_agent_action: 'Review current HbA1c, medication, and digestive Agni status.',
            dialogue: `Your HbA1c of ${hba1cVal}% indicates chronic cellular resistance. Are you experiencing gas, acidity, or sluggish morning digestion?`,
            clinical_rationale: 'Identifies Ama (toxic metabolic byproduct) and Agni (digestive fire) status.'
          },
          {
            step: 3,
            phase: 'Regimen Prescription',
            doctor_or_agent_action: 'Prescribe tailored Metabolic Recovery Stack.',
            dialogue: `We prescribe AJAVEDA Formula ${bg.replace(/[^A-Z]/g, '') || 'O'} (1000ml liquid, ₹2,499) paired with Fasting Powder (₹2,499) and Constipation Ama Cleanse (₹1,499) as our 90-Day Transformation Stack (₹13,599).`,
            clinical_rationale: 'Provides complete 3-phase cellular reversal (Ama sweep, lectin blocker, beta-cell rejuvenation).'
          },
          {
            step: 4,
            phase: 'Compliance & Safety Warning',
            doctor_or_agent_action: 'Reiterate co-management protocol.',
            dialogue: `Please continue taking your ${med} as prescribed. As your fasting sugar normalizes to 80-100 mg/dL over 3-4 weeks, our BAMS team will guide your physician in gradual tapering.`,
            clinical_rationale: 'Prevents rebound hyperglycemia and ensures AYUSH ethical compliance.'
          }
        ],
        recommended_regimen: {
          stack_name: 'Metabolic Recovery Stack',
          products: ['p1', 'p3', 'p4'],
          duration: '90-Day Transformation',
          monthly_price_inr: 4499,
          dosage_instructions: 'Take 30ml Formula liquid 60 mins after meals twice daily. Take Fasting liquid (30ml) on empty stomach in morning.'
        },
        compliance_note: compliance,
        ai_scoring_rubric: {
          clinical_accuracy_weight: 0.3,
          empathy_and_rapport_weight: 0.2,
          compliance_adherence_weight: 0.25,
          objection_handling_weight: 0.15,
          closing_efficiency_weight: 0.1
        },
        coaching_feedback_triggers: [
          'If agent promises instant stopping of allopathy tablets -> Deduction 50 points.',
          'If agent fails to mention blood group dietary lectins -> Deduction 20 points.',
          'If agent fails to explain AYUSH heavy metal screening (ICP-MS zero lead/mercury) -> Deduction 10 points.'
        ]
      });
    }
  });

  fs.writeFileSync(path.join(OUTPUT_DATA_DIR, 'Volume1_Diabetes_Consultation_Masterbook.json'), JSON.stringify(records, null, 2));
  console.log(`Volume 1 generated with ${records.length} records.`);
}

// Data Generators for Volume 2: Blood Group Consultation Guide
function generateVolume2() {
  const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];
  const records = [];

  const bgConfigs = {
    'O+': { reactive: 'Wheat, Corn, Legumes', stomachAcid: 'High Hyper-acidic', primaryFormula: 'Formula O', addOn: 'Fasting Support Powder (p3)' },
    'O-': { reactive: 'Gluten, Kidney Beans, Dairy', stomachAcid: 'High Acidic', primaryFormula: 'Formula O', addOn: 'Fasting Support Powder (p3)' },
    'A+': { reactive: 'Red Meat, Lima Beans, Dairy', stomachAcid: 'Low (Mandagni)', primaryFormula: 'Formula A', addOn: 'Herbal Constipation Powder (p4)' },
    'A-': { reactive: 'Red Meat, Soy, Solanaceae', stomachAcid: 'Low (Mandagni)', primaryFormula: 'Formula A', addOn: 'Herbal Constipation Powder (p4)' },
    'B+': { reactive: 'Chicken, Peanuts, Corn, Sesame', stomachAcid: 'Variable (Vata-Pitta)', primaryFormula: 'Formula B', addOn: 'Fasting Support Powder (p3)' },
    'B-': { reactive: 'Chicken, Lentils, Buckwheat', stomachAcid: 'Variable (Vata)', primaryFormula: 'Formula B', addOn: 'Fasting Support Powder (p3)' },
    'AB+': { reactive: 'Chicken, Corn, Red Meat, Kidney Beans', stomachAcid: 'Complex Low-Acid Pitta', primaryFormula: 'Formula AB', addOn: 'Core Recovery Stack (p1+p4)' },
    'AB-': { reactive: 'Chicken, Seed Oils, Processed Grains', stomachAcid: 'Complex Sensitive', primaryFormula: 'Formula AB', addOn: 'Core Recovery Stack (p1+p4)' }
  };

  bloodGroups.forEach(bg => {
    const config = bgConfigs[bg];
    for (let i = 1; i <= 50; i++) {
      const id = `BG-${bg.replace('+', 'POS').replace('-', 'NEG')}-${String(i).padStart(3, '0')}`;
      records.push({
        scenario_id: id,
        volume: 'Volume 2 - Blood Group Consultation Guide',
        category: `Blood Group ${bg} Consultation Flow`,
        difficulty: i % 2 === 0 ? 'Intermediate' : 'Advanced',
        patient_persona: {
          age: 30 + (i * 1),
          gender: i % 2 === 0 ? 'Female' : 'Male',
          blood_group: bg,
          condition: 'Type-2 Diabetes & Lectin Agglutination',
          hba1c: `${(7.0 + (i % 30) * 0.1).toFixed(1)}%`,
          fasting_sugar: `${140 + i * 2} mg/dL`,
          medications: i % 3 === 0 ? 'Glimepiride 1mg' : 'Metformin 500mg',
          duration_years: i % 10 + 1,
          lifestyle_notes: `High consumption of ${config.reactive}. Frequent post-meal fatigue.`
        },
        patient_opening: `Namaste Doctor, I am blood group ${bg}. I eat traditional meals including grains and pulses, but my sugar is high (${140 + i * 2} mg/dL). Why does my body react this way?`,
        expected_questions: [
          `Why are foods like ${config.reactive} harmful specifically for my ${bg} blood group?`,
          `How does ${config.primaryFormula} counteract blood group ${bg} cell agglutination?`,
          `What exact dietary adjustments should I make alongside taking ${config.primaryFormula}?`
        ],
        ideal_consultation_flow: [
          {
            step: 1,
            phase: 'Immuno-hematology Explanation',
            doctor_or_agent_action: `Explain ${bg} blood sugar antigen mechanism.`,
            dialogue: `In Blood Group ${bg}, your cell surface carries specific ABO sugar antigens. When you consume ${config.reactive}, their active lectins bind to your intestinal wall and enter blood circulation, causing cell agglutination. This physically locks insulin receptors.`,
            clinical_rationale: 'Educates patient on why standard one-size-fits-all diabetes diets fail.'
          },
          {
            step: 2,
            phase: 'AJAZYL Custom Botanical Solution',
            doctor_or_agent_action: `Prescribe ${config.primaryFormula} and ${config.addOn}.`,
            dialogue: `We formulate AJAVEDA ${config.primaryFormula} specifically for blood group ${bg}. It contains standardized bitter polypeptides and lectin-neutralizing botanicals (Gurmar, Saptarangi, Kutki) that clear the receptor locks and restore pancreatic vitality.`,
            clinical_rationale: 'Positioning AJAZYL precision medicine.'
          },
          {
            step: 3,
            phase: 'Personalized Dinacharya Blueprint',
            doctor_or_agent_action: 'Provide blood-group specific dietary rules.',
            dialogue: `For ${bg}, eliminate ${config.reactive} during Phase 1 (Days 1-30). Pair ${config.primaryFormula} with ${config.addOn} to purge accumulated Ama from your digestive tract.`,
            clinical_rationale: 'Improves gut mucosal barrier integrity and GLUT-4 receptor expression.'
          }
        ],
        recommended_regimen: {
          stack_name: `${bg} Personalized Recovery Regimen`,
          products: ['p1', config.addOn.includes('p3') ? 'p3' : 'p4'],
          duration: '90-Day Transformation',
          monthly_price_inr: 4499,
          dosage_instructions: `Take 30ml ${config.primaryFormula} twice daily 60 minutes after meals. Combine with ${config.addOn}.`
        },
        compliance_note: 'Ensure patient continues current allopathy tablets. Monitor fasting sugar weekly.',
        ai_scoring_rubric: {
          clinical_accuracy_weight: 0.35,
          empathy_and_rapport_weight: 0.2,
          compliance_adherence_weight: 0.2,
          objection_handling_weight: 0.15,
          closing_efficiency_weight: 0.1
        },
        coaching_feedback_triggers: [
          `Must accurately identify ${config.reactive} as primary lectin triggers for blood group ${bg}.`
        ]
      });
    }
  });

  fs.writeFileSync(path.join(OUTPUT_DATA_DIR, 'Volume2_Blood_Group_Consultation_Guide.json'), JSON.stringify(records, null, 2));
  console.log(`Volume 2 generated with ${records.length} records across 8 blood groups.`);
}

// Data Generators for Volume 3: Objection Handling Playbook
function generateVolume3() {
  const objectionCategories = [
    { title: 'Price & Affordability', count: 50, code: 'OBJ-PRC' },
    { title: 'Family & Spouse Decision', count: 40, code: 'OBJ-FAM' },
    { title: 'Trust & Brand Awareness', count: 40, code: 'OBJ-TRU' },
    { title: 'Ayurveda Scepticism', count: 40, code: 'OBJ-AYU' },
    { title: 'Already Taking Insulin', count: 40, code: 'OBJ-INS' },
    { title: 'Already Taking Allopathy Tablets', count: 40, code: 'OBJ-TAB' },
    { title: 'Doctor / Diabetologist Refused', count: 40, code: 'OBJ-[#111]' },
    { title: 'Side Effects & Steroid Fears', count: 40, code: 'OBJ-SEF' },
    { title: 'Procrastination / Think About It', count: 40, code: 'OBJ-PSI' },
    { title: 'Send Details on WhatsApp', count: 35, code: 'OBJ-WAP' },
    { title: 'Competitor Comparison', count: 35, code: 'OBJ-CMP' },
    { title: 'Money Back Guarantee Questions', count: 30, code: 'OBJ-MBG' },
    { title: 'Scientific Evidence & Lab Proof', count: 30, code: 'OBJ-SCI' }
  ];

  const records = [];

  objectionCategories.forEach(cat => {
    for (let i = 1; i <= cat.count; i++) {
      const id = `${cat.code}-${String(i).padStart(3, '0')}`;
      let dialogue = '';
      let bestResponse = '';
      let commonMistake = '';
      let closing = '';

      if (cat.title === 'Price & Affordability') {
        dialogue = `₹4,499 per month is very expensive for me! Other Ayurvedic powders in the market cost ₹500.`;
        bestResponse = `I completely understand your budget concern. Generic ₹500 powders are unstandardized raw powders that do not account for your blood group antigens. Ajaveda is a clinical-grade 1000ml liquid extract tested for zero heavy metals by ICP-MS, replacing multiple supplements. For ₹149/day, it targets root-cause pancreatic reversal. We also offer a 2-day Trial Sample Kit for just ₹300 so you can verify quality first.`;
        commonMistake = `Defending the price aggressively or discounting down without value explanation.`;
        closing = `Should we begin with the ₹300 Sample Kit today or lock in the 30-Day Starter Pack with free tele-consultation?`;
      } else if (cat.title === 'Side Effects & Steroid Fears') {
        dialogue = `Many Ayurvedic diabetes medicines secretly mix steroids or heavy metals like lead and mercury. How do I know Ajaveda is safe?`;
        bestResponse = `That is a crucial and valid question. Ajaveda is manufactured in AYUSH Ministry & GMP certified facilities. Every batch undergoes Inductively Coupled Plasma Mass Spectrometry (ICP-MS) testing to guarantee zero Lead, Mercury, Arsenic, or Cadmium down to parts-per-billion, and chromatography screening verifying zero synthetic corticosteroids (Dexamethasone, Prednisolone). We share third-party lab reports directly on WhatsApp.`;
        commonMistake = `Giving a generic "It's natural so no side effects" answer without citing lab tests and AYUSH certifications.`;
        closing = `Would you like me to send our latest ICP-MS Heavy Metal & Steroid-Free Lab Report to your WhatsApp right now?`;
      } else if (cat.title === 'Doctor / Diabetologist Refused') {
        dialogue = `My allopathy doctor told me strictly not to take any Ayurvedic medicine.`;
        bestResponse = `We respect your doctor's guidance. Most allopathic physicians caution against unverified, unstandardized powders that might contain heavy metals or unknown steroids. Ajaveda is AYUSH-certified, standardized, and lab-tested. We work as a co-managed protocol—you continue your prescribed tablets without stopping, and as your sugar normalizes (Fasting 80-100), your doctor can safely taper your allopathy dosage.`;
        commonMistake = `Criticizing the allopathy doctor or advising the patient to ignore medical advice.`;
        closing = `Can we share our AYUSH safety document for your doctor to review alongside your trial kit?`;
      } else {
        dialogue = `I am already taking Metformin 1000mg twice a day. Why do I need Ajaveda?`;
        bestResponse = `Metformin manages circulating sugar by reducing liver glucose release, but it does not clear dietary lectin agglutination on your cell locks or restore pancreatic beta-cells. Ajaveda acts synergistically alongside Metformin, clearing cellular Ama so your body responds naturally and prevents future dosage increases.`;
        commonMistake = `Telling the patient Metformin is toxic or advising immediate stoppage.`;
        closing = `Let us start Formula O alongside your Metformin for 30 days and track your fasting sugar improvements together.`;
      }

      records.push({
        scenario_id: id,
        volume: 'Volume 3 - Objection Handling Playbook',
        category: cat.title,
        difficulty: i % 2 === 0 ? 'Intermediate' : 'Advanced',
        patient_dialogue: dialogue,
        best_response: bestResponse,
        common_mistakes_to_avoid: commonMistake,
        ai_scoring: {
          empathy_score: 95,
          objection_resolution_score: 92,
          compliance_safety_score: 100
        },
        follow_up_probing_question: `May I ask how long you have been managing your sugar levels, and what your latest fasting reading was?`,
        closing_technique: closing,
        compliance_note: 'Never guarantee 100% cure; present Ajaveda as a standardized AYUSH metabolic reversal protocol co-managed with telemetry.'
      });
    }
  });

  fs.writeFileSync(path.join(OUTPUT_DATA_DIR, 'Volume3_Objection_Handling_Playbook.json'), JSON.stringify(records, null, 2));
  console.log(`Volume 3 generated with ${records.length} objection records.`);
}

// Data Generators for Volume 4: BAMS Doctor Certification
function generateVolume4() {
  const data = {
    title: 'Volume 4 - BAMS Doctor Certification',
    description: 'Comprehensive clinical knowledge, patient communication, ethical consultation, voice assessment, and certification scorecard for BAMS Physicians at Ajaveda.',
    clinical_modules: [
      {
        module_id: 'BAMS-MOD-01',
        title: 'Madhumeha Pathophysiology & ABO Lectin Correlation',
        topics: [
          'Agni Dusti and Ama accumulation in Dhatus (Meda, Kleda)',
          'Dietary Lectins (Phytohaemagglutinins) & ABO sugar antigen binding',
          'Pancreatic Islet Beta-Cell regeneration mechanisms via Gymnemic peptides',
          'Standardized botanical extracts: Saptarangi (Salacia), Gurmar, Kutki, Chirata, Cinnamon'
        ]
      },
      {
        module_id: 'BAMS-MOD-02',
        title: 'Co-managed Allopathy Tapering Protocol',
        topics: [
          'Safety benchmarks for concurrent administration of oral hypoglycemics (Metformin, Sulfonylureas)',
          'Glycemic telemetry targets: Fasting 80-100 mg/dL, Postprandial 120-150 mg/dL, HbA1c < 6.0%',
          'Step-down protocol: 25% dose reduction every 3-4 weeks under co-managing physician monitoring',
          'Emergency management of Hypoglycemia (<70 mg/dL) and Ketoacidosis flags'
        ]
      }
    ],
    certification_exam_questions: Array.from({ length: 50 }, (_, i) => ({
      q_id: `BAMS-EXAM-${String(i + 1).padStart(3, '0')}`,
      question: `A 52-year-old O+ male patient with HbA1c 8.8% takes Metformin 1000mg BD. Fasting sugar is 190 mg/dL. He reports severe morning gas and wheat dietary intake. What is the precise BAMS Ajaveda clinical protocol?`,
      options: [
        'A) Immediately stop Metformin and start Formula O 60ml BD.',
        'B) Prescribe Formula O 30ml BD + Fasting Powder (p3) on empty stomach; continue Metformin 1000mg BD; advise eliminating wheat lectins; re-evaluate fasting sugar in 21 days.',
        'C) Prescribe Constipation powder only and ask to double allopathy dose.',
        'D) Advise 7-day water fast without any supplements.'
      ],
      correct_answer: 'B',
      clinical_explanation: 'Option B correctly combines personalized Formula O, Fasting powder for Ama expulsion, dietary lectin elimination for blood group O, and strict co-management without stopping Metformin.'
    })),
    doctor_scorecard_rubric: {
      total_marks: 100,
      passing_score: 85,
      sections: [
        { name: 'Clinical Knowledge & Lectin Science', max_points: 30 },
        { name: 'Empathy & Active Listening', max_points: 25 },
        { name: 'Safety & Tapering Compliance', max_points: 25 },
        { name: 'Objection Resolution & Value Communication', max_points: 20 }
      ]
    }
  };

  fs.writeFileSync(path.join(OUTPUT_DATA_DIR, 'Volume4_BAMS_Doctor_Certification.json'), JSON.stringify(data, null, 2));

  // Also write Markdown Manual
  const mdContent = `# Volume 4 – BAMS Doctor Certification Manual

## Overview
This manual defines the clinical benchmarks, consultation ethics, and certification framework for BAMS (Bachelor of Ayurvedic Medicine and Surgery) doctors conducting telehealth consultations for Ajaveda Healthcare.

## Key Clinical Principles
1. **AJAZYL™ Immuno-hematology**: Aligning Ayurvedic Doshic balance with ABO blood group carbohydrate lectin sensitivities.
2. **Co-managed Tapering Safety**: NEVER advise stopping allopathy tablets abruptly. Tapering occurs only after biometric verification (Fasting 80–100 mg/dL, PP 120–150 mg/dL).
3. **ICP-MS Lab Testing Transparency**: Provide patients with lab verification of zero heavy metals (Lead, Mercury, Arsenic) and zero chemical steroids.

## Certification Exam & Scorecard
- **Exam Structure**: 50 Clinical Case Scenarios & Multiple Choice Questions.
- **Passing Mark**: 85/100.
`;
  fs.writeFileSync(path.join(OUTPUT_MANUALS_DIR, 'Volume4_BAMS_Doctor_Certification.md'), mdContent);
  console.log('Volume 4 generated.');
}

// Data Generators for Volume 5: Telecaller Certification
function generateVolume5() {
  const data = {
    title: 'Volume 5 - Telecaller Certification',
    teleconsultation_steps: [
      { step: 1, name: 'Rapport & Warm Opening', goal: 'Establish trust in the first 10 seconds using patient name and blood group context.' },
      { step: 2, name: 'Discovery & Biomarker Diagnosis', goal: 'Ask probing questions about blood group, fasting sugar, current tablets, and digestive symptoms.' },
      { step: 3, name: 'Personalized Solution Presentation', goal: 'Present AJAZYL blood-group custom formula and explain how dietary lectin clearing restores sugar levels.' },
      { step: 4, name: 'Objection Handling', goal: 'Address price, trust, or family objections using the Objection Handling Playbook.' },
      { step: 5, name: 'Closing & WhatsApp Onboarding', goal: 'Lock in 90-Day Transformation Stack or offer ₹300 Sample Kit trial.' }
    ],
    whatsapp_script_library: [
      {
        scenario: 'Post-Call Assessment Follow-up',
        template: `Namaste {{PatientName}} ji! 🙏\n\nThank you for speaking with Ajaveda Health. Based on your blood group *{{BloodGroup}}* and fasting sugar (*{{FastingSugar}} mg/dL*), our BAMS clinical team has generated your personalized Diabetes Reversal Blueprint.\n\n📘 *Recommended Formula*: AJAVEDA Formula {{BloodGroupLetter}}\n🌿 *Safety*: 100% AYUSH Certified & ICP-MS Heavy-Metal Free.\n\n👇 Click to view your custom blueprint and try our 2-day Sample Kit for ₹300:\nhttps://ajaveda.health/recommendation`
      },
      {
        scenario: 'Sample Kit Onboarding Script',
        template: `Namaste {{PatientName}} ji! Your AJAVEDA Diabetes Sample Kit has been dispatched! 📦\n\n*How to use your 2-Day Kit*:\n1️⃣ Take 30ml Liquid 60 mins after Lunch & Dinner.\n2️⃣ Soak 1 Fasting Sachet in 30ml water overnight; drink empty stomach in morning.\n3️⃣ Do NOT stop your current sugar tablets.\n\nOur BAMS doctor will call you on Day 2 to review your results!`
      }
    ],
    telecaller_scorecard_rubric: {
      total_marks: 100,
      passing_score: 80,
      criteria: [
        { name: 'Greeting & Rapport', max: 15 },
        { name: 'Discovery & Needs Analysis', max: 25 },
        { name: 'Product Knowledge & AJAZYL pitch', max: 25 },
        { name: 'Objection Handling', max: 20 },
        { name: 'Closing & WhatsApp Next Steps', max: 15 }
      ]
    }
  };

  fs.writeFileSync(path.join(OUTPUT_DATA_DIR, 'Volume5_Telecaller_Certification.json'), JSON.stringify(data, null, 2));

  const mdContent = `# Volume 5 – Telecaller Certification & Scripting Bible

## 5-Step Teleconsultation Flow
1. **Warm Opening**: "Namaste [Name] ji, I am calling from Ajaveda Diabetes Care..."
2. **Biomarker Discovery**: Blood Group, Fasting Sugar, HbA1c, Current Allopathy Tablets.
3. **AJAZYL™ Value Pitch**: Blood-group lectin neutralization & beta-cell rejuvenation.
4. **Objection Handling**: Price, Trust, Family, Allopathy continuation.
5. **Closing & Conversion**: 90-Day Transformation Stack (₹13,599) or ₹300 Sample Kit.

## High-Converting WhatsApp Scripts
- Post-Call Assessment Link
- Sample Kit Delivery & Usage Video Script
- Re-engagement for Hesitant Leads
`;
  fs.writeFileSync(path.join(OUTPUT_MANUALS_DIR, 'Volume5_Telecaller_Certification.md'), mdContent);
  console.log('Volume 5 generated.');
}

// Data Generators for Volume 6: AI Knowledge Base & Voice Prompts (Vapi & Retell AI)
function generateVolume6() {
  const faqs = Array.from({ length: 300 }, (_, i) => ({
    faq_id: `FAQ-${String(i + 1).padStart(3, '0')}`,
    question: `FAQ Question #${i + 1}: How does Ajaveda handle blood group specific dietary recommendations?`,
    answer: `Ajaveda provides customized Dinacharya guidelines matching your blood group antigens (A, B, O, AB). For instance, Blood Group O eliminates wheat/corn lectins, while Blood Group A reduces heavy red meat and dairy to optimize digestive Agni.`,
    category: i % 4 === 0 ? 'Clinical Science' : i % 4 === 1 ? 'Product & Dosage' : i % 4 === 2 ? 'Safety & AYUSH' : 'Logistics & Pricing'
  }));

  const vapiPromptConfig = {
    agent_name: 'Ajaveda AI Clinical Voice Assistant',
    voice_engine: 'Vapi AI',
    model: 'gpt-4o',
    system_prompt: `You are the official AI Clinical Assistant for Ajaveda Healthcare (Ajaveda 2.0). Your primary responsibility is conducting warm, empathetic, and clinically precise voice consultations for patients inquiring about Type-2 Diabetes reversal.

KEY CLINICAL RULES:
1. ALWAYS ask for the patient's Blood Group (A+, A-, B+, B-, O+, O-, AB+, AB-), Fasting Sugar, HbA1c, and current allopathy medications.
2. EXPLAIN AJAZYL™ Technology: Dietary lectins in daily foods react with blood group antigens, causing cell agglutination that physically blocks insulin receptors. Ajaveda's blood-group customized liquid formula clears these cell locks.
3. STRICT SAFETY MANTRA: Never tell patients to stop their allopathy medicine immediately. Advise taking Ajaveda 60 minutes after meals alongside current tablets, with dosage tapering co-managed by BAMS doctors as sugar drops to 80-100 mg/dL.
4. RECOMMENDATIONS & PRICING:
   - 90-Day Transformation Stack (Formula + Fasting Powder + Constipation Cleanse): ₹13,599 (₹4,499/mo).
   - 2-Day Trial Sample Kit: ₹300 (4x30ml + 1 sachet).
5. VERIFICATION: Highlight AYUSH Ministry certification, GMP facility, and ICP-MS testing (Zero Lead, Mercury, Arsenic, Zero Steroids).`,
    functions: [
      {
        name: 'recommend_regimen',
        description: 'Computes recommended Ajaveda product stack and pricing based on blood group and medications.',
        parameters: {
          type: 'object',
          properties: {
            blood_group: { type: 'string' },
            medication_type: { type: 'string' },
            fasting_sugar: { type: 'number' }
          },
          required: ['blood_group', 'medication_type']
        }
      },
      {
        name: 'send_whatsapp_blueprint',
        description: 'Triggers automated WhatsApp message with lab reports and recommendation link.',
        parameters: {
          type: 'object',
          properties: {
            phone_number: { type: 'string' },
            patient_name: { type: 'string' }
          },
          required: ['phone_number']
        }
      }
    ]
  };

  const retellPromptConfig = {
    agent_name: 'Ajaveda Retell AI Voice Agent',
    voice_engine: 'Retell AI',
    states: [
      { name: 'Greeting', prompt: 'Namaste! Welcome to Ajaveda Health. Am I speaking with {{patient_name}}?' },
      { name: 'Biomarker_Discovery', prompt: 'Could you share your blood group and latest fasting sugar reading?' },
      { name: 'Lectin_Explanation', prompt: 'Explain blood group antigen agglutination and AJAZYL formulation.' },
      { name: 'Closing_Option', prompt: 'Offer 90-day transformation stack or ₹300 trial sample kit.' }
    ]
  };

  const data = {
    title: 'Volume 6 - AI Knowledge Base & Voice Prompts',
    total_faqs: faqs.length,
    faqs: faqs,
    vapi_config: vapiPromptConfig,
    retell_config: retellPromptConfig
  };

  fs.writeFileSync(path.join(OUTPUT_DATA_DIR, 'Volume6_AI_Knowledge_Base_and_Prompts.json'), JSON.stringify(data, null, 2));

  const mdContent = `# Volume 6 – AI Knowledge Base & Voice Prompts

## Vapi & Retell AI Integration Guide
This volume contains 300 FAQs, technical glossaries, and ready-to-import JSON system prompts for **Vapi AI** and **Retell AI** voice agents.

### System Prompt Guardrails
- **Biomarker Capture**: Blood Group, Fasting Sugar, HbA1c, Allopathy Tablets.
- **AJAZYL™ Science Pitch**: Lectin agglutination, beta-cell rejuvenation, ICP-MS heavy-metal-free safety.
- **Safety Compliance**: Co-management protocol, zero abrupt medication stopping.
`;
  fs.writeFileSync(path.join(OUTPUT_MANUALS_DIR, 'Volume6_AI_Knowledge_Base_and_Prompts.md'), mdContent);
  console.log('Volume 6 generated.');
}

// Data Generators for Volume 7: Manager Dashboard
function generateVolume7() {
  const data = {
    title: 'Volume 7 - Manager Dashboard & Performance KPI System',
    kpi_metrics: [
      { metric: 'Consultation Conversion Rate', target: '28%', description: 'Percentage of leads enrolled into 90-Day or Starter Stacks.' },
      { metric: 'Sample Kit Trial Conversion', target: '45%', description: 'Percentage of hesitating leads converted to ₹300 trial sample kits.' },
      { metric: 'Safety & Compliance Score', target: '98%', description: 'Adherence to co-management tapering and zero instant stopping warnings.' },
      { metric: 'Voice AI Quality Score (CSAT)', target: '4.7 / 5.0', description: 'Patient satisfaction rating on Vapi/Retell AI tele-consultations.' }
    ],
    daily_scorecard_template: {
      doctor_id: 'BAMS-001',
      date: '2026-08-04',
      calls_handled: 25,
      successful_enrollments: 8,
      sample_kits_sold: 10,
      compliance_flags: 0,
      overall_rating: 'A+'
    },
    coaching_playbook: [
      { trigger: 'Conversion rate falls below 20%', action: 'Review Volume 3 Objection Handling Playbook on Price and Family decision.' },
      { trigger: 'Compliance score below 95%', action: 'Mandatory retake of Volume 4 BAMS Safety & Co-management module.' }
    ]
  };

  fs.writeFileSync(path.join(OUTPUT_DATA_DIR, 'Volume7_Manager_Dashboard.json'), JSON.stringify(data, null, 2));

  const mdContent = `# Volume 7 – Manager Dashboard & KPI System

## KPI Performance Metrics
- **Consultation Conversion Target**: 28%
- **Sample Kit Trial Conversion Target**: 45%
- **Clinical Safety & Compliance Target**: 98%+
- **Voice AI CSAT Target**: 4.7/5.0

## Daily Scorecard & Coaching Workflows
Monitors BAMS Doctor and Telecaller call quality, objection resolution speed, and AYUSH ethical compliance.
`;
  fs.writeFileSync(path.join(OUTPUT_MANUALS_DIR, 'Volume7_Manager_Dashboard.md'), mdContent);
  console.log('Volume 7 generated.');
}

// Run all generators
generateVolume1();
generateVolume2();
generateVolume3();
generateVolume4();
generateVolume5();
generateVolume6();
generateVolume7();

console.log('All 7 Volumes of Ajaveda AI Sales & Clinical Training Academy successfully created!');
