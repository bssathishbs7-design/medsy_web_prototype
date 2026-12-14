// Logbook data layer (ported from Sathish services/*): storage, workflow, sample data and policies.
import { createContext, useContext, useSyncExternalStore } from "react";
import {
  isLogbookSampleMode,
  logbookRequest,
  SAMPLE_READ_ONLY,
  setLogbookSampleMode,
  uploadLogbookPhoto,
} from "./logbookApi";

/** A random id. crypto.randomUUID() exists only on secure pages (https or localhost), so fall back to
 * crypto.getRandomValues(), which works everywhere, when the app is opened over plain http. */
export const newId = () =>
  typeof crypto.randomUUID === "function"
    ? crypto.randomUUID()
    : ([1e7] + -1e3 + -4e3 + -8e3 + -1e11).replace(/[018]/g, (c) =>
        (c ^ (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (c / 4)))).toString(16),
      );

/* ---------- logbookSchemas.js ---------- */
/** Category forms transcribed from Digital Logbook.dc.html, 19 September 2026.
 * Prototype field keys map to existing app keys to preserve saved records.
 * @typedef {{key:string,label:string,type:string,required:boolean,options?:string[],wide:boolean,hint?:string}} LogbookField
 */
const categoryAliases = {
  simulation: "slab",
  vertical: "vi",
  horizontal: "hi",
  journal: "jc",
  practical: "prac",
  clerkship: "clerk",
  emergency: "emerg",
  museum: "spec",
};
const fieldAliases = {
  compNo: "competency",
  pid: "patientId",
  dx: "diagnosis",
  admit: "admission",
  level: "participation",
  sno: "serial",
  dateDone: "date",
  dateVisit: "date",
  dateSurvey: "date",
};
/** @returns {Array<{title:string,note?:string,locked?:boolean,fields:LogbookField[]}>} */
export function getLogbookGroups(category, subject, remedial = false) {
  // Real subjects are keyed by id; form rules match on the subject's display name.
  if (subject) subject = subjectLabel(subject);
  if (category === "community")
    return [
      {
        title: "Previous community record",
        fields: [
          { key: "topic", label: "Topic", type: "text", required: true },
          {
            key: "village",
            label: "Village / community",
            type: "text",
            required: true,
          },
          {
            key: "reflection",
            label: "Learning reflection",
            type: "textarea",
            required: true,
            wide: true,
          },
        ],
      },
    ];
  const groups = prototypeGroups(
    remedial && category === "cert"
      ? "remedial"
      : categoryAliases[category] || category,
    subject,
  );
  return groups.map((group, index) => ({
    ...group,
    fields: group.fields.map((field) => ({
      ...field,
      key: fieldAliases[field.k] || field.k,
      type:
        field.type === "area"
          ? "textarea"
          : ["choice", "toggle", "select"].includes(field.type)
            ? "select"
            : field.type,
      options: field.options?.filter((option) => typeof option === "string"),
      required:
        !group.locked &&
        (index === 0
          ? field.type !== "area" && !field.optional
          : !!field.required),
      wide:
        field.type === "area" ||
        [
          "activity",
          "topic",
          "depts",
          "findings",
          "vaccines",
          "outcome",
        ].includes(field.k),
    })),
  }));
}
function prototypeGroups(catId, subject) {
  const t = (k, label, type, extra) => ({
    k,
    label,
    type: type || "text",
    ...(extra || {}),
  });
  const area = (k, label) => ({ k, label, type: "area" });
  const toggle = (k, label, options) => ({ k, label, type: "toggle", options });
  const sel = (k, label, options) => ({
    k,
    label,
    type: "select",
    options: [{ value: "", label: "Awaiting faculty" }, ...options],
  });
  // learner-editable pick list for 3+ or long options (a segmented toggle would not fit a phone)
  const choice = (k, label, options) => ({
    k,
    label,
    type: "choice",
    options: [{ value: "", label: "Choose one" }, ...options],
  });
  const ROLE = ["Attended", "Presented"];
  const PA = ["P · Presented", "A · Attended"],
    YN = ["Yes", "No"],
    PN = ["P · Presented", "N · Not presented"];
  const refl3 = [
    area("r1", "What Happened? (What did you learn during the whole process?)"),
    area("r2", "So What? (How did this learning influence you?)"),
    area(
      "r3",
      "What Next? (How do you plan to make best use of your learning?)",
    ),
  ];
  const RATING = [
      "M · Meets expectations",
      "B · Below expectations",
      "E · Exceeds expectations",
    ],
    DECISION = ["C · Certified", "R · Repeat", "Re · Remedial"];
  const reflVisit = [
    area("r1", "What Happened? (What did you learn from the whole visit?)"),
    area("r2", "So What? (How did this learning influence you?)"),
    area(
      "r3",
      "What Next? (How do you plan to make best use of your learning?)",
    ),
  ];
  const refl4 = [
    area("q1", "What happened? What did you learn?"),
    area("q2", "What does the experience mean? Why?"),
    area("q3", "How valuable was the learning experience?"),
    area("q4", "How will you apply your learning?"),
  ];
  const ageHint = { hint: "e.g. 34 / F" };
  switch (catId) {
    case "skill":
      return [
        {
          title: "Record",
          fields: [
            t("compNo", "Competency No."),
            t("activity", "Name of the Activity"),
            t("dateDone", "Date Completed", "date"),
          ],
        },
      ];
    case "sdl": {
      // WEEK is specific to the DVL logbook — shown only when the subject is Dermatology, Venereology & Leprosy
      const dvl = /derma|venere|lepr|DVL/i.test(subject || "");
      return [
        {
          title: "Record",
          note: dvl
            ? "The DVL logbook records the teaching week for each SDL session."
            : "",
          fields: [
            ...(dvl ? [t("week", "WEEK")] : []),
            t("compNo", "Competency No."),
            t("topic", "Topic"),
            t("dateDone", "Date Completed", "date"),
          ],
        },
      ];
    }
    case "cert": {
      const anat = [
        "Human Anatomy",
        "Anatomy",
        "Physiology",
        "Biochemistry",
      ].includes(subject);
      return [
        {
          title: "Record",
          note: anat
            ? `${subject} is a Phase I foundation subject — “Number required to certify” is not recorded.`
            : "",
          fields: [
            t("compNo", "Competency No."),
            t("activity", "Name of the Activity"),
            ...(anat
              ? []
              : [t("numReq", "Number required to certify", "number")]),
            t("dateDone", "Date Completed", "date"),
          ],
        },
        {
          title: "Faculty grading",
          locked: true,
          note: "Completed by the certifying faculty after verification. Read-only for learners.",
          fields: [
            sel("attempt", "Attempt at Activity (F/R/Re)", [
              "F · First",
              "R · Repeat",
              "Re · Remedial",
            ]),
            sel("rating", "Rating (M/B/E)", RATING),
            sel("decision", "Decision of Faculty (C/R/Re)", DECISION),
          ],
        },
      ];
    }
    case "remedial":
      return [
        {
          title: "Record",
          note: "Counts as a further attempt at the same certifiable competency.",
          fields: [
            t("compNo", "Competency No."),
            t("activity", "Name of Activity"),
            t("dateDone", "Date completed", "date"),
          ],
        },
        {
          title: "Faculty grading",
          locked: true,
          note: "Completed by the certifying faculty after verification. Read-only for learners.",
          fields: [
            sel("attempt", "Attempt at Activity (R/Re)", [
              "R · Repeat",
              "Re · Remedial",
            ]),
            sel("rating", "Rating (M/B/E)", RATING),
            sel("decision", "Decision of Faculty (C/R/Re)", DECISION),
          ],
        },
      ];
    case "ece":
      return [
        {
          title: "Record",
          fields: [
            t("compNo", "Competency No."),
            t("topic", "Topic"),
            t("dateDone", "Date Completed", "date"),
          ],
        },
        {
          title: "Reflective writing on ECE",
          note: "Signed off by the facilitator (Initial of Facilitator).",
          fields: refl4,
        },
      ];
    case "aetcom":
      return [
        {
          title: "Record",
          fields: [
            t("moduleNo", "Module No."),
            t("topic", "Topic"),
            t("dateDone", "Date Completed", "date"),
          ],
        },
        {
          title: "Reflective writing on AETCOM session",
          note: "Filed against the Module No. above. Signed off by the facilitator (Initial of Facilitator / Signature of Faculty).",
          fields: refl4,
        },
      ];
    case "vi":
      return [
        {
          title: "Record",
          fields: [
            t("compNo", "Competency No."),
            t("topic", "Topic"),
            t("dateDone", "Date Completed", "date"),
            t("depts", "Integrated department(s)"),
          ],
        },
      ];
    case "hi":
      return [
        {
          title: "Record",
          note: "Integration with a department of the same phase (vertical integration is logged separately).",
          fields: [
            t("compNo", "Competency No."),
            t("topic", "Topic"),
            t("dateDone", "Date Completed", "date"),
            t("depts", "Integrated department(s)", "text", {
              hint: "Same-phase department(s)",
            }),
          ],
        },
      ];
    case "sgt":
      return [
        {
          title: "Record",
          fields: [
            choice("sessionType", "Type of session", [
              "Tutorial",
              "Seminar",
              "Symposium",
              "Small group discussion",
            ]),
            t("topic", "Topic"),
            t("dateDone", "Date", "date"),
            toggle("role", "Role", ROLE),
          ],
        },
      ];
    case "jc":
      return [
        {
          title: "Record",
          fields: [
            choice("sessionType", "Type of session", [
              "Journal club",
              "Clinico-pathological conference (CPC)",
              "Grand round",
              "Mortality & morbidity meeting",
            ]),
            t("topic", "Topic / case"),
            t("dateDone", "Date", "date"),
            toggle("role", "Role", ROLE),
          ],
        },
      ];
    case "prac":
      return [
        {
          title: "Record",
          fields: [
            t("exerciseNo", "Exercise No."),
            t("activity", "Title of the exercise"),
            t("dateDone", "Date", "date"),
            area("observation", "Observation / result"),
          ],
        },
      ];
    case "slab":
      return [
        {
          title: "Record",
          note: "Practice on models and simulators — the certifiable performance on a patient is logged as a Certifiable Skill Competency.",
          fields: [
            t("activity", "Skill practised"),
            t("station", "Station / model", "text", {
              hint: "e.g. IV arm trainer, airway mannequin",
            }),
            t("dateDone", "Date", "date"),
            t("attemptNo", "Attempt No.", "number"),
          ],
        },
      ];
    case "proc":
      return [
        {
          title: "Record",
          note: "Every procedure seen in the posting, with your level of participation.",
          fields: [
            t("activity", "Procedure"),
            t("pid", "Patient ID"),
            t("date", "Date", "date"),
            choice("level", "Level of participation", [
              "O · Observed",
              "A · Assisted",
              "PS · Performed under supervision",
              "PI · Performed independently",
            ]),
          ],
        },
      ];
    case "emerg":
      return [
        {
          title: "Record",
          fields: [
            t("date", "Date of duty", "date"),
            toggle("shift", "Shift", ["Day", "Evening", "Night"]),
            t("cases", "No. of cases seen", "number"),
            area("notable", "Notable case / learning"),
          ],
        },
      ];
    case "obg":
      return [
        {
          title: "Record",
          fields: [
            choice("recordType", "Type of record", [
              "Delivery witnessed",
              "Delivery conducted (supervised)",
              "Antenatal case examined",
              "Partograph plotted",
            ]),
            t("pid", "Patient ID"),
            t("parity", "Age / parity", "text", { hint: "e.g. 26 / G2P1" }),
            t("date", "Date", "date"),
            t("outcome", "Diagnosis / outcome"),
          ],
        },
      ];
    case "imm":
      return [
        {
          title: "Record",
          fields: [
            choice("sessionType", "Type of session", [
              "Immunisation clinic",
              "Well-baby clinic",
              "Growth monitoring",
            ]),
            t("date", "Date", "date"),
            t("children", "No. of children seen", "number"),
            t("vaccines", "Vaccines given / observations"),
          ],
        },
      ];
    case "pm":
      return [
        {
          title: "Record",
          fields: [
            choice("recordType", "Type of record", [
              "Postmortem witnessed",
              "Medico-legal case",
              "Court visit",
            ]),
            t("caseNo", "PM / case No."),
            t("date", "Date", "date"),
            t("findings", "Cause of death / findings"),
          ],
        },
      ];
    case "pharm":
      return [
        {
          title: "Record",
          fields: [
            choice("exerciseType", "Type of exercise", [
              "Prescription writing / audit",
              "Adverse drug reaction (ADR) report",
              "P-drug exercise",
              "Critical appraisal of drug promotional literature",
            ]),
            t("activity", "Drug(s) / case"),
            t("dateDone", "Date", "date"),
            area("summary", "Summary of the exercise"),
          ],
        },
      ];
    case "chs":
      return [
        {
          title: "Record",
          fields: [
            choice("activityType", "Type of activity", [
              "Clinico-social case study",
              "Health education / IEC session",
              "Health camp",
              "School health visit",
            ]),
            t("place", "Place"),
            t("date", "Date", "date"),
            t("beneficiaries", "Participants / beneficiaries", "number"),
            area("findings", "Key findings / learning"),
          ],
        },
      ];
    case "spec":
      return [
        {
          title: "Record",
          fields: [
            t("specimenNo", "Specimen / slide No."),
            t("activity", "Diagnosis / identification"),
            t("dateDone", "Date", "date"),
          ],
        },
      ];
    case "ccp":
      return [
        {
          title: "Record",
          fields: [
            t("serial", "Serial No.", "number"),
            t("date", "Date", "date"),
            t("pid", "Patient ID"),
            t("ageGender", "Age/Gender", "text", ageHint),
            t("dx", "Diagnosis"),
            toggle("pa", "Case Presented/Attended Write P/A", PA),
          ],
        },
        {
          title: "Reflections: Clinical Case Presentation",
          note: "Serial No., Patient ID, Age/Gender, Diagnosis and Date carry over from the record above. Faculty signs and dates the reflection on verification.",
          fields: refl3,
        },
      ];
    case "clerk":
      return [
        {
          title: "Record",
          fields: [
            t("sno", "S.No", "number"),
            t("pid", "Patient ID"),
            t("ageGender", "Age/Gender", "text", ageHint),
            t("provDx", "Provisional Diagnosis"),
            t("admit", "Date of admission of the patient", "date"),
            t("discharge", "Date of discharge of the patient", "date"),
          ],
        },
      ];
    case "fap":
      return [
        {
          title: "Record",
          fields: [
            t("place", "Place of visit"),
            t("families", "Total no of families allotted", "number"),
            t("dateVisit", "Date of visit", "date"),
            t("members", "No of members in each family", "text", {
              hint: "e.g. 4, 6, 3",
            }),
            area("findings", "Key findings"),
            toggle("followUp", "Follow up visit Done or not (Yes/No)", YN),
          ],
        },
      ];
    case "fvs":
      return [
        {
          title: "Documentation of survey",
          note: "Day, village and data count apply to survey days — leave them blank for a PHC, CHC, Anganwadi, Subcentre, CSSD or industrial visit and fill the reflection below.",
          fields: [
            t("day", "Day", "text", { optional: true }),
            t("village", "Name of village", "text", { optional: true }),
            t("dateSurvey", "Date of survey / visit", "date"),
            t("dataCount", "No of Data collection done", "number", {
              optional: true,
            }),
            area("analysis", "Analysis done"),
            toggle("pn", "Presented/Not presented Write P/N", PN),
          ],
        },
        {
          title: "Reflections of field visit",
          note: "Applies to PHC, CHC, Anganwadi, Subcentre, CSSD and industrial visits. Date and presented (Y/N) carry over from the documentation above; faculty signs and dates the reflection on verification.",
          fields: [
            t("serial", "Serial Number", "number"),
            t("place", "Place of visit", "text", {
              hint: "e.g. Kunnamangalam PHC",
              required: true,
            }),
            ...reflVisit,
          ],
        },
      ];
    case "ach":
      return [
        {
          title: "Record",
          fields: [
            t("sno", "S.No", "number"),
            t("activity", "Name of the Activity"),
          ],
        },
      ];
    default:
      return [];
  }
}

/* ---------- logbookCatalog.js ---------- */
/**
 * Subject and category labels follow the supplied Logbook screenshots.
 * `name` is the persisted subject key; `label` is its display name. Keeping
 * Human Anatomy as the key preserves older local entries without migration.
 * Category schemas and subject restrictions follow the supplied HTML prototype.
 * Competency requirements remain sample data.
 */
const baseCategories = [
  {
    id: "skill",
    name: "Skill competency",
    shortName: "Skill competency",
    group: "Skills & procedures",
  },
  {
    id: "cert",
    name: "Certifiable skill competency",
    shortName: "Certifiable skill",
    group: "Skills & procedures",
  },
  {
    id: "simulation",
    name: "Skills lab / Simulation session",
    shortName: "Simulation",
    group: "Skills & procedures",
  },
  {
    id: "proc",
    name: "Procedures observed / assisted / performed",
    shortName: "Procedure",
    group: "Skills & procedures",
  },
  {
    id: "ece",
    name: "Early clinical exposure (ECE)",
    shortName: "Early clinical exposure",
    group: "Teaching-learning",
  },
  {
    id: "aetcom",
    name: "Attitude, ethics & communication (AETCOM module)",
    shortName: "AETCOM",
    group: "Teaching-learning",
  },
  {
    id: "vertical",
    name: "Vertical integration",
    shortName: "Vertical integration",
    group: "Teaching-learning",
  },
  {
    id: "horizontal",
    name: "Horizontal integration",
    shortName: "Horizontal integration",
    group: "Teaching-learning",
  },
  {
    id: "sdl",
    name: "Self-directed learning (SDL)",
    shortName: "Self-directed learning",
    group: "Teaching-learning",
  },
  {
    id: "sgt",
    name: "Small group teaching (Tutorial / Seminar / SGD)",
    shortName: "Small group teaching",
    group: "Teaching-learning",
  },
  {
    id: "journal",
    name: "Journal club / CPC / Grand round",
    shortName: "Journal club / CPC",
    group: "Teaching-learning",
  },
  {
    id: "practical",
    name: "Practical / Laboratory exercise",
    shortName: "Practical exercise",
    group: "Teaching-learning",
  },
  {
    id: "ccp",
    name: "Clinical case presentation",
    shortName: "Case presentation",
    group: "Clinical postings",
  },
  {
    id: "clerkship",
    name: "Clinical clerkship",
    shortName: "Clinical clerkship",
    group: "Clinical postings",
  },
  {
    id: "emergency",
    name: "Emergency / Casualty duty",
    shortName: "Emergency duty",
    group: "Clinical postings",
  },
  {
    id: "museum",
    subjects: ["Human Anatomy", "Pathology", "Microbiology"],
    name: "Museum & specimen study (Anatomy / Pathology / Microbiology)",
    shortName: "Specimen study",
    group: "Department records",
  },
  {
    id: "obg",
    name: "Labour room & antenatal record (OBGY)",
    group: "Clinical postings",
    subjects: ["Obstetrics and Gynaecology"],
  },
  {
    id: "imm",
    name: "Immunisation & well-baby clinic (Paediatrics)",
    group: "Clinical postings",
    subjects: ["Paediatrics"],
  },
  {
    id: "pm",
    name: "Postmortem & medico-legal record (Forensic Medicine)",
    group: "Clinical postings",
    subjects: ["Forensic Medicine and Toxicology"],
  },
  {
    id: "fap",
    name: "Family adoption program",
    group: "Community medicine",
    subjects: ["Community Medicine"],
  },
  {
    id: "fvs",
    name: "Field visit",
    group: "Community medicine",
    subjects: ["Community Medicine"],
  },
  {
    id: "chs",
    name: "Community health activity",
    group: "Community medicine",
    subjects: ["Community Medicine"],
  },
  {
    id: "pharm",
    name: "Prescription & pharmacovigilance exercise",
    group: "Department records",
    subjects: ["Pharmacology"],
  },
  {
    id: "ach",
    name: "Curricular & co-curricular achievements",
    group: "Other",
  },
  // Existing community records remain readable/editable; this is not a new-entry option.
  {
    id: "community",
    name: "Community visits",
    group: "Previous categories",
    fields: ["topic", "village", "reflection"],
    legacy: true,
  },
];

export const FIELDS = {
  competency: {
    label: "Competency number",
    required: true,
    placeholder: "Enter competency code",
  },
  activity: {
    label: "Activity",
    required: true,
    placeholder: "What did you practise?",
  },
  participation: {
    label: "Participation",
    type: "select",
    options: ["Observed", "Assisted", "Performed"],
  },
  reflection: {
    label: "Learning reflection",
    type: "textarea",
    required: true,
    placeholder: "What did you learn, and what would you improve?",
  },
  topic: {
    label: "Topic",
    required: true,
    placeholder: "Enter the topic or session title",
  },
  patientId: { label: "Patient reference ID", required: true },
  diagnosis: { label: "Diagnosis", required: true },
  admission: { label: "Admission date", type: "date", required: true },
  discharge: { label: "Discharge date", type: "date" },
  village: { label: "Village / community", required: true },
};

/** Resolve the same definition for form inputs and saved record labels. */
export function getLogbookField(category, key, subject) {
  return (
    getLogbookGroups(category, subject)
      .flatMap((group) => group.fields)
      .find((field) => field.key === key) || FIELDS[key]
  );
}
export const CATEGORIES = baseCategories.map((category) => ({
  ...category,
  fields: category.legacy
    ? category.fields
    : getLogbookGroups(category.id)
        .filter((group) => !group.locked)
        .flatMap((group) => group.fields.map((field) => field.key)),
}));
/** Preserve a selected historical category even when it belongs to another subject. */
export function availableLogCategories(subject, selected = "") {
  return CATEGORIES.filter(
    (category) =>
      category.id === selected ||
      // Every category is offered under every subject (the design's per-subject lists are not applied).
      !category.legacy,
  );
}

export const SKILL_ACTIVITIES_SUBJECT = "Skill Activities";
const subjectRows = [
  ["Human Anatomy", "Anatomy", "Phase I", "AN"],
  // Real Skill Assessment activities carry no subject, so they are grouped here.
  [SKILL_ACTIVITIES_SUBJECT, SKILL_ACTIVITIES_SUBJECT, "Skills", "SK"],
  ["Physiology", "Physiology", "Phase I", "PY"],
  ["Biochemistry", "Biochemistry", "Phase I", "BI"],
  ["Pathology", "Pathology", "Phase II", "PA"],
  ["Microbiology", "Microbiology", "Phase II", "MI"],
  ["Pharmacology", "Pharmacology", "Phase II", "PH"],
  [
    "Forensic Medicine and Toxicology",
    "Forensic Medicine and Toxicology",
    "Phase II",
    "FM",
  ],
  ["Community Medicine", "Community Medicine", "Phase II", "CM"],
  ["General Medicine", "General Medicine", "Phase III", "IM"],
  ["General Surgery", "General Surgery", "Phase III", "SU"],
  [
    "Obstetrics and Gynaecology",
    "Obstetrics and Gynaecology",
    "Phase III",
    "OG",
  ],
  ["Paediatrics", "Paediatrics", "Phase III", "PE"],
  ["Ophthalmology", "Ophthalmology", "Phase III", "OP"],
  ["Otorhinolaryngology (ENT)", "Otorhinolaryngology (ENT)", "Phase III", "EN"],
  ["Orthopaedics", "Orthopaedics", "Phase III", "OR"],
  [
    "Dermatology, Venereology and Leprosy",
    "Dermatology, Venereology and Leprosy",
    "Phase III",
    "DR",
  ],
  ["Psychiatry", "Psychiatry", "Phase III", "PS"],
  ["Anaesthesiology", "Anaesthesiology", "Phase III", "AS"],
  [
    "Radiology (Radio-diagnosis)",
    "Radiology (Radio-diagnosis)",
    "Phase III",
    "RD",
  ],
];
const sampleSkills = {
  AN: [
    { code: "AN1.2", name: "Identify anatomical landmarks", required: 2 },
    { code: "AN1.5", name: "Demonstrate upper limb anatomy", required: 2 },
  ],
  PY: [
    { code: "PY2.7", name: "Perform blood group determination", required: 2 },
  ],
  PA: [
    { code: "PA2.1", name: "Examine a peripheral blood smear", required: 2 },
  ],
  CM: [
    {
      code: "CM3.1",
      name: "Conduct a community health assessment",
      required: 2,
    },
  ],
  IM: [
    { code: "IM1.1", name: "Take a clinical history", required: 3 },
    { code: "IM1.2", name: "Perform a general examination", required: 2 },
  ],
  SU: [{ code: "SU1.1", name: "Demonstrate aseptic technique", required: 2 }],
};
export const SUBJECTS = subjectRows.map(([name, label, phase, code]) => ({
  name,
  label,
  phase,
  code,
  subtitle: {
    "Phase I": "Pre-clinical",
    "Phase II": "Para-clinical",
    "Phase III": "Clinical",
    Skills: "Assigned skill activities",
  }[phase],
  categories: code === "SK" ? ["skill", "cert"] : CATEGORIES.filter(
    (category) =>
      (!category.legacy || name === "Community Medicine") &&
      (!category.subjects || category.subjects.includes(name)),
  ).map((category) => category.id),
  skills: sampleSkills[code] || [],
}));
export const subjectLabel = (name, subjectName) => {
  const resolved = String(subjectName ?? name ?? "").trim();
  if (!resolved) return "";
  return SUBJECTS.find((subject) => subject.name === resolved)?.label || resolved;
};

/** Recent shortcuts come from saved records; never infer a user's selection. */
export function recentLogCategories(entries) {
  const ids = [...entries]
    .sort((a, b) =>
      (b.updatedAt || b.submittedAt || b.date || "").localeCompare(
        a.updatedAt || a.submittedAt || a.date || "",
      ),
    )
    .map((entry) => entry.cat);
  return [...new Set(ids)]
    .map((id) =>
      CATEGORIES.find((category) => category.id === id && !category.legacy),
    )
    .filter(Boolean)
    .slice(0, 3);
}

/** Prepare a selection change without mutating form state; report only fields that would lose content. */
export function changeLogSelection(form, key, value) {
  const next = {
    ...form,
    [key]: value,
    fAck: false,
    values: { ...form.values },
  };
  const category = CATEGORIES.find((item) => item.id === next.cat);
  const retained = new Set(
    category?.legacy
      ? category.fields
      : getLogbookGroups(next.cat, next.subject)
          .filter((group) => !group.locked)
          .flatMap((group) => group.fields.map((field) => field.key)),
  );
  const removed = [];
  for (const field of Object.keys(next.values)) {
    if (
      !retained.has(field) ||
      (key === "subject" && field === "competency" && value !== form.subject)
    ) {
      if (String(next.values[field] || "").trim())
        removed.push(
          getLogbookField(form.cat, field, form.subject)?.label || field,
        );
      delete next.values[field];
    }
  }
  return { form: next, removed };
}

/* ---------- logbookPeople.js ---------- */
/** Local account catalogue. An API adapter must replace this with the authenticated
 * user and authorised memberships; changing a preview account is not authentication. */
export const LEARNERS = [
  {
    id: "MC2568",
    registerId: "MC2568",
    name: "Karthik Subramanian",
    role: "Student",
  },
  { id: "MC2569", registerId: "MC2569", name: "Ananya Rao", role: "Student" },
  { id: "MC2570", registerId: "MC2570", name: "Arjun Patel", role: "Student" },
];
const assignedSubjects = [
  "General Medicine",
  "Human Anatomy",
  "Physiology",
  "Pathology",
  "Community Medicine",
];
export const REVIEWERS = [
  {
    id: "RM",
    name: "Dr R. Menon",
    departments: ["General Medicine", "Human Anatomy"],
    role: "Faculty",
  },
  {
    id: "AS",
    name: "Dr A. Sharma",
    departments: ["Physiology", "Pathology"],
    role: "Faculty",
  },
  {
    id: "PK",
    name: "Dr P. Kumar",
    departments: ["Community Medicine", "General Medicine"],
    role: "Faculty",
  },
  ...SUBJECTS.filter((subject) => !assignedSubjects.includes(subject.name)).map(
    (subject) => ({
      id: `FAC-${subject.code}`,
      name: `${subject.label} faculty`,
      departments: [subject.name],
      role: "Faculty",
    }),
  ),
  {
    id: "HOD",
    name: "Previous head of department",
    departments: [],
    role: "HoD",
  },
  ...SUBJECTS.map((subject) => ({
    id: `HOD-${subject.code}`,
    name: `${subject.label} head of department`,
    departments: [subject.name],
    role: "HoD",
  })),
  { id: "DEAN", name: "Dean", departments: [], role: "Dean" },
  { id: "DIRECTOR", name: "Director", departments: [], role: "Director" },
];
export const belongsTo = (entry, studentId) =>
  (entry.studentId || "MC2568") === studentId;
export const learnerName = (id) =>
  LEARNERS.find((person) => person.id === (id || "MC2568"))?.name || id;
export const learnerRegisterId = (id) =>
  LEARNERS.find((person) => person.id === (id || "MC2568"))?.registerId ||
  id ||
  "MC2568";
export const actorName = (id) =>
  REVIEWERS.find((person) => person.id === id)?.name || learnerName(id) || id;
export const isGraded = (entry) => ["cert", "remedial"].includes(entry.cat);
export const visibleTo = (entry) => entry.status !== "Draft";
export const actionable = (entry, actor) =>
  Boolean(
    actor &&
    visibleTo(entry) &&
    entry.status === "Pending" &&
    entry.faculty === actor.id &&
    actor.departments.includes(entry.subject),
  );
export const eligibleReviewers = (subject) =>
  REVIEWERS.filter((person) => person.departments.includes(subject));
/** A remedial resolves only its owner's original subject, category and competency. */
export const matchesRemedial = (parent, child) =>
  child.linkedTo === parent.id &&
  belongsTo(child, parent.studentId || "MC2568") &&
  child.subject === parent.subject &&
  child.cat === parent.cat &&
  (child.values.competency || child.values.activity) ===
    (parent.values.competency || parent.values.activity);
export const awaitingRemedial = (entry, entries) =>
  entry.status === "Returned" &&
  !entries.some(
    (child) => matchesRemedial(entry, child) && child.status !== "Draft",
  );
export const waitingDays = (entry) =>
  Math.max(
    0,
    Math.floor(
      (Date.now() - Date.parse(entry.submittedAt || `${entry.date}T00:00:00`)) /
        86400000,
    ),
  );
export const overdueEntry = (entry) =>
  entry.status === "Pending" && waitingDays(entry) > 7;

/* ---------- skillLogbookSample.js ---------- */
/** Shared demo assignments used by Skills and Logbook on a fresh session. */
export const SKILL_SAMPLE_ASSIGNMENTS = [
  {
    id: "sample-skill-blood-group",
    sourceActivityId: "sample-blood-group",
    title: "Determine blood group and RBC indices",
    subject: "Physiology",
    competency: "PY2.7",
    certifiable: true,
    facultyId: "AS",
  },
  {
    id: "sample-skill-landmarks",
    sourceActivityId: "sample-landmarks",
    title: "Identify anatomical landmarks",
    subject: "Human Anatomy",
    competency: "AN1.2",
    certifiable: false,
    facultyId: "RM",
  },
].map((activity) => ({
  ...activity,
  type: "OSCE",
  marks: "Nil",
  assignedAt: "2026-10-06T09:00:00+05:30",
  createdDate: "06/10/2026",
  year: "First Year",
  sgt: "Demo cohort",
  assignedTo: "First Year",
  students: LEARNERS.map((student) => ({ ...student })),
  studentCount: LEARNERS.length,
  status: "Assigned",
  action: "Start Activity",
  tone: "primary",
  activityData: {
    activity: {
      id: activity.sourceActivityId,
      name: activity.title,
      marks: "Nil",
      certifiable: activity.certifiable,
    },
    record: { subject: activity.subject, competency: activity.competency },
  },
  examData: {
    durationMinutes: 30,
    modules: {
      checklist: [
        {
          id: `${activity.id}-preparation`,
          text: "Explain the procedure and prepare the equipment.",
          marks: "0",
        },
        { id: `${activity.id}-perform`, text: activity.title, marks: "0" },
      ],
      questions: [],
      form: [],
      scaffolding: [],
    },
  },
}));

/* ---------- skillLogbook.js ---------- */
export const isSkillEntry = (entry) => entry?.source === "skills";
export const isSkillEntryId = (id) => String(id).startsWith("skill-log:");
export const skillCertifiable = (assignment) =>
  Boolean(
    assignment.certifiable ??
    assignment.isCertifiable ??
    assignment.examData?.certifiable ??
    assignment.examData?.isCertifiable ??
    assignment.activityData?.activity?.certifiable ??
    assignment.activityData?.activity?.isCertifiable,
  );

/** Assignment roster is explicit. The local demo uses the same named accounts as
 * Logbook; production must supply authenticated cohort membership from its API.
 * @param {Object} assignment
 * @returns {{id:string,registerId:string,name:string}[]}
 */
export function skillStudents(assignment) {
  const roster =
    assignment.students ??
    assignment.studentIds?.map((id) => ({ id })) ??
    (assignment.studentId && !assignment.submittedAt
      ? [{ id: assignment.studentId, name: assignment.studentName }]
      : LEARNERS);
  return roster.map((student) =>
    typeof student === "string"
      ? { id: student, registerId: student, name: student }
      : {
          ...student,
          id: String(student.id ?? student.registerId),
          registerId: String(student.registerId ?? student.id),
        },
  );
}

export function normaliseSkillAssignment(assignment) {
  const record = assignment.activityData?.record || {};
  const competency = assignment.competency || record.competency || "";
  const subject =
    SUBJECTS.find((item) =>
      [item.name, item.label].includes(assignment.subject || record.subject),
    ) ||
    SUBJECTS.find((item) => item.code === competency.match(/^[A-Z]+/)?.[0]);
  return {
    ...assignment,
    subject: subject?.name || assignment.subject || record.subject || "",
    competency: competency.match(/^[A-Z]+\d+(?:\.\d+)?/)?.[0] || competency,
    students: skillStudents(assignment),
    studentCount: skillStudents(assignment).length,
    certifiable: skillCertifiable(assignment),
    assignedAt: assignment.assignedAt || new Date().toISOString(),
    marks:
      assignment.marks ?? assignment.activityData?.activity?.marks ?? "Nil",
  };
}

const decision = (row) =>
  row?.rowStatus === "Completed"
    ? {
        "decision-completed": "Completed",
        "decision-repeat": "Repeat",
        "decision-remedial": "Remedial",
      }[row.decisionId] ||
      (["Completed", "Repeat", "Remedial"].includes(row.resultStatus)
        ? row.resultStatus
        : null)
    : null;
const studentMatches = (row, student) =>
  [student.id, student.registerId].includes(String(row.studentId)) ||
  [student.id, student.registerId].includes(String(row.registerId));

/** Read-only projection: one stable entry per assignment/student/attempt. Repeated
 * reads and duplicate evaluation saves never allocate another attempt.
 * @param {Object[]} assignments Each has id, subject, competency, certifiable,
 * students:[{id,registerId,name}], submissions:[{studentId,attemptNumber,submittedAt}].
 * @param {Object[]} evaluations Each has activityId, studentId, attemptNumber,
 * rowStatus, decisionId, submittedAt, itemSummaries and optional marks/feedback.
 * @returns {Object[]} Logbook records; Skills remains the only writable source.
 */
export function projectSkillEntries(assignments, evaluations) {
  return assignments.flatMap((assignment) => {
    const normal = normaliseSkillAssignment(assignment);
    if (!normal.subject) return [];
    return normal.students.flatMap((student) => {
      const rows = evaluations.filter(
        (row) =>
          String(row.activityId) === String(normal.id) &&
          studentMatches(row, student),
      );
      const byAttempt = new Map();
      for (const row of rows) {
        const number = Math.max(1, Number(row.attemptNumber) || 1);
        const previous = byAttempt.get(number);
        if (
          !previous ||
          String(row.submittedAt || "") > String(previous.submittedAt || "")
        )
          byAttempt.set(number, row);
      }
      const submissions = (
        normal.submissions || (normal.submittedAt ? [normal] : [])
      ).filter((row) => studentMatches(row, student));
      const attempts = new Set([
        1,
        ...byAttempt.keys(),
        ...submissions.map((row) => Number(row.attemptNumber) || 1),
      ]);
      for (const [number, row] of byAttempt)
        if (["Repeat", "Remedial"].includes(decision(row)))
          attempts.add(number + 1);
      return [...attempts]
        .sort((a, b) => a - b)
        .map((attemptNumber) => {
          const evaluation = byAttempt.get(attemptNumber);
          const submission = submissions.find(
            (row) => (Number(row.attemptNumber) || 1) === attemptNumber,
          );
          const status =
            decision(evaluation) ||
            (submission || evaluation ? "Awaiting evaluation" : "To do");
          const date = (
            evaluation?.submittedAt ||
            submission?.submittedAt ||
            normal.assignedAt
          ).slice(0, 10);
          return {
            id: `skill-log:${normal.id}:${student.id}:${attemptNumber}`,
            source: "skills",
            sourceAssignmentId: normal.id,
            sourceActivityId: normal.sourceActivityId || normal.id,
            studentId: student.id,
            studentName: student.name,
            subject: normal.subject,
            cat: normal.certifiable ? "cert" : "skill",
            status,
            date,
            attemptNumber,
            faculty: normal.facultyId || "",
            values: {
              competency: normal.competency,
              activity: normal.title,
              attemptNumber: String(attemptNumber),
            },
            extra: {
              facultyRemarks: evaluation?.feedback || evaluation?.remarks || "",
              comments: [],
            },
            performance: evaluation || null,
            questionGroups: groupSkillQuestions(normal.examData),
            submissionItems: Object.values(normal.examData?.modules || {})
              .filter(Array.isArray)
              .flat()
              .flatMap((item) => {
                const answer =
                  submission?.answers?.questions?.[item.id] ??
                  submission?.answers?.scaffolding?.[item.id];
                const responses = (item.responses || [])
                  .map((response) => ({
                    label: response.label,
                    answer: submission?.answers?.forms?.[response.id],
                  }))
                  .filter((response) => response.answer);
                return answer || responses.length
                  ? [
                      {
                        id: item.id,
                        label:
                          item.text ||
                          item.prompt ||
                          item.questionText ||
                          item.title,
                        answer:
                          answer ||
                          responses
                            .map(
                              (response) =>
                                `${response.label}: ${response.answer}`,
                            )
                            .join("\n"),
                      },
                    ]
                  : [];
              }),
            marksEnabled: !["nil", "disabled"].includes(
              String(normal.marks).toLowerCase(),
            ),
            submittedAt: submission?.submittedAt,
            verifiedAt: decision(evaluation) ? evaluation.submittedAt : null,
            assignment: {
              by: normal.facultyId || "",
              assignedAt: normal.assignedAt,
              instructions:
                "Managed in Skills. This Logbook record is read-only.",
            },
          };
        });
    });
  });
}

const QUESTION_TYPE_ORDER = ["MCQ", "True or False", "Fill in the Blanks", "Numeric", "Calculation", "Observation", "Descriptive"];

/** Group a skill's questions by type for the read-only Logbook record. */
export function groupSkillQuestions(examData) {
  const modules = examData?.modules || {};
  const toItem = (item, index) => ({
    id: String(item.id ?? index),
    text: item.questionText || item.prompt || item.text || item.title || item.label || `Item ${index + 1}`,
    marks: item.marks,
    // Labels may already carry a letter ("A. 60"); the record view adds its own.
    options: (item.options || []).map((option) =>
      String(option?.label ?? option?.text ?? option).replace(/^[A-Z][.)]\s+/, ""),
    ),
  });
  const byType = new Map();
  (modules.questions || []).forEach((item, index) => {
    const type = item.type || "Descriptive";
    if (!byType.has(type)) byType.set(type, []);
    byType.get(type).push(toItem(item, index));
  });
  const questionGroups = [...byType]
    .sort(([a], [b]) => (QUESTION_TYPE_ORDER.indexOf(a) + 1 || 99) - (QUESTION_TYPE_ORDER.indexOf(b) + 1 || 99))
    .map(([type, items]) => ({ type, items }));
  return [
    ...questionGroups,
    { type: "Form", items: (modules.form || []).map(toItem) },
    { type: "Scaffolded questions", items: (modules.scaffolding || []).map(toItem) },
    { type: "Faculty checklist", items: (modules.checklist || []).map(toItem) },
  ].filter((group) => group.items.length);
}

/** Resolve the student's latest attempt for My Skill Activity and exam launch. */
export function studentSkillActivities(assignments, evaluations, studentId) {
  const entries = projectSkillEntries(assignments, evaluations).filter(
    (entry) => entry.studentId === studentId,
  );
  return assignments.flatMap((assignment) => {
    const latest = entries
      .filter((entry) => entry.sourceAssignmentId === assignment.id)
      .at(-1);
    if (!latest) return [];
    const student = skillStudents(assignment).find(
      (item) => item.id === studentId,
    );
    const scheduleLocked =
      Number(assignment.nextAttemptNumber) === latest.attemptNumber &&
      (assignment.nextAttemptStatus === "needs_schedule" ||
        (assignment.nextAttemptStatus === "scheduled" &&
          Date.parse(assignment.scheduledAt) > Date.now()));
    return [
      {
        ...assignment,
        studentId,
        studentName: student?.name,
        attemptNumber: latest.attemptNumber,
        attemptCount: `${latest.attemptNumber} / ${latest.attemptNumber}`,
        tone:
          latest.status === "To do" && !scheduleLocked
            ? "primary"
            : "secondary",
        status:
          latest.status === "To do"
            ? "Assigned"
            : latest.status === "Awaiting evaluation"
              ? "Live Activity"
              : "Completed",
        action:
          latest.status === "To do"
            ? scheduleLocked
              ? "Yet to Start"
              : "Start Activity"
            : latest.status === "Awaiting evaluation"
              ? "Awaiting evaluation"
              : "View Results",
      },
    ];
  });
}

/* ---------- logbookPolicy.js ---------- */
/** Shared local workflow rules. The API must enforce the same rules using authenticated identities. */
export const LOGBOOK_TEXT_LIMIT = 500;
export const isLoggedEntry = (entry) =>
  [
    "Pending",
    "Approved",
    "Returned",
    "Completed",
    "Repeat",
    "Remedial",
  ].includes(entry.status);
/** Shared entry prerequisites for faculty readiness and learner submission. */
export function signoffEligibility(entries) {
  const pending = entries.filter((entry) =>
    ["Pending", "To do", "Awaiting evaluation"].includes(entry.status),
  ).length;
  const approved = entries.filter((entry) =>
    ["Approved", "Completed"].includes(entry.status),
  ).length;
  return {
    pending,
    approved,
    allowed: !pending && approved > 0,
    reason: pending
      ? `Clear pending entries and assigned tasks first (${pending} remaining).`
      : !approved
        ? "At least one approved entry is required before final approval."
        : "",
  };
}
/** A confirmation is valid only for the exact approval round and step reviewed. */
export const signoffVersion = (record) =>
  JSON.stringify([
    record?.status || "Not ready",
    record?.step,
    ["Submitted", "Returned", "Completed"].includes(record?.status)
      ? record.chain
      : null,
    record?.submittedAt,
    record?.history || [],
  ]);
export const entrySubjectLocked = (entry, signoffs = []) =>
  signoffs.some(
    (record) =>
      record.studentId === (entry.studentId || "MC2568") &&
      record.subject === entry.subject &&
      ["Submitted", "Completed"].includes(record.status),
  );
export const subjectApproval = (state, studentId, subject) =>
  (state?.workflow || state)?.signoffs?.[`${studentId}:${subject}`];
export function subjectWriteBlock(state, studentId, subject) {
  const status = subjectApproval(state, studentId, subject)?.status;
  return status === "Completed"
    ? "This subject logbook is signed off. Its records cannot be changed."
    : status === "Submitted"
      ? "This subject logbook is awaiting final approval. Its records are read-only until it is returned."
      : "";
}
export function assertSubjectWritable(state, studentId, subject) {
  const reason = subjectWriteBlock(state, studentId, subject);
  if (reason) throw new Error(reason);
}
/** Existing longer content may remain unchanged or be shortened; new content uses the agreed limit. */
export const textLimitFor = (previous) =>
  Math.max(LOGBOOK_TEXT_LIMIT, String(previous || "").length);
export const validLogbookText = (value, previous = "") =>
  String(value || "").length <= LOGBOOK_TEXT_LIMIT ||
  (String(value || "").length <= String(previous || "").length &&
    String(previous || "").length > LOGBOOK_TEXT_LIMIT);
export function assertLogbookText(value, label, previous = "") {
  if (!validLogbookText(value, previous))
    throw new Error(
      `${label}: use no more than ${LOGBOOK_TEXT_LIMIT} characters. Existing longer text can be kept or shortened.`,
    );
}

/* ---------- logbookTitles.js ---------- */
const join = (values) => values.filter(Boolean).join(" · ");
/** Category-aware identifiers used by learner titles and faculty activity grouping. */
export function activityParts(entry) {
  const v = entry.values || {};
  switch (entry.cat) {
    case "cert":
    case "skill":
    case "remedial":
      return [v.competency, v.activity];
    case "ece":
    case "sdl":
    case "vertical":
    case "horizontal":
      return [v.competency, v.topic];
    case "aetcom":
      return [v.moduleNo && `Module ${v.moduleNo}`, v.topic];
    case "practical":
      return [v.exerciseNo && `Exercise ${v.exerciseNo}`, v.activity];
    case "museum":
      return [v.specimenNo, v.activity];
    case "journal":
    case "sgt":
      return [v.sessionType, v.topic];
    case "proc":
      return [v.activity, v.participation];
    case "simulation":
      return [v.activity, v.station];
    case "emergency":
      return [v.shift && `${v.shift} duty`, v.cases && `${v.cases} cases`];
    case "obg":
      return [v.recordType, v.patientId, v.outcome];
    case "imm":
      return [
        v.sessionType,
        v.children && `${v.children} children`,
        v.vaccines,
      ];
    case "pm":
      return [v.recordType, v.caseNo, v.findings];
    case "pharm":
      return [v.exerciseType, v.activity];
    case "ccp":
      return [v.diagnosis, v.ageGender];
    case "clerkship":
      return [v.provDx, v.ageGender];
    case "chs":
      return [v.activityType, v.place];
    case "fap":
      return [v.place, v.families && `${v.families} families`];
    case "fvs":
      return [v.day && `Day ${v.day}`, v.village || v.place];
    default:
      return [
        v.activity ||
          v.topic ||
          v.diagnosis ||
          v.provDx ||
          v.notable ||
          v.place,
      ];
  }
}
export const entryTitle = (entry) =>
  join(activityParts(entry)) ||
  CATEGORIES.find((category) => category.id === entry.cat)?.shortName ||
  CATEGORIES.find((category) => category.id === entry.cat)?.name ||
  "Untitled entry";
export const activityKey = (entry) =>
  JSON.stringify([
    entry.cat,
    ...activityParts(entry).map((value) =>
      String(value || "")
        .trim()
        .toLowerCase(),
    ),
  ]);
export const attestationLabel = (category) =>
  ({
    ece: "Facilitator confirmation",
    aetcom: "Facilitator / faculty confirmation",
    ccp: "Facilitator / faculty confirmation",
    fvs: "Facilitator / faculty confirmation",
  })[category] || "Faculty confirmation";

/* ---------- logbookSample.js ---------- */
export const FACULTY = REVIEWERS;
export const STUDENT = {
  name: "Karthik Subramanian",
  registerId: "MC2568",
  programme: "MBBS",
  batch: "2024–2029",
  postingEnd: "2026-10-15",
  posting: "General Medicine",
};

export const SAMPLE_ENTRIES = [
  [
    "an-1",
    "Human Anatomy",
    "cert",
    "2026-09-14",
    "Approved",
    "RM",
    {
      competency: "AN1.2",
      activity: "Identify anatomical landmarks",
      reflection: "Identified the major surface landmarks independently.",
    },
  ],
  [
    "an-2",
    "Human Anatomy",
    "cert",
    "2026-09-16",
    "Approved",
    "RM",
    {
      competency: "AN1.2",
      activity: "Identify anatomical landmarks",
      reflection: "Repeated the demonstration with consistent identification.",
    },
  ],
  [
    "py-1",
    "Physiology",
    "cert",
    "2026-09-17",
    "Pending",
    "AS",
    {
      competency: "PY2.7",
      activity: "Blood group determination",
      reflection: "Practised interpreting agglutination results.",
    },
  ],
  [
    "im-1",
    "General Medicine",
    "cert",
    "2026-09-18",
    "Returned",
    "RM",
    {
      competency: "IM1.1",
      activity: "Take a clinical history",
      reflection: "Completed a supervised clinical history.",
    },
  ],
  [
    "im-2",
    "General Medicine",
    "ccp",
    "2026-09-19",
    "Pending",
    "RM",
    {
      topic: "Respiratory assessment",
      patientId: "DEMO-042",
      diagnosis: "Respiratory case discussion",
      ageGender: "34 / F",
      pa: "P · Presented",
      admission: "2026-09-18",
      reflection: "Presented the history and examination findings.",
    },
  ],
  [
    "su-1",
    "General Surgery",
    "proc",
    "2026-09-20",
    "Draft",
    "",
    { activity: "Aseptic dressing technique", reflection: "" },
  ],
  [
    "cm-1",
    "Community Medicine",
    "community",
    "2026-09-15",
    "Approved",
    "PK",
    {
      topic: "Community health visit",
      village: "Sample community",
      reflection: "Documented household health needs and follow-up priorities.",
    },
  ],
  [
    "pa-1",
    "Pathology",
    "cert",
    "2026-09-21",
    "Pending",
    "AS",
    {
      competency: "PA2.1",
      activity: "Peripheral blood smear examination",
      reflection: "Identified the major cell types under supervision.",
    },
  ],
].map(([id, subject, cat, date, status, faculty, values], index) => ({
  id,
  subject,
  cat,
  date,
  status,
  faculty,
  values: {
    recordGroup: "Practical record",
    serial: String(index + 1),
    ...values,
  },
  extra: {
    notes: "",
    remarks: "",
    attachments: [],
    comments: [],
    ...(status === "Returned"
      ? {
          facultyRemarks:
            "Repeat the history with a clearer chronology and include relevant negative findings.",
        }
      : {}),
  },
}));

/** Cohort examples remain available without manually populating browser storage. */
export const COHORT_ENTRIES = [
  {
    ...SAMPLE_ENTRIES[4],
    id: "cohort-1",
    studentId: "MC2569",
    values: { ...SAMPLE_ENTRIES[4].values, topic: "Cardiovascular assessment" },
  },
  {
    ...SAMPLE_ENTRIES[3],
    id: "cohort-2",
    studentId: "MC2569",
    status: "Pending",
    extra: { remarks: "", comments: [] },
  },
  {
    ...SAMPLE_ENTRIES[0],
    id: "cohort-3",
    studentId: "MC2570",
    verifiedAt: "2026-09-20T10:00:00.000Z",
    audit: [
      {
        actor: "RM",
        action: "Approved",
        remarks: "Demonstrated independently.",
        at: "2026-09-20T10:00:00.000Z",
      },
    ],
  },
  { ...SAMPLE_ENTRIES[1], id: "cohort-4", studentId: "MC2570" },
];

/* ---------- logbookProgress.js ---------- */
/** Prototype category minimums; distinct logged skills and approved attempts are
 * separate measures. Replace minimums with institution configuration at API handoff. */
const clinical = { cert: 3, ccp: 3, clerkship: 3, proc: 3, sdl: 2, aetcom: 1 };
const requirements = {
  "Community Medicine": { fap: 3, fvs: 2, chs: 2, cert: 2, sdl: 2 },
  "Forensic Medicine and Toxicology": { cert: 2, skill: 2, sdl: 2, pm: 3 },
  "Obstetrics and Gynaecology": { obg: 5 },
  Paediatrics: { imm: 2 },
};
export function requirementProgress(subject, entries) {
  const config = {
    ...(SUBJECTS.find((item) => item.name === subject)?.phase === "Phase III"
      ? clinical
      : {}),
    ...requirements[subject],
  };
  const rows = entries.filter(
    (entry) =>
      entry.subject === subject && !["Draft", "To do"].includes(entry.status),
  );
  return Object.entries(config).map(([cat, required]) => {
    const matching = rows.filter((entry) =>
      cat === "cert" ? isGraded(entry) : entry.cat === cat,
    );
    const count =
      cat === "cert"
        ? new Set(
            matching
              .map((entry) => entry.values.competency || entry.values.activity)
              .filter(Boolean),
          ).size
        : matching.length;
    const category = CATEGORIES.find((item) => item.id === cat);
    return {
      cat,
      label: category?.shortName || category?.name || cat,
      required,
      count,
      met: count >= required,
    };
  });
}
export function collectSkills(subject, entries) {
  const skills = new Map(
    (SUBJECTS.find((item) => item.name === subject)?.skills || []).map(
      (skill) => [skill.code, { ...skill }],
    ),
  );
  entries
    .filter(
      (entry) =>
        entry.subject === subject && isLoggedEntry(entry) && isGraded(entry),
    )
    .forEach((entry) => {
      const code = entry.values.competency || entry.values.activity;
      if (!code) return;
      if (!skills.has(code))
        skills.set(code, {
          code,
          name: entry.values.activity || code,
          required: 0,
        });
    });
  return [...skills.values()];
}
/** Catalogue version is explicit for the backend handoff; entry values never set targets. */
export const REQUIREMENTS_VERSION = "sample-catalogue-v1";
export const certificationTarget = (subject, code) =>
  SUBJECTS.find((item) => item.name === subject)?.skills.find(
    (skill) => skill.code === code,
  )?.required || 0;
export function learnerSummary(studentId, entries, subjects) {
  const all = entries.filter(
    (entry) => belongsTo(entry, studentId) && subjects.includes(entry.subject),
  );
  const submitted = all.filter(
    (entry) => !["Draft", "To do"].includes(entry.status),
  );
  const req = subjects.flatMap((subject) => requirementProgress(subject, all));
  const returned = all.filter((entry) => awaitingRemedial(entry, all)).length;
  const reasons = [
    returned >= 2 ? `${returned} returned entries need follow-up` : "",
    req.length && req.filter((item) => item.met).length < req.length / 2
      ? `Only ${req.filter((item) => item.met).length} of ${req.length} logged category targets met`
      : "",
  ].filter(Boolean);
  return {
    reasons,
    all,
    total: submitted.length,
    pending: submitted.filter((entry) => entry.status === "Pending").length,
    approved: submitted.filter((entry) => entry.status === "Approved").length,
    todo: all.filter((entry) => entry.status === "To do").length,
    returned,
    requirements: req,
    met: req.filter((item) => item.met).length,
    required: req.length,
    risk:
      returned >= 2 ||
      (req.length > 0 &&
        req.filter((item) => item.met).length < req.length / 2),
    latest: submitted
      .map((entry) => entry.submittedAt || entry.date)
      .sort()
      .at(-1),
  };
}

/* ---------- logbook.js ---------- */
/**
 * @typedef {Object} LogbookEntry
 * @property {string} id
 * @property {string} subject Subject catalogue name.
 * @property {string} cat Category catalogue ID.
 * @property {string} date Local ISO date (YYYY-MM-DD).
 * @property {'Draft'|'Pending'|'Approved'|'Returned'|'To do'|'Awaiting evaluation'|'Completed'|'Repeat'|'Remedial'} status
 * @property {'skills'} [source] Skills-owned entries are read-only projections.
 * @property {string} [sourceAssignmentId] Stable Skills assignment identity.
 * @property {number} [attemptNumber] Student attempt within the assignment.
 * @property {string} faculty Faculty catalogue ID.
 * @property {string} [linkedTo] Returned parent entry ID.
 * @property {Object<string,string>} values Schema field values.
 * @property {{attempt: 'F'|'R'|'Re', rating: 'M'|'B'|'E', decision: 'C'|'R'|'Re'}} [grading] Opaque institution-supplied grading codes.
 * @property {Object} extra Remarks, notes, notesEdited, facultyRemarks, comments and attachments.
 * @property {string} [submittedAt] Learner acknowledgement timestamp.
 * @property {string} [verifiedAt] Faculty decision timestamp.
 *
 * Attachment shape: {name, kind:'image', dataUrl}; local demo stores bounded image data.
 * Comment shape: {id, by:'learner'|'faculty', who, date, text}.
 * API integration must authenticate actors, enforce signed-record locks, and replace
 * attachment data URLs with durable upload references. Never trust client-side roles.
 */
export const STORAGE_KEY = "medsy-logbook-app-v4";
export const LEGACY_STORAGE_KEY = "medsy-logbook-deltas-v3";
const emptyDeltas = () => ({ added: [], edits: {}, removed: [] });
export const today = () => {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
};
/** Replace the demo directory with the logged-in student's real subjects, people and an empty seed. */
const replaceItems = (list, items) => list.splice(0, list.length, ...items);
// applyLogbookDirectory empties these lists in place, so keep copies to fall back on.
const SAMPLE_DIRECTORY = [SUBJECTS, LEARNERS, REVIEWERS, SAMPLE_ENTRIES, COHORT_ENTRIES].map(
  (list) => [list, [...list]],
);
/** Put the sample directory back when the API is down; returns the sample student. */
export function showSampleLogbook() {
  SAMPLE_DIRECTORY.forEach(([list, items]) => replaceItems(list, items));
  setLogbookSampleMode(true);
  return LEARNERS[0];
}
export function applyLogbookDirectory({ identity, phase, catalog, reviewers }) {
  const selectable = CATEGORIES.filter((category) => !category.legacy).map((category) => category.id);
  const skillSubject = SUBJECTS.find((subject) => subject.code === "SK");
  const subjects = Array.isArray(catalog?.subjects) ? catalog.subjects : [];
  replaceItems(SUBJECTS, [
    ...subjects.map((subject) => ({
      name: subject.id,
      label: subject.name,
      phase: phase || subject.yearName || "Subjects",
      code: subject.key,
      subtitle: subject.courseName || "",
      categories: selectable,
      skills: [],
    })),
    ...(skillSubject ? [skillSubject] : []),
  ]);
  replaceItems(LEARNERS, [identity]);
  replaceItems(REVIEWERS, Array.isArray(reviewers) ? reviewers : []);
  replaceItems(SAMPLE_ENTRIES, []);
  replaceItems(COHORT_ENTRIES, []);
}

export const facultyName = (id) =>
  FACULTY.find((item) => item.id === id)?.name || "Not selected";
export const formatDate = (value) =>
  value
    ? new Date(`${value.slice(0, 10)}T12:00:00`).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "Not set";

export function readDeltas(storage = window.localStorage) {
  const raw =
    storage.getItem(STORAGE_KEY) || storage.getItem(LEGACY_STORAGE_KEY);
  if (!raw) return emptyDeltas();
  const data = JSON.parse(raw);
  if (
    !data ||
    !Array.isArray(data.added) ||
    !Array.isArray(data.removed) ||
    !data.edits ||
    typeof data.edits !== "object" ||
    Array.isArray(data.edits)
  ) {
    throw new Error(
      "Saved Logbook data could not be read. Your saved data has been kept; please contact support.",
    );
  }
  const records = [...data.added, ...Object.values(data.edits)];
  if (
    data.signoffs ||
    data.chains ||
    records.some(
      (record) =>
        record &&
        ("student" in record ||
          "assigned" in record ||
          "decided" in record ||
          record.values?.compNo ||
          ["slab", "clerk", "emerg", "spec", "jc", "prac", "vi", "hi"].includes(
            record.cat,
          )),
    )
  ) {
    const error = new Error(
      "HTML prototype data was detected. It has been kept untouched. Start a separate app Logbook to continue; no prototype records will be imported.",
    );
    error.code = "PROTOTYPE_DATA";
    throw error;
  }
  if (data.schemaVersion && data.schemaVersion !== 4)
    throw new Error(
      "This Logbook data uses an unsupported version. Your saved records have been kept.",
    );
  return data;
}

/** Pure reconciliation: tombstones apply to seeds and added entries alike. */
export function applyDeltas(
  deltas,
  seeds = [...SAMPLE_ENTRIES, ...COHORT_ENTRIES],
) {
  const entries = [
    ...deltas.added,
    ...seeds.filter(
      (seed) => !deltas.added.some((entry) => entry.id === seed.id),
    ),
  ];
  return entries
    .filter((entry) => !deltas.removed.includes(entry.id))
    .map((entry) => {
      const edit = deltas.edits[entry.id] || {};
      return {
        ...entry,
        ...edit,
        values: { ...entry.values, ...edit.values },
        extra: { ...entry.extra, ...edit.extra },
      };
    });
}

export function validateEntry(
  entry,
  submit = false,
  now = today(),
  previous = null,
) {
  const errors = {};
  const subject = SUBJECTS.find((item) => item.name === entry.subject);
  const category = CATEGORIES.find((item) => item.id === entry.cat);
  if (!subject) errors.subject = "Select a subject.";
  if (!category || !subject?.categories.includes(entry.cat))
    errors.cat = "Select a category for this subject.";
  const values = entry.values || {};
  const fields = getLogbookGroups(
    entry.cat,
    entry.subject,
    Boolean(entry.linkedTo),
  )
    .filter((group) => !group.locked)
    .flatMap((group) => group.fields);
  const valueOf = (key) => (key === "date" ? entry.date : values[key]);
  for (const field of fields) {
    if (field.key === "numReq") continue;
    const value = valueOf(field.key);
    if (
      field.type === "date" &&
      value &&
      (!/^\d{4}-\d{2}-\d{2}$/.test(value) ||
        Number.isNaN(Date.parse(value)) ||
        new Date(value).toISOString().slice(0, 10) !== value ||
        value > now)
    )
      errors[field.key] = "Use a valid date that is not in the future.";
    if (submit && field.required && !String(value || "").trim())
      errors[field.key] = "This field is required.";
    if (
      submit &&
      value &&
      field.type === "number" &&
      (!/^\d+$/.test(String(value)) || Number(value) < 1)
    )
      errors[field.key] = "Enter a whole number of at least 1.";
    if (submit && value && field.options && !field.options.includes(value))
      errors[field.key] = "Choose one of the listed options.";
  }
  if (
    fields.some((field) => field.key === "admission") &&
    values.admission &&
    values.discharge &&
    values.admission > values.discharge
  )
    errors.discharge = "Discharge must be on or after admission.";
  if (submit) {
    if (
      !eligibleReviewers(entry.subject).some(
        (person) => person.id === entry.faculty,
      )
    )
      errors.faculty = "Select a faculty member from this subject department.";
    if (!entry.fAck) errors.fAck = "Confirm that this entry is accurate.";
  }
  for (const key of ["remarks", "notes", "comment"])
    if (!validLogbookText(entry.extra?.[key], previous?.extra?.[key]))
      errors[key] =
        "Use no more than 500 characters. Existing longer text can be kept or shortened.";
  if ((entry.extra?.attachments || []).length > 3)
    errors.attachments = "Attach up to three photos.";
  return errors;
}

export function skillProgress(entries, subject) {
  return collectSkills(subject.name, entries).map((skill) => {
    const attempts = entries.filter(
      (entry) =>
        entry.subject === subject.name &&
        isLoggedEntry(entry) &&
        isGraded(entry) &&
        (entry.values.competency || entry.values.activity) === skill.code,
    );
    const approved = attempts.filter((entry) =>
      ["Approved", "Completed"].includes(entry.status),
    ).length;
    return {
      ...skill,
      approved,
      complete: skill.required > 0 && approved >= skill.required,
      attempts,
    };
  });
}
export function subjectProgress(entries, subject) {
  const skills = skillProgress(entries, subject);
  const required = skills.reduce((sum, skill) => sum + skill.required, 0);
  const approved = skills.reduce(
    (sum, skill) => sum + Math.min(skill.approved, skill.required),
    0,
  );
  return {
    required,
    approved,
    percent: required ? Math.round((approved / required) * 100) : 0,
  };
}
export function searchEntries(entries, query) {
  const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  return entries.filter((entry) => {
    const text = [
      entry.subject,
      entry.status,
      entry.faculty,
      facultyName(entry.faculty),
      entryTitle(entry),
      CATEGORIES.find((category) => category.id === entry.cat)?.name,
      CATEGORIES.find((category) => category.id === entry.cat)?.shortName,
      ...Object.values(entry.values),
      entry.extra?.notes,
      entry.extra?.remarks,
      entry.extra?.facultyRemarks,
      ...(entry.extra?.comments || []).map((comment) => comment.text),
    ]
      .join(" ")
      .toLowerCase();
    return terms.every((term) => text.includes(term));
  });
}

export async function listLogbookEntries() {
  if (isLogbookSampleMode()) return [...SAMPLE_ENTRIES];
  // Skills lines come from the server too (read-only, built from Skills records).
  return logbookRequest("/entries");
}
/** Begin a separate app namespace without importing or deleting prototype records. */
export async function startSeparateLogbook() {
  if (window.localStorage.getItem(STORAGE_KEY)) return listLogbookEntries();
  return commit(emptyDeltas());
}
export function commit(deltas) {
  try {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ ...deltas, schemaVersion: 4 }),
    );
  } catch {
    throw new Error(
      "Unable to save Logbook changes. Free some browser storage and try again. Your form is still open.",
    );
  }
  window.dispatchEvent(new Event("medsy-logbook-changed"));
  return applyDeltas(deltas);
}
/** Create or save an entry on the server, which enforces every rule; the revision guards against stale forms. */
export async function saveLogbookEntry(entry, submit = false) {
  if (isSkillEntry(entry) || isSkillEntryId(entry.id))
    throw new Error("Skill entries are read-only. Continue in Skills.");
  const { subject, cat, date, faculty, values, extra, linkedTo, fAck } = entry;
  const body = { subject, cat, date, faculty, values, extra, linkedTo, fAck, submit };
  const saved = entry.revision
    ? await logbookRequest(`/entries/${entry.id}`, {
        method: "PUT",
        body: { ...body, expectedRevision: entry.revision },
      })
    : await logbookRequest("/entries", { method: "POST", body });
  window.dispatchEvent(new Event("medsy-logbook-changed"));
  return saved;
}
export async function updateLogbookEntry(id, action, payload = {}) {
  if (isSkillEntryId(id))
    throw new Error("Skill entries are read-only. Continue in Skills.");
  if (action === "review") {
    if (!payload.actor) throw new Error("A faculty reviewer is required.");
    return reviewEntries([id], payload.actor, payload);
  }
  if (action === "notes")
    await logbookRequest(`/entries/${id}/notes`, { method: "PUT", body: { text: payload.text } });
  else if (action === "comment")
    await logbookRequest(`/entries/${id}/comments`, { method: "POST", body: { text: payload.text } });
  else if (action === "withdraw") {
    const { revision } = await logbookRequest(`/entries/${id}`);
    await logbookRequest(`/entries/${id}?expectedRevision=${revision}`, { method: "DELETE" });
  } else throw new Error("Unknown Logbook action.");
  window.dispatchEvent(new Event("medsy-logbook-changed"));
}
export async function resetLogbook(studentId) {
  if (isLogbookSampleMode()) throw new Error(SAMPLE_READ_ONLY);
  if (!studentId) return commit(emptyDeltas());
  const deltas = readDeltas(),
    owned = new Set(
      applyDeltas(deltas)
        .filter((entry) => belongsTo(entry, studentId))
        .map((entry) => entry.id),
    );
  const seedIds = new Set(
    [...SAMPLE_ENTRIES, ...COHORT_ENTRIES]
      .filter((entry) => belongsTo(entry, studentId))
      .map((entry) => entry.id),
  );
  deltas.added = deltas.added.filter((entry) => !belongsTo(entry, studentId));
  deltas.edits = Object.fromEntries(
    Object.entries(deltas.edits).filter(
      ([id]) => !owned.has(id) && !seedIds.has(id),
    ),
  );
  deltas.removed = deltas.removed.filter(
    (id) => !owned.has(id) && !seedIds.has(id),
  );
  if (deltas.workflow)
    deltas.workflow.signoffs = Object.fromEntries(
      Object.entries(deltas.workflow.signoffs || {}).filter(
        ([, record]) => record.studentId !== studentId,
      ),
    );
  return commit(deltas);
}

/* ---------- logbookCommentRead.js ---------- */
/** Per-account, per-entry read receipts in this browser. IDs avoid missing comments with equal timestamps. */
export const LogbookReaderContext = createContext({
  id: "",
  name: "",
  role: "",
});
const prefix = "medsy-logbook-comment-read:";
const eventName = "medsy-logbook-comment-read-changed";
const fallback = new Map();
export const commentKey = (comment) =>
  comment.id || `${comment.date}|${comment.by}|${comment.who}|${comment.text}`;
const keyFor = (reader, entryId) =>
  `${prefix}${encodeURIComponent(reader.id)}:${encodeURIComponent(entryId)}`;
const snapshot = (key) => {
  try {
    return fallback.get(key) ?? localStorage.getItem(key) ?? "[]";
  } catch {
    return fallback.get(key) || "[]";
  }
};
const parse = (value) => {
  try {
    const rows = JSON.parse(value);
    return Array.isArray(rows) ? rows : [];
  } catch {
    return [];
  }
};
const subscribe = (callback) => {
  window.addEventListener(eventName, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(eventName, callback);
    window.removeEventListener("storage", callback);
  };
};
export function isOwnComment(comment, reader) {
  return comment.authorId
    ? comment.authorId === reader.id
    : Boolean(
        reader.name &&
        comment.who === reader.name &&
        comment.by === reader.role,
      );
}
export function useLogbookCommentRead(entryId) {
  const reader = useContext(LogbookReaderContext);
  const key = keyFor(reader, entryId);
  const value = useSyncExternalStore(
    subscribe,
    () => snapshot(key),
    () => "[]",
  );
  const read = new Set(parse(value));
  return {
    reader,
    isUnread: (comment) =>
      Boolean(
        reader.id &&
        !isOwnComment(comment, reader) &&
        !read.has(commentKey(comment)),
      ),
    markRead: (comment) => {
      if (!reader.id) return;
      const ids = new Set(parse(snapshot(key)));
      const id = commentKey(comment);
      if (ids.has(id)) return;
      ids.add(id);
      const next = JSON.stringify([...ids]);
      try {
        localStorage.setItem(key, next);
        fallback.delete(key);
      } catch {
        fallback.set(key, next);
      }
      window.dispatchEvent(new Event(eventName));
    },
  };
}

/* ---------- logbookDates.js ---------- */
/** Local calendar dates; seven days includes today and the preceding six days. */
export function inLastDays(value, days, now = new Date()) {
  if (!value) return false;
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() - days + 1);
  const end = new Date(now);
  end.setHours(23, 59, 59, 999);
  const date = new Date(value.length === 10 ? value + "T12:00:00" : value);
  return date >= start && date <= end;
}
/** Most recent persisted event, including faculty decisions and conversation. */
export const latestEntryEvent = (entry) =>
  [
    entry.date,
    entry.submittedAt,
    entry.updatedAt,
    entry.verifiedAt,
    ...(entry.audit || []).map((event) => event.at),
    ...(entry.extra?.comments || []).map((comment) => comment.date),
  ]
    .filter(Boolean)
    .sort()
    .at(-1) || "";

/* ---------- logbookActivityRows.js ---------- */
/** Display one row per student's assigned skill; retain raw attempts for history,
 * grading and persistence. Group before filtering and pagination so old decisions
 * cannot replace the current attempt. Missing identities remain separate.
 * @param {Object[]} entries Full Logbook attempt records.
 * @returns {Object[]} Latest attempt per assignment with its latest activity time.
 */
export function logbookActivityRows(entries) {
  const groups = new Map();
  for (const entry of entries) {
    const key =
      entry.source === "skills" && entry.sourceAssignmentId && entry.studentId
        ? JSON.stringify([
            entry.studentId,
            entry.subject,
            entry.cat,
            entry.sourceAssignmentId,
            entry.sourceActivityId,
          ])
        : entry.id;
    const previous = groups.get(key);
    if (!previous) {
      groups.set(key, entry);
      continue;
    }
    const event = latestEntryEvent(entry);
    const previousEvent = latestEntryEvent(previous);
    const latest =
      Number(entry.attemptNumber) > Number(previous.attemptNumber) ||
      (Number(entry.attemptNumber) === Number(previous.attemptNumber) &&
        event > previousEvent)
        ? entry
        : previous;
    groups.set(key, {
      ...latest,
      updatedAt: event > previousEvent ? event : previousEvent,
    });
  }
  return [...groups.values()];
}

/* ---------- adminLogbook.js ---------- */
/**
 * @typedef {{id:string,name:string,departments:string[],role:string}} FacultyActor
 * @typedef {{actor:string,action:string,remarks:string,at:string}} ReviewEvent
 * @typedef {{studentId:string,subject:string,status:'Not ready'|'Ready'|'Submitted'|'Returned'|'Completed',chain?:string[],step?:number,remarks?:string,completedAt?:string,history:ReviewEvent[]}} SubjectSignoff
 * @typedef {{chain:string[],signoffs:Object<string,SubjectSignoff>}} LogbookWorkflow
 * The mock API stores workflow alongside entry deltas for atomic updates. API integration
 * must derive the actor/student from authentication, enforce department ownership on the
 * server, and use revision checks for concurrent decisions. Browser storage is demo-only.
 */
export const DEFAULT_CHAIN = ["HOD", "DEAN", "DIRECTOR"];
const timestamp = () => new Date().toISOString();
export const defaultChain = (subject) => [
  `HOD-${SUBJECTS.find((item) => item.name === subject)?.code}`,
  "DEAN",
  "DIRECTOR",
];
const workflow = (deltas) => ({ chains: {}, signoffs: {}, ...deltas.workflow });
export const chainFor = (state, subject) =>
  state.chains?.[subject] || state.chain || defaultChain(subject);
const requireThat = (condition, message) => {
  if (!condition) throw new Error(message);
};
const audit = (entry, actor, action, remarks) => [
  ...(entry.audit || []),
  { actor: actor.id, action, remarks, at: timestamp() },
];

/** @returns {Promise<{chain:string[], signoffs:Object}>} Local API adapter for final approvals. */
// Version of each sign-off as last loaded; sent with every action so stale screens are refused.
const knownVersions = new Map();
export async function getLogbookWorkflow() {
  if (isLogbookSampleMode()) return { signoffs: {} };
  const { people, ...state } = await logbookRequest("/signoffs");
  Object.entries(state.signoffs).forEach(([key, record]) => knownVersions.set(key, record.version));
  // Dean / Director are not in the student's reviewer list; add them so approver names show.
  people
    .filter((person) => !REVIEWERS.some((known) => known.id === person.id))
    .forEach((person) =>
      REVIEWERS.push({
        id: person.id,
        name: person.name,
        role: person.approverRoles.includes("Hod") ? "HoD" : person.approverRoles[0] || "Faculty",
        departments: [],
      }),
    );
  return state;
}

/** Atomically validate and review every selected record against the latest snapshot.
 * @param {string[]} ids @param {Object} actor @param {{status:string,remarks?:string,attempt?:string,rating?:string,decision?:string}} decision
 */
export async function reviewEntries(ids, actor, decision) {
  const deltas = readDeltas(),
    entries = applyDeltas(deltas);
  assertLogbookText(decision.remarks, "Feedback");
  requireThat(ids.length > 0, "Select at least one entry.");
  requireThat(
    ["Approved", "Returned"].includes(decision.status),
    "Choose a decision.",
  );
  requireThat(
    decision.status !== "Returned" || decision.remarks?.trim(),
    "Add feedback before returning an entry.",
  );
  for (const id of ids) {
    const entry = entries.find((item) => item.id === id);
    requireThat(
      entry && actionable(entry, actor),
      "This entry is no longer assigned to you for review.",
    );
    assertSubjectWritable(deltas, entry.studentId || "MC2568", entry.subject);
    requireThat(
      ids.length === 1 || !isGraded(entry),
      "Review certifiable skills individually.",
    );
    if (isGraded(entry)) {
      requireThat(
        ["F", "R", "Re"].includes(decision.attempt) &&
          ["M", "B", "E"].includes(decision.rating),
        "Select an attempt and rating.",
      );
      requireThat(
        !entry.linkedTo || decision.attempt !== "F",
        "A remedial entry must be a repeat or remedial attempt.",
      );
    }
    const remarks = decision.remarks?.trim() || "";
    deltas.edits[id] = {
      ...deltas.edits[id],
      status: decision.status,
      verifiedAt: timestamp(),
      audit: audit(entry, actor, decision.status, remarks),
      ...(isGraded(entry)
        ? {
            grading: {
              attempt: decision.attempt,
              rating: decision.rating,
              decision:
                decision.status === "Approved"
                  ? "C"
                  : decision.decision === "Re"
                    ? "Re"
                    : "R",
            },
          }
        : {}),
      extra: { ...entry.extra, facultyRemarks: remarks },
    };
  }
  return commit(deltas);
}
export async function reassignEntry(id, actor, faculty) {
  const deltas = readDeltas(),
    entry = applyDeltas(deltas).find((item) => item.id === id);
  requireThat(
    entry && actionable(entry, actor),
    "Only your pending entries can be reassigned.",
  );
  assertSubjectWritable(deltas, entry.studentId || "MC2568", entry.subject);
  requireThat(
    faculty !== actor.id &&
      REVIEWERS.some(
        (person) =>
          person.id === faculty && person.departments.includes(entry.subject),
      ),
    "Choose another faculty member from this department.",
  );
  deltas.edits[id] = {
    ...deltas.edits[id],
    faculty,
    audit: audit(entry, actor, "Reassigned", actorName(faculty)),
  };
  return commit(deltas);
}
/** Assignment shape: {by, due, instructions, assignedAt}; student completes schema fields. */
export const assignmentFields = (cat, subject) =>
  (getLogbookGroups(cat, subject)[0]?.fields || []).filter((field) =>
    [
      "competency",
      "moduleNo",
      "topic",
      "activity",
      "depts",
      "recordType",
      "sessionType",
      "exerciseType",
      "activityType",
      "exerciseNo",
      "specimenNo",
      "place",
      "village",
      "day",
      "station",
      "week",
      "diagnosis",
      "provDx",
    ].includes(field.key),
  );
export async function assignEntries(
  actor,
  { studentId, subject, cat, due = "", instructions = "", values = {} },
) {
  assertLogbookText(instructions, "Instructions");
  requireThat(
    actor.departments.includes(subject),
    "Choose your department subject.",
  );
  requireThat(
    CATEGORIES.some((category) => category.id === cat) &&
      SUBJECTS.find((item) => item.name === subject)?.categories.includes(cat),
    "Choose a category for this subject.",
  );
  requireThat(
    !due ||
      (/^\d{4}-\d{2}-\d{2}$/.test(due) &&
        !Number.isNaN(Date.parse(due)) &&
        new Date(due).toISOString().slice(0, 10) === due &&
        due >= today()),
    "Choose a valid due date from today onwards.",
  );
  const fields = assignmentFields(cat, subject);
  const taskValues = Object.fromEntries(
    fields
      .filter((field) => String(values[field.key] || "").trim())
      .map((field) => [field.key, String(values[field.key]).trim()]),
  );
  for (const field of fields) {
    const value = taskValues[field.key];
    requireThat(
      !value ||
        field.type !== "number" ||
        (/^\d+$/.test(value) && Number(value) > 0),
      `${field.label}: use a positive whole number.`,
    );
    requireThat(
      !value || !field.options || field.options.includes(value),
      `${field.label}: choose a listed option.`,
    );
  }
  requireThat(
    instructions.trim() || Object.keys(taskValues).length,
    "Add task details or instructions for the student.",
  );
  const students =
    studentId === "all"
      ? LEARNERS
      : LEARNERS.filter((person) => person.id === studentId);
  requireThat(students.length, "Choose a student.");
  const deltas = readDeltas();
  const eligible = students.filter(
    (person) => !subjectWriteBlock(deltas, person.id, subject),
  );
  requireThat(
    eligible.length,
    "No eligible recipients. These subject logbooks are signed off or awaiting final approval.",
  );
  eligible.forEach((person) =>
    deltas.added.unshift({
      id: newId(),
      studentId: person.id,
      subject,
      cat,
      faculty: actor.id,
      status: "To do",
      date: today(),
      values: taskValues,
      extra: {},
      assignment: {
        by: actor.id,
        due,
        instructions: instructions.trim(),
        locked: Object.keys(taskValues),
        assignedAt: timestamp(),
      },
    }),
  );
  const entries = commit(deltas);
  return {
    entries,
    assigned: eligible.length,
    skipped: students.length - eligible.length,
  };
}
export async function cancelAssignment(id, actor) {
  const deltas = readDeltas(),
    entry = applyDeltas(deltas).find((item) => item.id === id);
  requireThat(
    entry?.status === "To do" && entry.assignment?.by === actor.id,
    "Only your unsubmitted assignments can be cancelled.",
  );
  assertSubjectWritable(deltas, entry.studentId || "MC2568", entry.subject);
  deltas.removed.push(id);
  return commit(deltas);
}
export async function saveApprovalChain(chain, subject, actor) {
  requireThat(
    chain.length &&
      new Set(chain).size === chain.length &&
      chain.every((id) => REVIEWERS.some((person) => person.id === id)),
    "Choose at least one approver without duplicates.",
  );
  requireThat(
    subject && actor?.departments.includes(subject),
    "Only this subject department can configure its approval chain.",
  );
  const deltas = readDeltas(),
    state = workflow(deltas);
  deltas.workflow = subject
    ? { ...state, chains: { ...state.chains, [subject]: chain } }
    : { ...state, chain };
  return commit(deltas);
}
/** Sign-off is separate from individual decisions; submitted chains are immutable snapshots.
 * @param {{studentId:string,subject:string,action:'ready'|'submit'|'approve'|'return',actor?:Object,learnerId?:string,remarks?:string,expectedVersion?:string,expectedChain?:string[]}} request
 * learnerId is required for learner submission; UI confirmations send expectedVersion,
 * plus expectedChain for submission, to reject decisions based on stale review context.
 */
export async function changeSignoff({ studentId, subject, action, learnerId, expectedChain }) {
  if (action !== "submit" || learnerId !== studentId)
    throw new Error("Only the owner can submit this logbook.");
  await logbookRequest(`/signoffs/${subject}/submit`, {
    method: "POST",
    body: { expectedVersion: knownVersions.get(`${studentId}:${subject}`) ?? 0, expectedChain },
  });
  window.dispatchEvent(new Event("medsy-logbook-changed"));
}

/* ---------- logbookInsights.js ---------- */
export const SAMPLE_POSTINGS = [
  { subject: "General Surgery", end: "2026-09-30" },
  { subject: "Community Medicine", end: "2026-10-10" },
  { subject: "General Medicine", end: "2026-11-07" },
  { subject: "Obstetrics and Gynaecology", end: "2026-12-05" },
  { subject: "Paediatrics", end: "2027-01-09" },
  { subject: "Orthopaedics", end: "2027-02-06" },
];
/** @returns {{pending:number,oldest:number,aged:number,skills:Object[],unstarted:Object[],week:number,posting:Object|null}} */
export function logbookInsights(entries, postings = [], now = today()) {
  const live = entries.filter(isLoggedEntry),
    pending = live.filter((entry) => entry.status === "Pending");
  const skills = SUBJECTS.flatMap((subject) =>
    skillProgress(live, subject),
  ).filter((skill) => skill.attempts.length);
  const unstarted = SUBJECTS.filter((subject) =>
    live.some((entry) => entry.subject === subject.name),
  ).flatMap((subject) =>
    requirementProgress(subject.name, live)
      .filter((item) => !item.count)
      .map((item) => ({ ...item, subject: subject.name })),
  );
  const next = [...postings]
    .filter((posting) => posting.end >= now)
    .sort((a, b) => a.end.localeCompare(b.end))[0];
  const posting = next
    ? {
        ...next,
        days: Math.max(
          0,
          Math.round(
            (new Date(next.end + "T12:00:00") - new Date(now + "T12:00:00")) /
              86400000,
          ),
        ),
        outstanding: requirementProgress(next.subject, live).reduce(
          (sum, item) => sum + Math.max(0, item.required - item.count),
          0,
        ),
      }
    : null;
  return {
    pending: pending.length,
    oldest: Math.max(0, ...pending.map(waitingDays)),
    aged: pending.filter((entry) => waitingDays(entry) > 14).length,
    skills,
    unstarted,
    week: live.filter((entry) => inLastDays(entry.submittedAt || entry.date, 7))
      .length,
    posting,
  };
}

/* ---------- logbookEvidence.js ---------- */
/** Read or compress an image to the existing 300 KB limit; return the persisted attachment shape.
 * @param {File} file @returns {Promise<{name:string,kind:string,dataUrl:string}>}
 */
export async function prepareLogbookPhoto(file) {
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type))
    throw new Error("Choose a JPG, PNG or WebP photo.");
  if (file.size > 20 * 1024 * 1024)
    throw new Error("Choose a photo smaller than 20 MB for resizing.");
  // Photos are stored privately on the server; the returned attachment's dataUrl is a short-lived link.
  if (file.size <= 300 * 1024) return uploadLogbookPhoto(file, file.name);
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    if (image.width * image.height > 50000000)
      throw new Error(
        "This photo is too large to resize. Choose a smaller image.",
      );
    const canvas = document.createElement("canvas");
    for (let edge = 1600; edge >= 400; edge = Math.floor(edge * 0.75)) {
      const scale = Math.min(1, edge / Math.max(image.width, image.height));
      canvas.width = Math.round(image.width * scale);
      canvas.height = Math.round(image.height * scale);
      const context = canvas.getContext("2d");
      context.fillStyle = "#ffffff";
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      const blob = await new Promise((resolve) =>
        canvas.toBlob(resolve, "image/jpeg", 0.82),
      );
      if (blob && blob.size <= 300 * 1024)
        return uploadLogbookPhoto(blob, file.name.replace(/\.[^.]+$/, "") + ".jpg");
    }
    throw new Error(
      "This image cannot fit the 300 KB limit. Choose a smaller photo.",
    );
  } finally {
    URL.revokeObjectURL(url);
  }
}
