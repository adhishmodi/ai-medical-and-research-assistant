export type Source = {
  title: string;
  organization: string;
  description: string;
  url?: string;
  category?: "research" | "guidance";
  publicationYear?: string;
  studyType?: string;
  evidenceLevel?: "high" | "moderate" | "limited" | "not_applicable";
  relevance?: number;
  relevanceMethod?: "keyword_overlap" | "vector_similarity";
};

export type AssistantAnswer = {
  topic: string;
  summary: string;
  keyInformation: string[];
  considerations: string[];
  whenToSeekCare?: string[];
  sources: Source[];
};

export const EXAMPLE_QUESTIONS = [
  "What is hypertension?",
  "What are the symptoms of type 2 diabetes?",
  "Explain insulin resistance.",
  "What are the major risk factors for cardiovascular disease?",
  "What does current research say about hypertension?",
];

const hypertension: AssistantAnswer = {
  topic: "Hypertension",
  summary:
    "Hypertension, commonly called high blood pressure, is a long-term condition in which the pressure of blood against artery walls stays elevated. In most adults it is defined as a repeated office reading at or above 130/80 mmHg (ACC/AHA) or 140/90 mmHg (ESC/ESH). It usually causes no symptoms, which is why it is often detected only through routine measurement.",
  keyInformation: [
    "Blood pressure is reported as systolic (during the heartbeat) over diastolic (between beats), measured in millimetres of mercury.",
    "Roughly 90–95% of cases are primary (essential) hypertension, with no single identifiable cause; the remainder are secondary to kidney disease, endocrine disorders, sleep apnoea, or certain medicines.",
    "Sustained elevation increases the long-term risk of stroke, heart failure, coronary artery disease, chronic kidney disease, and vascular dementia.",
    "Population-level contributors include high dietary sodium, low potassium intake, excess body weight, physical inactivity, alcohol use, and chronic stress.",
    "Diagnosis generally requires several readings on separate occasions, and often home or 24-hour ambulatory monitoring to exclude white-coat or masked hypertension.",
  ],
  considerations: [
    "A single high reading is not a diagnosis; measurement technique, cuff size, caffeine, and recent activity all shift results.",
    "Thresholds and treatment targets differ between international guidelines and are adjusted for age, pregnancy, diabetes, and kidney function.",
    "Management is individualised and typically combines lifestyle measures with medication decisions made by a clinician.",
  ],
  whenToSeekCare: [
    "Very high readings (for example above 180/120 mmHg) accompanied by chest pain, breathlessness, severe headache, visual change, weakness, or confusion warrant emergency care.",
    "Persistent elevated home readings should be reviewed by a healthcare professional rather than self-managed.",
  ],
  sources: [
    {
      title: "Hypertension — Fact Sheet",
      organization: "World Health Organization",
      description:
        "Global overview of definitions, prevalence, complications, and population-level prevention strategies.",
      url: "https://www.who.int/news-room/fact-sheets/detail/hypertension",
    },
    {
      title: "High Blood Pressure — Health Topics",
      organization: "National Heart, Lung, and Blood Institute (NIH)",
      description:
        "Patient-oriented reference on causes, diagnosis, monitoring, and long-term management of high blood pressure.",
      url: "https://www.nhlbi.nih.gov/health/high-blood-pressure",
    },
    {
      title:
        "2017 ACC/AHA Guideline for the Prevention, Detection, Evaluation, and Management of High Blood Pressure in Adults",
      organization: "American College of Cardiology / American Heart Association",
      description:
        "Clinical practice guideline that introduced the 130/80 mmHg diagnostic threshold used in much of current literature.",
      url: "https://www.ahajournals.org/doi/10.1161/HYP.0000000000000065",
    },
  ],
};

const hypertensionResearch: AssistantAnswer = {
  topic: "Current research directions in hypertension",
  summary:
    "Recent hypertension research focuses on tighter blood-pressure targets, better measurement outside the clinic, simplified combination therapy, and device-based approaches for resistant cases. Findings are still debated, and guideline bodies weigh benefit against risks such as falls and kidney function decline.",
  keyInformation: [
    "Intensive-target trials such as SPRINT reported cardiovascular benefit from lower systolic targets in selected higher-risk adults, alongside more treatment-related adverse events.",
    "Out-of-office measurement (home and 24-hour ambulatory monitoring) is increasingly treated as the reference standard for diagnosis and follow-up.",
    "Single-pill combination therapy is being studied as a way to improve adherence and reach targets faster than sequential single-drug escalation.",
    "Renal denervation has returned to investigation for treatment-resistant hypertension, with sham-controlled trials showing modest average reductions.",
    "Sodium-reduction strategies, including potassium-enriched salt substitutes, have shown population-level cardiovascular benefit in large trials.",
  ],
  considerations: [
    "Trial populations are selected; results do not transfer uniformly to older adults, people with frailty, or those with advanced kidney disease.",
    "Guideline recommendations lag behind individual trials and vary by region.",
    "This is a general research overview, not an assessment of any specific treatment for any individual.",
  ],
  sources: [
    {
      title: "A Randomized Trial of Intensive versus Standard Blood-Pressure Control (SPRINT)",
      organization: "New England Journal of Medicine",
      description:
        "Landmark trial comparing intensive and standard systolic blood-pressure targets in high-risk adults.",
      url: "https://www.nejm.org/doi/full/10.1056/NEJMoa1511939",
    },
    {
      title: "2023 ESH Guidelines for the Management of Arterial Hypertension",
      organization: "European Society of Hypertension",
      description:
        "Current European guidance on diagnosis, measurement methods, and stepwise treatment strategy.",
      url: "https://www.eshonline.org/guidelines/",
    },
    {
      title: "Hypertension Research Literature",
      organization: "PubMed / National Library of Medicine",
      description: "Searchable index of peer-reviewed primary research and systematic reviews.",
      url: "https://pubmed.ncbi.nlm.nih.gov/?term=hypertension",
    },
  ],
};

const diabetesManagement: AssistantAnswer = {
  topic: "Diabetes Mellitus Diagnosis and Management",
  summary:
    "Diabetes mellitus is a group of metabolic disorders characterised by persistent hyperglycaemia. The main forms are type 1 diabetes (autoimmune beta-cell destruction and usually absolute insulin deficiency), type 2 diabetes (progressive insulin resistance with inadequate beta-cell compensation), and gestational diabetes. Diagnosis is made with laboratory glucose or HbA1c testing; management combines individualised glucose-lowering treatment, nutrition and activity measures, cardiovascular and kidney risk reduction, and screening for complications. This is educational information, not a diagnosis of an individual case.",
  keyInformation: [
    "Diagnostic thresholds in non-pregnant adults include HbA1c ≥6.5% (48 mmol/mol), fasting plasma glucose ≥126 mg/dL (7.0 mmol/L), 2-hour plasma glucose ≥200 mg/dL (11.1 mmol/L) during a 75-g oral glucose tolerance test, or random plasma glucose ≥200 mg/dL with classic hyperglycaemic symptoms or hyperglycaemic crisis.",
    "Unless hyperglycaemia is unequivocal (for example, classic symptoms with a qualifying random plasma glucose), an abnormal result should generally be confirmed with a repeat test. If two different tests disagree, repeat the test that was above its diagnostic threshold.",
    "HbA1c reflects average glycaemia over roughly the previous 2–3 months, but may be misleading with some anaemias, haemoglobin variants, recent blood loss or transfusion, pregnancy, and advanced kidney disease; plasma glucose criteria may be preferable in those settings.",
    "Type 1 diabetes often presents with polyuria, polydipsia, weight loss, fatigue, and sometimes diabetic ketoacidosis. Type 2 diabetes may be asymptomatic for years and is frequently detected through risk-based screening.",
    "Initial assessment commonly includes symptoms and duration, medication history, weight and blood pressure, HbA1c/glucose, kidney function and urine albumin, lipid profile, cardiovascular risk, foot assessment, and retinal screening arrangements.",
    "Management is person-centred: nutrition, regular physical activity, weight management where appropriate, sleep and tobacco support, diabetes self-management education, and a shared treatment plan. Glucose-lowering medicine selection depends on diabetes type, glycaemic level, cardiovascular disease, heart failure, kidney disease, weight goals, adverse-effect risk, cost, and patient preference.",
    "Type 1 diabetes requires insulin replacement. Type 2 diabetes may require one or more glucose-lowering medicines; classes such as metformin, SGLT2 inhibitors, GLP-1 receptor agonists, and insulin have different indications, benefits, contraindications, and risks. A clinician should select and adjust treatment rather than relying on a generic regimen.",
    "Long-term care includes monitoring glycaemia, blood pressure and lipids; kidney, eye and foot checks; vaccination and cardiovascular risk reduction; and assessment for neuropathy, retinopathy, nephropathy, and cardiovascular disease.",
  ],
  considerations: [
    "A single borderline result, home glucometer reading, or symptom pattern is not enough to establish a diagnosis. Results must be interpreted with laboratory methods, clinical context, and pregnancy status.",
    "HbA1c diagnostic thresholds and glucose targets are not interchangeable. Individual treatment targets vary with age, frailty, pregnancy, comorbidities, hypoglycaemia risk, and personal goals.",
    "Do not start, stop, or change prescribed diabetes medicines or insulin based on this summary. Insulin and some glucose-lowering medicines can cause serious hypoglycaemia if used incorrectly.",
    "Sudden weight loss, vomiting, abdominal pain, deep or rapid breathing, fruity-smelling breath, dehydration, drowsiness, or confusion can indicate diabetic ketoacidosis or another hyperglycaemic emergency and need urgent assessment.",
    "Pregnancy, suspected type 1 diabetes, children/adolescents, severe kidney or liver disease, recurrent hypoglycaemia, and rapidly worsening glucose require tailored clinician-led evaluation.",
  ],
  whenToSeekCare: [
    "Arrange a clinical assessment and laboratory testing if diabetes is suspected or screening results are abnormal; seek prompt review for persistent excessive thirst, frequent urination, unexplained weight loss, blurred vision, or recurrent infections.",
    "Seek emergency medical care for vomiting with abdominal pain, rapid/deep breathing, fruity breath, severe dehydration, confusion, fainting, or inability to keep fluids down.",
    "Treat severe hypoglycaemia (seizure, unconsciousness, or inability to swallow safely) as an emergency; do not give food or drink by mouth to someone who cannot swallow.",
  ],
  sources: [
    {
      title: "Diabetes Tests & Diagnosis",
      organization: "National Institute of Diabetes and Digestive and Kidney Diseases (NIDDK)",
      description:
        "Specific clinical information on HbA1c, fasting plasma glucose, oral glucose tolerance, random plasma glucose, and confirmation of diabetes diagnosis.",
      url: "https://www.niddk.nih.gov/health-information/diabetes/overview/tests-diagnosis",
    },
    {
      title: "Diabetes — Fact Sheet",
      organization: "World Health Organization",
      description:
        "Overview of diabetes types, complications, prevention, diagnosis, and management at a population-health level.",
      url: "https://www.who.int/news-room/fact-sheets/detail/diabetes",
    },
    {
      title: "Type 2 Diabetes",
      organization: "National Health Service (NHS)",
      description:
        "Patient-facing information about type 2 diabetes, symptoms, diagnosis, treatment, and ongoing management.",
      url: "https://www.nhs.uk/conditions/type-2-diabetes/",
    },
  ],
};

const diabetesSymptoms: AssistantAnswer = {
  topic: "Type 2 diabetes — commonly reported symptoms",
  summary:
    "Type 2 diabetes develops gradually, and many people have no noticeable symptoms for years. When symptoms do appear they usually reflect sustained high blood glucose and its effect on fluid balance, energy use, healing, and nerves.",
  keyInformation: [
    "Increased thirst (polydipsia) and frequent urination (polyuria), often more noticeable at night.",
    "Persistent fatigue and reduced energy despite adequate rest.",
    "Increased hunger, sometimes with unintended weight loss.",
    "Blurred vision that fluctuates with glucose levels.",
    "Slow-healing cuts, recurrent skin, gum, or urinary infections.",
    "Tingling, numbness, or burning in the hands or feet, suggesting peripheral neuropathy.",
    "Darkened velvety skin patches (acanthosis nigricans), often on the neck or armpits, associated with insulin resistance.",
  ],
  considerations: [
    "These symptoms are non-specific and occur in many other conditions; they cannot confirm or exclude diabetes.",
    "Diagnosis relies on laboratory testing such as fasting plasma glucose, HbA1c, or an oral glucose tolerance test.",
    "A substantial share of cases are found through screening rather than symptoms, particularly in people with risk factors such as family history, higher body weight, or a history of gestational diabetes.",
  ],
  whenToSeekCare: [
    "Arrange testing with a healthcare professional if several of these symptoms persist.",
    "Seek urgent care for vomiting, rapid breathing, abdominal pain, fruity-smelling breath, drowsiness, or confusion — these can indicate a diabetic emergency.",
  ],
  sources: [
    {
      title: "Symptoms & Causes of Diabetes",
      organization: "National Institute of Diabetes and Digestive and Kidney Diseases (NIH)",
      description:
        "Reference description of symptoms, risk factors, and diagnostic testing for diabetes.",
      url: "https://www.niddk.nih.gov/health-information/diabetes/overview/symptoms-causes",
    },
    {
      title: "Diabetes — Fact Sheet",
      organization: "World Health Organization",
      description:
        "Global summary of diabetes types, common presentations, complications, and prevention.",
      url: "https://www.who.int/news-room/fact-sheets/detail/diabetes",
    },
    {
      title: "Standards of Care in Diabetes",
      organization: "American Diabetes Association",
      description:
        "Annually updated clinical standards covering screening thresholds and diagnostic criteria.",
      url: "https://diabetesjournals.org/care",
    },
  ],
};

const insulinResistance: AssistantAnswer = {
  topic: "Insulin resistance",
  summary:
    "Insulin resistance is a state in which muscle, fat, and liver cells respond less effectively to insulin, so the pancreas secretes more of it to keep blood glucose within range. It is a central mechanism in type 2 diabetes, metabolic syndrome, and non-alcoholic fatty liver disease.",
  keyInformation: [
    "Insulin normally signals cells to take up glucose from the blood and signals the liver to stop producing glucose.",
    "When signalling is blunted, beta cells compensate with higher insulin output (hyperinsulinaemia); blood glucose can stay normal during this phase.",
    "If beta-cell compensation eventually falls short, glucose rises into prediabetes and then type 2 diabetes ranges.",
    "Contributing factors include excess visceral fat, physical inactivity, sleep deprivation, chronic low-grade inflammation, certain medicines such as corticosteroids, and genetic predisposition.",
    "Associated findings can include raised triglycerides, low HDL cholesterol, raised blood pressure, fatty liver, and polycystic ovary syndrome.",
    "Regular physical activity increases glucose uptake by muscle through pathways that are partly independent of insulin.",
  ],
  considerations: [
    "There is no single routine clinical test; research measures such as HOMA-IR or the euglycaemic clamp are mostly used in studies.",
    "Insulin resistance is a physiological state rather than a formal diagnosis on its own, and its severity varies widely.",
    "Interpretation of related lab results should be done by a clinician in the context of the whole clinical picture.",
  ],
  sources: [
    {
      title: "Insulin Resistance & Prediabetes",
      organization: "National Institute of Diabetes and Digestive and Kidney Diseases (NIH)",
      description:
        "Overview of the mechanism, associated conditions, and evidence on lifestyle factors.",
      url: "https://www.niddk.nih.gov/health-information/diabetes/overview/what-is-diabetes/prediabetes-insulin-resistance",
    },
    {
      title: "Metabolic Syndrome",
      organization: "National Heart, Lung, and Blood Institute (NIH)",
      description:
        "Describes the cluster of metabolic findings frequently seen alongside insulin resistance.",
      url: "https://www.nhlbi.nih.gov/health/metabolic-syndrome",
    },
    {
      title: "Insulin Resistance Research Literature",
      organization: "PubMed / National Library of Medicine",
      description: "Peer-reviewed research on mechanisms, measurement, and clinical associations.",
      url: "https://pubmed.ncbi.nlm.nih.gov/?term=insulin+resistance",
    },
  ],
};

const cvdRisk: AssistantAnswer = {
  topic: "Cardiovascular disease risk factors",
  summary:
    "Cardiovascular disease risk is usually described as a combination of modifiable factors — those that respond to behaviour or treatment — and non-modifiable factors such as age, sex, and genetics. Risk is estimated from the whole profile rather than any single measurement.",
  keyInformation: [
    "Modifiable: high blood pressure, elevated LDL cholesterol, smoking and tobacco exposure, diabetes or high blood glucose, excess body weight, physical inactivity, unhealthy diet, and excess alcohol intake.",
    "Non-modifiable: increasing age, family history of premature cardiovascular disease, genetic conditions such as familial hypercholesterolaemia, and sex-related differences in risk pattern and presentation.",
    "Contributing conditions: chronic kidney disease, obstructive sleep apnoea, chronic inflammatory diseases such as rheumatoid arthritis, and adverse pregnancy outcomes including pre-eclampsia.",
    "Social and environmental factors — air pollution, chronic psychosocial stress, and limited access to care — measurably influence population risk.",
    "Clinicians commonly combine factors into an estimated 10-year risk score (for example PREVENT, SCORE2, or QRISK) to guide discussion.",
  ],
  considerations: [
    "Risk scores are population estimates and do not predict what will happen to any individual.",
    "Different calculators are validated for different regions and age ranges, so results are not directly comparable.",
    "Which factors matter most varies with the overall profile, and prevention decisions belong with a healthcare professional.",
  ],
  sources: [
    {
      title: "Cardiovascular Diseases (CVDs) — Fact Sheet",
      organization: "World Health Organization",
      description: "Global burden, principal behavioural risk factors, and prevention priorities.",
      url: "https://www.who.int/news-room/fact-sheets/detail/cardiovascular-diseases-(cvds)",
    },
    {
      title: "Understand Your Risks to Prevent a Heart Attack",
      organization: "American Heart Association",
      description:
        "Plain-language breakdown of modifiable and non-modifiable cardiovascular risk factors.",
      url: "https://www.heart.org/en/health-topics/heart-attack/understand-your-risks-to-prevent-a-heart-attack",
    },
    {
      title: "2021 ESC Guidelines on Cardiovascular Disease Prevention in Clinical Practice",
      organization: "European Society of Cardiology",
      description: "Guidance on risk estimation frameworks and stepwise prevention strategy.",
      url: "https://www.escardio.org/Guidelines",
    },
  ],
};

const fallback = (_question: string): AssistantAnswer => ({
  topic: "Medical information request",
  summary: `Live AI generation is temporarily unavailable, and this question does not match a prepared offline medical reference. No specific diagnosis, treatment recommendation, or source has been fabricated. Please retry when the live AI service is available; seek a qualified clinician for personal medical concerns.`,
  keyInformation: [
    "The assistant could not prepare a reliable, question-specific medical explanation for this request.",
    "Do not use this unavailable-response notice to make decisions about symptoms, diagnosis, or treatment.",
  ],
  considerations: [
    "Medical decisions depend on clinical history, examination, laboratory results, and relevant guidelines.",
    "No generic platform homepage is presented as evidence for this question.",
  ],
  whenToSeekCare: [
    "Contact a healthcare professional for personal medical concerns. Seek emergency care for severe or rapidly worsening symptoms.",
  ],
  sources: [],
});

type Entry = { keywords: string[][]; answer: AssistantAnswer };

const ENTRIES: Entry[] = [
  {
    keywords: [
      ["hypertension", "research"],
      ["hypertension", "current"],
      ["blood pressure", "research"],
    ],
    answer: hypertensionResearch,
  },
  {
    keywords: [["hypertension"], ["high blood pressure"], ["blood pressure"]],
    answer: hypertension,
  },
  {
    keywords: [
      ["diabetes", "diagnosis"],
      ["diabetes", "management"],
      ["diabetes mellitus"],
      ["diabetes", "treatment"],
      ["hba1c"],
      ["a1c"],
      ["glycated hemoglobin"],
      ["blood glucose"],
      ["blood sugar"],
      ["prediabetes"],
    ],
    answer: diabetesManagement,
  },
  { keywords: [["insulin resistance"], ["insulin-resistance"]], answer: insulinResistance },
  { keywords: [["diabetes"], ["type 2"], ["blood sugar"]], answer: diabetesSymptoms },
  { keywords: [["cardiovascular"], ["heart disease"], ["cvd"]], answer: cvdRisk },
];

export function getMockAnswer(question: string): AssistantAnswer {
  const q = question.toLowerCase();
  for (const entry of ENTRIES) {
    if (entry.keywords.some((group) => group.every((word) => q.includes(word)))) {
      return entry.answer;
    }
  }
  return fallback(question);
}

export const SAFETY_NOTICE =
  "This information is provided for educational purposes and is not a diagnosis or a substitute for professional medical advice.";
