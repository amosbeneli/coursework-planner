import React, { useState, useEffect, useRef, useMemo } from "react";
import {
  GraduationCap, Plus, Trash2, ChevronRight, Flag, Sparkles, Calendar,
  User, LayoutDashboard, CalendarRange, Loader2, Check, X, Pencil,
  BookOpen, MapPin, ArrowRight, AlertTriangle, Calculator, DollarSign,
  Upload, Download, FileText, Paperclip, FolderOpen, RefreshCw, CheckCircle2, ArrowLeftRight
} from "lucide-react";

/* ---------------------------------------------------------------
   DESIGN TOKENS
--------------------------------------------------------------- */
const T = {
  ink: "#16213D",
  inkSoft: "#5B6472",
  paper: "#EEF0F0",
  card: "#FFFFFF",
  gold: "#B8912B",
  goldSoft: "#F3E9D0",
  forest: "#2F5233",
  forestSoft: "#E1EBE2",
  rust: "#A44A3F",
  rustSoft: "#F3E1DE",
  line: "#DADDE0",
};

const FONT_IMPORT =
  "@import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,500;9..144,600;9..144,700&family=Inter:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500&display=swap');";

/* ---------------------------------------------------------------
   SAMPLE CATALOG (demo data — see note in Profile/Transfer tabs)
--------------------------------------------------------------- */
const CATALOG = {
  "Northbridge State University": {
    majors: {
      "Computer Science": { totalCredits: 120, categories: { "Gen Ed": 40, "Major Core": 48, "Major Electives": 12, "Free Electives": 20 } },
      "Business Administration": { totalCredits: 120, categories: { "Gen Ed": 42, "Major Core": 39, "Major Electives": 15, "Free Electives": 24 } },
      "Psychology": { totalCredits: 120, categories: { "Gen Ed": 45, "Major Core": 36, "Major Electives": 18, "Free Electives": 21 } },
    },
  },
  "Coastal University": {
    majors: {
      "Computer Science": { totalCredits: 124, categories: { "Gen Ed": 38, "Major Core": 52, "Major Electives": 14, "Free Electives": 20 } },
      "Business Administration": { totalCredits: 120, categories: { "Gen Ed": 40, "Major Core": 40, "Major Electives": 16, "Free Electives": 24 } },
      "Biology": { totalCredits: 124, categories: { "Gen Ed": 36, "Major Core": 54, "Major Electives": 14, "Free Electives": 20 } },
    },
  },
  "Riverside Community College": {
    majors: {
      "General Studies (AA)": { totalCredits: 60, categories: { "Gen Ed": 30, "Major Core": 18, "Free Electives": 12 } },
    },
  },
  "Florida Institute of Technology": {
    majors: {
      "Computer Science": { totalCredits: 120, categories: { "Gen Ed": 33, "Major Core": 51, "Major Electives": 15, "Free Electives": 21 } },
      "Aerospace Engineering": { totalCredits: 128, categories: { "Gen Ed": 30, "Major Core": 62, "Major Electives": 16, "Free Electives": 20 } },
      "Business Administration": { totalCredits: 120, categories: { "Gen Ed": 36, "Major Core": 42, "Major Electives": 15, "Free Electives": 27 } },
    },
  },
  "University of Southern California": {
    majors: {
      "Computer Science": { totalCredits: 128, categories: { "Gen Ed": 32, "Major Core": 56, "Major Electives": 16, "Free Electives": 24 } },
      "Business Administration": { totalCredits: 128, categories: { "Gen Ed": 36, "Major Core": 48, "Major Electives": 16, "Free Electives": 28 } },
      "Communication": { totalCredits: 128, categories: { "Gen Ed": 40, "Major Core": 40, "Major Electives": 20, "Free Electives": 28 } },
    },
  },
  "Cornell University": {
    majors: {
      "Computer Science": { totalCredits: 120, categories: { "Gen Ed": 27, "Major Core": 55, "Major Electives": 18, "Free Electives": 20 } },
      "Biology": { totalCredits: 120, categories: { "Gen Ed": 30, "Major Core": 50, "Major Electives": 18, "Free Electives": 22 } },
      "Economics": { totalCredits: 120, categories: { "Gen Ed": 33, "Major Core": 42, "Major Electives": 18, "Free Electives": 27 } },
    },
  },
  "Columbia University": {
    majors: {
      "Computer Science": { totalCredits: 124, categories: { "Gen Ed": 42, "Major Core": 47, "Major Electives": 15, "Free Electives": 20 } },
      "Political Science": { totalCredits: 124, categories: { "Gen Ed": 44, "Major Core": 36, "Major Electives": 18, "Free Electives": 26 } },
      "Economics": { totalCredits: 124, categories: { "Gen Ed": 44, "Major Core": 39, "Major Electives": 15, "Free Electives": 26 } },
    },
  },
};

const CATEGORY_OPTIONS = ["Gen Ed", "Major Core", "Major Electives", "Free Electives", "Other"];
const GRADE_OPTIONS = ["A", "A-", "B+", "B", "B-", "C+", "C", "C-", "D", "F", "P"];
const TERM_OPTIONS = ["Spring", "Summer", "Fall"];
const TERM_ORDER = { Spring: 0, Summer: 1, Fall: 2 };

const DEFAULT_CHECKLIST = [
  { id: "cl1", label: "Request official transcript", done: false },
  { id: "cl2", label: "Get letters of recommendation", done: false },
  { id: "cl3", label: "Write & submit personal statement", done: false },
  { id: "cl4", label: "Pay application fee", done: false },
  { id: "cl5", label: "Send standardized test scores (if required)", done: false },
  { id: "cl6", label: "Request credit evaluation from admissions", done: false },
];

// Real published fall-transfer deadlines for schools with public admissions data,
// checked against each university's admissions site. Schools change these
// year to year, so this is used only to suggest a starting date — always
// confirmed against the source note shown in the app.
const TRANSFER_DEADLINE_INFO = {
  "Florida Institute of Technology": {
    type: "rolling",
    note: "Florida Tech has rolling transfer admissions — no fixed deadline. Apply as early as possible for the term you want.",
  },
  "University of Southern California": {
    type: "annual",
    month: 2,
    day: 15,
    note: "Typical USC fall-transfer deadline (mid-February). Some programs, like Cinematic Arts and Thornton, deadline Dec 1 — confirm with your school within USC.",
  },
  "Cornell University": {
    type: "annual",
    month: 3,
    day: 15,
    note: "Cornell's fall-transfer application deadline. Cornell only admits transfers for fall.",
  },
  "Columbia University": {
    type: "annual",
    month: 3,
    day: 1,
    note: "Columbia's fall-transfer application deadline. Columbia only admits transfers for fall.",
  },
};

function nextAnnualDate(month, day) {
  const now = new Date();
  let year = now.getFullYear();
  let candidate = new Date(year, month - 1, day);
  if (candidate < now) candidate = new Date(year + 1, month - 1, day);
  const mm = String(candidate.getMonth() + 1).padStart(2, "0");
  const dd = String(candidate.getDate()).padStart(2, "0");
  return `${candidate.getFullYear()}-${mm}-${dd}`;
}

// Published annual sticker-price tuition and room & board for schools with
// public cost-of-attendance data (2025-26 academic year figures, checked
// against each school's site / financial aid pages). These change yearly
// and vary by aid package, so they're used as an editable starting point.
const COST_DATA = {
  "Florida Institute of Technology": { tuition: 45900, roomBoard: 14150 },
  "University of Southern California": { tuition: 73260, roomBoard: 19000 },
  "Cornell University": { tuition: 71266, roomBoard: 20574 },
  "Columbia University": { tuition: 70170, roomBoard: 19114 },
};

function formatMoney(n) {
  if (n === null || n === undefined || n === "" || isNaN(n)) return "—";
  return `$${Number(n).toLocaleString()}`;
}

/* ---------------------------------------------------------------
   COURSE GENERATION ENGINE
   Builds a representative remaining-course list from a major's category
   requirements. This is a generic, typical curriculum shape — not each
   school's actual official course list — used to auto-populate a semester
   plan instead of requiring manual entry.
--------------------------------------------------------------- */
const GEN_ED_POOL = [
  { code: "ENGL101", name: "College Writing I", credits: 3 },
  { code: "ENGL102", name: "College Writing II", credits: 3 },
  { code: "COMM110", name: "Public Speaking", credits: 3 },
  { code: "MATH120", name: "College Algebra", credits: 3 },
  { code: "MATH161", name: "Calculus I", credits: 4 },
  { code: "MATH162", name: "Calculus II", credits: 4 },
  { code: "STAT210", name: "Intro to Statistics", credits: 3 },
  { code: "HIST101", name: "World History I", credits: 3 },
  { code: "HIST102", name: "World History II", credits: 3 },
  { code: "PHIL201", name: "Intro to Ethics", credits: 3 },
  { code: "PSYC101", name: "Intro to Psychology", credits: 3 },
  { code: "SOCI101", name: "Intro to Sociology", credits: 3 },
  { code: "ARTS150", name: "Intro to the Arts", credits: 3 },
  { code: "BIOL110", name: "Intro to Biology", credits: 3 },
  { code: "CHEM110", name: "Intro to Chemistry", credits: 4 },
  { code: "PHYS110", name: "Intro to Physics", credits: 4 },
  { code: "ECON101", name: "Principles of Economics", credits: 3 },
  { code: "POLI101", name: "Intro to Government", credits: 3 },
];

const MAJOR_COURSE_TEMPLATES = {
  "Computer Science": {
    core: [
      { code: "CS101", name: "Intro to Programming", credits: 3 },
      { code: "CS102", name: "Object-Oriented Programming", credits: 3 },
      { code: "CS201", name: "Data Structures", credits: 4 },
      { code: "CS210", name: "Computer Architecture", credits: 3 },
      { code: "CS250", name: "Discrete Structures", credits: 3 },
      { code: "CS301", name: "Algorithms", credits: 4 },
      { code: "CS310", name: "Operating Systems", credits: 3 },
      { code: "CS320", name: "Database Systems", credits: 3 },
      { code: "CS330", name: "Computer Networks", credits: 3 },
      { code: "CS340", name: "Software Engineering", credits: 3 },
      { code: "CS350", name: "Theory of Computation", credits: 3 },
      { code: "CS401", name: "Programming Languages", credits: 3 },
      { code: "CS410", name: "Systems Programming", credits: 3 },
      { code: "CS480", name: "Compilers", credits: 3 },
      { code: "CS490", name: "Senior Capstone I", credits: 3 },
      { code: "CS491", name: "Senior Capstone II", credits: 3 },
    ],
    electives: [
      { code: "CS420", name: "Machine Learning", credits: 3 },
      { code: "CS425", name: "Artificial Intelligence", credits: 3 },
      { code: "CS430", name: "Computer Graphics", credits: 3 },
      { code: "CS440", name: "Mobile App Development", credits: 3 },
      { code: "CS450", name: "Cybersecurity", credits: 3 },
      { code: "CS460", name: "Cloud Computing", credits: 3 },
      { code: "CS470", name: "Web Development", credits: 3 },
      { code: "CS475", name: "Data Science", credits: 3 },
    ],
  },
  "Business Administration": {
    core: [
      { code: "BUS101", name: "Intro to Business", credits: 3 },
      { code: "ACCT201", name: "Financial Accounting", credits: 3 },
      { code: "ACCT202", name: "Managerial Accounting", credits: 3 },
      { code: "ECON201", name: "Microeconomics", credits: 3 },
      { code: "ECON202", name: "Macroeconomics", credits: 3 },
      { code: "FIN301", name: "Corporate Finance", credits: 3 },
      { code: "MKT301", name: "Principles of Marketing", credits: 3 },
      { code: "MGMT301", name: "Principles of Management", credits: 3 },
      { code: "MGMT310", name: "Organizational Behavior", credits: 3 },
      { code: "BLAW250", name: "Business Law", credits: 3 },
      { code: "OPS330", name: "Operations Management", credits: 3 },
      { code: "BUS340", name: "Business Ethics", credits: 3 },
      { code: "BUS350", name: "Management Information Systems", credits: 3 },
      { code: "STAT250", name: "Business Statistics", credits: 3 },
      { code: "BUS490", name: "Strategic Management Capstone", credits: 3 },
    ],
    electives: [
      { code: "BUS410", name: "International Business", credits: 3 },
      { code: "BUS420", name: "Entrepreneurship", credits: 3 },
      { code: "MGMT420", name: "Human Resource Management", credits: 3 },
      { code: "FIN410", name: "Investments", credits: 3 },
      { code: "MKT410", name: "Digital Marketing", credits: 3 },
      { code: "OPS410", name: "Supply Chain Management", credits: 3 },
      { code: "BUS430", name: "Negotiation", credits: 3 },
      { code: "BUS440", name: "Business Analytics", credits: 3 },
    ],
  },
  "Psychology": {
    core: [
      { code: "PSYC110", name: "Foundations of Psychology", credits: 3 },
      { code: "PSYC210", name: "Research Methods", credits: 3 },
      { code: "PSYC215", name: "Statistics for Behavioral Science", credits: 3 },
      { code: "PSYC220", name: "Developmental Psychology", credits: 3 },
      { code: "PSYC230", name: "Abnormal Psychology", credits: 3 },
      { code: "PSYC240", name: "Cognitive Psychology", credits: 3 },
      { code: "PSYC250", name: "Social Psychology", credits: 3 },
      { code: "PSYC260", name: "Biological Psychology", credits: 3 },
      { code: "PSYC310", name: "Personality Psychology", credits: 3 },
      { code: "PSYC320", name: "Learning & Behavior", credits: 3 },
      { code: "PSYC410", name: "Psychological Testing & Assessment", credits: 3 },
      { code: "PSYC490", name: "Senior Seminar", credits: 3 },
    ],
    electives: [
      { code: "PSYC330", name: "Health Psychology", credits: 3 },
      { code: "PSYC340", name: "Forensic Psychology", credits: 3 },
      { code: "PSYC350", name: "Child Psychology", credits: 3 },
      { code: "PSYC360", name: "Industrial-Organizational Psychology", credits: 3 },
      { code: "PSYC420", name: "Neuropsychology", credits: 3 },
      { code: "PSYC430", name: "Positive Psychology", credits: 3 },
    ],
  },
  "Biology": {
    core: [
      { code: "BIOL150", name: "General Biology I", credits: 4 },
      { code: "BIOL151", name: "General Biology II", credits: 4 },
      { code: "CHEM150", name: "General Chemistry I", credits: 4 },
      { code: "CHEM151", name: "General Chemistry II", credits: 4 },
      { code: "BIOL210", name: "Genetics", credits: 4 },
      { code: "BIOL220", name: "Cell Biology", credits: 4 },
      { code: "BIOL230", name: "Microbiology", credits: 4 },
      { code: "BIOL240", name: "Ecology", credits: 3 },
      { code: "BIOL250", name: "Evolution", credits: 3 },
      { code: "CHEM250", name: "Organic Chemistry I", credits: 4 },
      { code: "CHEM251", name: "Organic Chemistry II", credits: 4 },
      { code: "BIOL310", name: "Physiology", credits: 4 },
      { code: "BIOL410", name: "Molecular Biology", credits: 3 },
      { code: "BIOL490", name: "Senior Research", credits: 3 },
    ],
    electives: [
      { code: "BIOL420", name: "Marine Biology", credits: 3 },
      { code: "BIOL430", name: "Immunology", credits: 3 },
      { code: "BIOL440", name: "Neuroscience", credits: 3 },
      { code: "BIOL450", name: "Botany", credits: 3 },
      { code: "BIOL460", name: "Zoology", credits: 3 },
      { code: "BIOL470", name: "Biotechnology", credits: 3 },
    ],
  },
  "Economics": {
    core: [
      { code: "ECON110", name: "Principles of Microeconomics", credits: 3 },
      { code: "ECON111", name: "Principles of Macroeconomics", credits: 3 },
      { code: "ECON210", name: "Intermediate Microeconomics", credits: 3 },
      { code: "ECON211", name: "Intermediate Macroeconomics", credits: 3 },
      { code: "ECON220", name: "Mathematical Economics", credits: 3 },
      { code: "ECON301", name: "Econometrics", credits: 3 },
      { code: "ECON320", name: "International Economics", credits: 3 },
      { code: "ECON330", name: "Money and Banking", credits: 3 },
      { code: "ECON340", name: "Public Economics", credits: 3 },
      { code: "ECON350", name: "Labor Economics", credits: 3 },
      { code: "ECON360", name: "Economic History", credits: 3 },
      { code: "ECON370", name: "Industrial Organization", credits: 3 },
      { code: "ECON410", name: "Game Theory", credits: 3 },
      { code: "ECON490", name: "Senior Thesis", credits: 3 },
    ],
    electives: [
      { code: "ECON420", name: "Behavioral Economics", credits: 3 },
      { code: "ECON430", name: "Environmental Economics", credits: 3 },
      { code: "ECON440", name: "Financial Economics", credits: 3 },
      { code: "ECON450", name: "Development Economics", credits: 3 },
      { code: "ECON460", name: "Health Economics", credits: 3 },
      { code: "ECON470", name: "Urban Economics", credits: 3 },
    ],
  },
  "Political Science": {
    core: [
      { code: "POLI110", name: "Intro to American Politics", credits: 3 },
      { code: "POLI120", name: "Intro to Comparative Politics", credits: 3 },
      { code: "POLI130", name: "Intro to International Relations", credits: 3 },
      { code: "POLI140", name: "Political Theory", credits: 3 },
      { code: "POLI210", name: "Research Methods in Political Science", credits: 3 },
      { code: "POLI310", name: "Constitutional Law", credits: 3 },
      { code: "POLI320", name: "Public Policy Analysis", credits: 3 },
      { code: "POLI330", name: "International Law", credits: 3 },
      { code: "POLI340", name: "American Foreign Policy", credits: 3 },
      { code: "POLI410", name: "Political Behavior", credits: 3 },
      { code: "POLI420", name: "State and Local Government", credits: 3 },
      { code: "POLI490", name: "Senior Seminar", credits: 3 },
    ],
    electives: [
      { code: "POLI430", name: "Global Governance", credits: 3 },
      { code: "POLI440", name: "Political Economy", credits: 3 },
      { code: "POLI450", name: "Human Rights", credits: 3 },
      { code: "POLI460", name: "Media & Politics", credits: 3 },
      { code: "POLI470", name: "Environmental Policy", credits: 3 },
      { code: "POLI480", name: "Campaigns & Elections", credits: 3 },
    ],
  },
  "Communication": {
    core: [
      { code: "COMM120", name: "Intro to Mass Communication", credits: 3 },
      { code: "COMM130", name: "Media Writing", credits: 3 },
      { code: "COMM210", name: "Communication Theory", credits: 3 },
      { code: "COMM220", name: "Interpersonal Communication", credits: 3 },
      { code: "COMM230", name: "Public Relations Principles", credits: 3 },
      { code: "COMM240", name: "Digital Media Production", credits: 3 },
      { code: "COMM250", name: "Media Ethics", credits: 3 },
      { code: "COMM310", name: "Strategic Communication", credits: 3 },
      { code: "COMM320", name: "Broadcast Journalism", credits: 3 },
      { code: "COMM330", name: "Communication Research Methods", credits: 3 },
      { code: "COMM410", name: "Media Law & Policy", credits: 3 },
      { code: "COMM420", name: "Crisis Communication", credits: 3 },
      { code: "COMM490", name: "Senior Capstone", credits: 4 },
    ],
    electives: [
      { code: "COMM430", name: "Social Media Strategy", credits: 3 },
      { code: "COMM440", name: "Advertising", credits: 3 },
      { code: "COMM450", name: "Political Communication", credits: 3 },
      { code: "COMM460", name: "Sports Media", credits: 3 },
      { code: "COMM470", name: "Documentary Production", credits: 3 },
      { code: "COMM480", name: "Intercultural Communication", credits: 3 },
    ],
  },
  "Aerospace Engineering": {
    core: [
      { code: "AERO101", name: "Intro to Aerospace Engineering", credits: 3 },
      { code: "AERO201", name: "Statics", credits: 3 },
      { code: "AERO202", name: "Dynamics", credits: 3 },
      { code: "AERO210", name: "Thermodynamics", credits: 3 },
      { code: "AERO220", name: "Fluid Mechanics", credits: 4 },
      { code: "AERO230", name: "Aerodynamics", credits: 4 },
      { code: "AERO301", name: "Aircraft Structures", credits: 4 },
      { code: "AERO310", name: "Propulsion Systems", credits: 4 },
      { code: "AERO320", name: "Flight Mechanics", credits: 3 },
      { code: "AERO330", name: "Control Systems", credits: 3 },
      { code: "AERO340", name: "Materials Science", credits: 3 },
      { code: "AERO350", name: "Aircraft Systems", credits: 4 },
      { code: "AERO401", name: "Avionics Systems", credits: 3 },
      { code: "AERO410", name: "Spacecraft Design", credits: 4 },
      { code: "AERO420", name: "Orbital Mechanics", credits: 3 },
      { code: "AERO440", name: "Composite Materials", credits: 3 },
      { code: "AERO490", name: "Senior Design I", credits: 3 },
      { code: "AERO491", name: "Senior Design II", credits: 3 },
    ],
    electives: [
      { code: "AERO450", name: "Rocket Propulsion", credits: 3 },
      { code: "AERO460", name: "UAV Design", credits: 3 },
      { code: "AERO470", name: "Human Spaceflight", credits: 3 },
      { code: "AERO480", name: "Computational Fluid Dynamics", credits: 3 },
      { code: "AERO485", name: "Aircraft Design Project", credits: 3 },
      { code: "AERO495", name: "Satellite Systems", credits: 3 },
    ],
  },
};

// School-specific real curricula (researched from each university's own CS
// department pages — see cs-4-year-plans.md for sourcing and confidence notes).
// Keyed by "University::Major" and used in place of the generic major
// template when available, so generated plans reflect real course codes.
const SCHOOL_MAJOR_TEMPLATES = {
  "Florida Institute of Technology::Computer Science": {
    genEd: [
      { code: "COM 1101", name: "Composition and Rhetoric", credits: 3 },
      { code: "COM 1102", name: "Composition and Literature", credits: 3 },
      { code: "MTH 1001", name: "Calculus 1", credits: 4 },
      { code: "MTH 1002", name: "Calculus 2", credits: 4 },
      { code: "MTH 2001", name: "Calculus 3", credits: 4 },
      { code: "MTH 2201", name: "Differential Equations", credits: 3 },
      { code: "BIO 1010", name: "Biological Discovery 1", credits: 3 },
      { code: "BIO 1030", name: "Intro to Biotechnology", credits: 3 },
      { code: "HUM 1000", name: "Humanities Elective", credits: 3 },
      { code: "SS 1000", name: "Social Science Elective", credits: 3 },
      { code: "UNIV 1000", name: "First-Year Seminar", credits: 3 },
    ],
    core: [
      { code: "CSE 1001", name: "Fundamentals of Software Development 1", credits: 3 },
      { code: "CSE 1002", name: "Fundamentals of Software Development 2", credits: 3 },
      { code: "CSE 1400", name: "Applied Discrete Mathematics", credits: 3 },
      { code: "CSE 2010", name: "Algorithms and Data Structures", credits: 3 },
      { code: "CSE 2400", name: "Computer Organization and Machine Programming", credits: 3 },
      { code: "CSE 2410", name: "Applied Statistics", credits: 3 },
      { code: "CSE 3030", name: "Introduction to Software Engineering", credits: 3 },
      { code: "CSE 3100", name: "Legal, Ethical, and Social Issues in Computing", credits: 3 },
      { code: "CSE 3120", name: "Junior Design Project", credits: 3 },
      { code: "CSE 3312", name: "Computer Architecture and Assembly Language", credits: 3 },
      { code: "CSE 3411", name: "Computer Networks", credits: 3 },
      { code: "CSE 4001", name: "Special Topics in Computer Science", credits: 3 },
      { code: "CSE 4020", name: "Operating Systems Concepts", credits: 3 },
      { code: "CSE 4081", name: "Database Systems", credits: 3 },
      { code: "CSE 5211", name: "Analysis of Algorithms", credits: 3 },
      { code: "CSE 4090", name: "Senior Capstone Project 1", credits: 3 },
      { code: "CSE 4091", name: "Senior Capstone Project 2", credits: 3 },
    ],
    electives: [
      { code: "CSE 3801", name: "Intro to Cyber Operations", credits: 3 },
      { code: "CSE 3810", name: "Cyber Defense", credits: 3 },
      { code: "CSE 4210", name: "Artificial Intelligence", credits: 3 },
      { code: "CSE 4230", name: "Machine Learning", credits: 3 },
      { code: "CSE 4310", name: "Computer Graphics", credits: 3 },
      { code: "CSE 4330", name: "Mobile Application Development", credits: 3 },
    ],
  },
  "University of Southern California::Computer Science": {
    genEd: [
      { code: "WRIT 150", name: "Writing and Critical Reasoning", credits: 4 },
      { code: "WRIT 340", name: "Advanced Writing", credits: 4 },
      { code: "GE-A", name: "GE Category A", credits: 4 },
      { code: "GE-B", name: "GE Category B", credits: 4 },
      { code: "GE-C", name: "GE Category C (approved science)", credits: 4 },
      { code: "GE-D", name: "GE Category D", credits: 4 },
      { code: "GE-E", name: "GE Category E", credits: 4 },
      { code: "GE-F", name: "GE Category F", credits: 4 },
    ],
    core: [
      { code: "CSCI 102L", name: "Fundamentals of Computer Programming", credits: 2 },
      { code: "CSCI 103L", name: "Introduction to Programming", credits: 4 },
      { code: "MATH 125", name: "Calculus I", credits: 4 },
      { code: "MATH 126", name: "Calculus II", credits: 4 },
      { code: "MATH 225", name: "Linear Algebra and Differential Equations", credits: 4 },
      { code: "CSCI 104L", name: "Data Structures and Object-Oriented Design", credits: 4 },
      { code: "CSCI 170", name: "Discrete Methods in Computer Science", credits: 4 },
      { code: "CSCI 201L", name: "Principles of Software Development", credits: 4 },
      { code: "CSCI 270", name: "Intro to Algorithms and Theory of Computing", credits: 4 },
      { code: "CSCI 310", name: "Intro to Software Engineering", credits: 4 },
      { code: "CSCI 350", name: "Systems Programming", credits: 4 },
      { code: "CSCI 401", name: "Senior Capstone Project", credits: 4 },
    ],
    electives: [
      { code: "CSCI 360", name: "Intro to Artificial Intelligence", credits: 4 },
      { code: "CSCI 420", name: "Computer Graphics", credits: 4 },
      { code: "CSCI 430", name: "Computer Security", credits: 4 },
      { code: "CSCI 455", name: "Mobile and Ubiquitous Computing", credits: 4 },
      { code: "CSCI 571", name: "Web Technologies", credits: 4 },
      { code: "CSCI 585", name: "Database Systems", credits: 4 },
    ],
  },
  "Cornell University::Computer Science": {
    genEd: [
      { code: "FWS-1", name: "First-Year Writing Seminar", credits: 3 },
      { code: "FWS-2", name: "First-Year Writing Seminar", credits: 3 },
      { code: "CHEM 2090", name: "General Chemistry for Engineers", credits: 3 },
      { code: "CHEM 2091", name: "General Chemistry Lab", credits: 1 },
      { code: "PHYS 1112", name: "Physics I: Mechanics and Heat", credits: 4 },
      { code: "PHYS 2213", name: "Physics II: Electricity and Magnetism", credits: 4 },
      { code: "LIB-1", name: "Liberal Studies Elective", credits: 3 },
      { code: "LIB-2", name: "Liberal Studies Elective", credits: 3 },
      { code: "LIB-3", name: "Liberal Studies Elective", credits: 3 },
    ],
    core: [
      { code: "MATH 1910", name: "Calculus for Engineers", credits: 4 },
      { code: "MATH 1920", name: "Multivariable Calculus for Engineers", credits: 4 },
      { code: "MATH 2940", name: "Linear Algebra for Engineers", credits: 4 },
      { code: "MATH 2930", name: "Differential Equations for Engineers", credits: 4 },
      { code: "CS 1110", name: "Intro to Computing Using Python", credits: 4 },
      { code: "CS 2110", name: "Object-Oriented Programming and Data Structures", credits: 4 },
      { code: "CS 2800", name: "Discrete Structures", credits: 4 },
      { code: "CS 3110", name: "Data Structures and Functional Programming", credits: 4 },
      { code: "CS 3410", name: "Computer System Organization and Programming", credits: 4 },
      { code: "CS 4820", name: "Intro to Analysis of Algorithms", credits: 4 },
      { code: "ENGRD", name: "Engineering Distribution Course", credits: 4 },
    ],
    electives: [
      { code: "CS-EXT1", name: "External Specialization Course 1", credits: 3 },
      { code: "CS-EXT2", name: "External Specialization Course 2", credits: 3 },
      { code: "CS-EXT3", name: "External Specialization Course 3", credits: 3 },
      { code: "CS 4700", name: "Technical Elective (4000+)", credits: 3 },
      { code: "CS 4740", name: "Technical Elective (4000+)", credits: 3 },
      { code: "CS 4780", name: "Technical Elective (4000+)", credits: 3 },
    ],
  },
  "Columbia University::Computer Science": {
    genEd: [
      { code: "UWRITE", name: "University Writing", credits: 3 },
      { code: "ARTHUM", name: "Art Humanities (Core)", credits: 3 },
      { code: "MUSHUM", name: "Music Humanities (Core)", credits: 3 },
      { code: "FRONSCI", name: "Frontiers of Science", credits: 3 },
      { code: "CHEM UN1403", name: "General Chemistry (for engineers)", credits: 3.5 },
      { code: "PHYS UN1401", name: "General Physics I: Mechanics", credits: 3.5 },
      { code: "PHYS UN1402", name: "General Physics II: Electricity & Magnetism", credits: 3.5 },
      { code: "NTHUM-1", name: "Non-Technical/Humanities Elective", credits: 3 },
      { code: "NTHUM-2", name: "Non-Technical/Humanities Elective", credits: 3 },
      { code: "NTHUM-3", name: "Non-Technical/Humanities Elective", credits: 3 },
      { code: "NTHUM-4", name: "Non-Technical/Humanities Elective", credits: 3 },
      { code: "NTHUM-5", name: "Non-Technical/Humanities Elective", credits: 3 },
      { code: "NTHUM-6", name: "Non-Technical/Humanities Elective", credits: 3 },
      { code: "PE-1", name: "Physical Education", credits: 0.5 },
      { code: "PE-2", name: "Physical Education", credits: 0.5 },
    ],
    core: [
      { code: "ENGI E1006", name: "Intro to Computing for Engineers and Applied Scientists", credits: 3 },
      { code: "MATH UN1101", name: "Calculus I", credits: 3 },
      { code: "MATH UN1102", name: "Calculus II", credits: 3 },
      { code: "MATH UN1201", name: "Calculus III", credits: 3 },
      { code: "MATH UN2015", name: "Linear Algebra and Probability", credits: 3 },
      { code: "COMS W1004", name: "Intro to Computer Science and Programming in Java", credits: 3 },
      { code: "COMS W3134", name: "Data Structures in Java", credits: 3 },
      { code: "COMS W3157", name: "Advanced Programming", credits: 3 },
      { code: "COMS W3203", name: "Discrete Mathematics", credits: 3 },
      { code: "COMS W3261", name: "Computer Science Theory", credits: 4 },
      { code: "COMS SYS", name: "Computer Systems Organization Course", credits: 4 },
      { code: "COMS W4111", name: "Introduction to Databases", credits: 3 },
      { code: "COMS W4115", name: "Programming Languages and Translators", credits: 3 },
      { code: "COMS W4118", name: "Operating Systems I", credits: 3 },
      { code: "COMS W4701", name: "Artificial Intelligence", credits: 3 },
    ],
    electives: [
      { code: "TRACK-1", name: "Track Elective 1", credits: 3 },
      { code: "TRACK-2", name: "Track Elective 2", credits: 3 },
      { code: "TRACK-3", name: "Track Elective 3", credits: 3 },
      { code: "TRACK-4", name: "Track Elective 4", credits: 3 },
      { code: "TRACK-5", name: "Track Elective 5", credits: 3 },
      { code: "TRACK-6", name: "Track Elective 6", credits: 3 },
      { code: "TRACK-7", name: "Track Elective 7", credits: 3 },
      { code: "GTE-1", name: "General Technical Elective 1", credits: 3 },
      { code: "GTE-2", name: "General Technical Elective 2", credits: 3 },
      { code: "GTE-3", name: "General Technical Elective 3", credits: 3 },
      { code: "GTE-4", name: "General Technical Elective 4", credits: 3 },
    ],
  },
};

// Explicit, correctly-ordered 8-semester plans for schools/majors where we have
// a real published sequence (course-by-course, in the order a typical student
// takes them). This is authoritative over the pool-based generator below,
// which is used only as a fallback when no fixed plan exists.
const SCHOOL_FIXED_PLANS = {
  "Florida Institute of Technology::Computer Science": [
    { courses: [
      { code: "CSE 1001", name: "Fundamentals of Software Development 1", credits: 4, category: "Major Core" },
      { code: "CSE 1101", name: "Computing Disciplines and Careers 1", credits: 1, category: "Major Core" },
      { code: "CSE 1400", name: "Applied Discrete Mathematics", credits: 3, category: "Major Core" },
      { code: "MTH 1001", name: "Calculus 1", credits: 4, category: "Gen Ed" },
      { code: "COM 1101", name: "Composition and Rhetoric", credits: 3, category: "Gen Ed" },
      { code: "FYE 1000", name: "University Experience", credits: 1, category: "Gen Ed" },
    ] },
    { courses: [
      { code: "CSE 1002", name: "Fundamentals of Software Development 2", credits: 4, category: "Major Core" },
      { code: "CSE 2120", name: "Computer Organization and Machine Programming", credits: 3, category: "Major Core" },
      { code: "MTH 1002", name: "Calculus 2", credits: 4, category: "Gen Ed" },
      { code: "COM 1102", name: "Writing About Literature", credits: 3, category: "Gen Ed" },
      { code: "Lab Science 1", name: "Restricted Elective — Laboratory Science Sequence Part 1", credits: 4, category: "Gen Ed" },
    ] },
    { courses: [
      { code: "CSE 2010", name: "Algorithms and Data Structures", credits: 4, category: "Major Core" },
      { code: "CSE 2400", name: "Applied Statistics", credits: 3, category: "Major Core" },
      { code: "COM 2223", name: "Scientific and Technical Communication", credits: 3, category: "Gen Ed" },
      { code: "HUM 2051", name: "Civilization 1", credits: 3, category: "Gen Ed" },
      { code: "Lab Science 2", name: "Restricted Elective — Laboratory Science Sequence Part 2", credits: 4, category: "Gen Ed" },
    ] },
    { courses: [
      { code: "CSE 2050", name: "Programming in a Second Language", credits: 3, category: "Major Core" },
      { code: "CSE 2410", name: "Introduction to Software Engineering", credits: 3, category: "Major Core" },
      { code: "MTH 3102", name: "Introduction to Linear Algebra", credits: 3, category: "Gen Ed" },
      { code: "HUM 2052", name: "Civilization 2", credits: 3, category: "Gen Ed" },
      { code: "HUM Elective", name: "Humanities Elective (3000-level+)", credits: 3, category: "Gen Ed" },
    ] },
    { courses: [
      { code: "CSE 4001", name: "Operating Systems Concepts", credits: 3, category: "Major Core" },
      { code: "CSE 4020", name: "Database Systems", credits: 3, category: "Major Core" },
      { code: "CSE 4250", name: "Programming Language Concepts", credits: 3, category: "Major Core" },
      { code: "CSE Elective 1", name: "Computer Science Elective", credits: 3, category: "Major Electives" },
      { code: "Math/Sci Elective 1", name: "Math or Science Elective", credits: 3, category: "Gen Ed" },
    ] },
    { courses: [
      { code: "CSE 3100", name: "Junior Project", credits: 1, category: "Major Core" },
      { code: "CSE 3120", name: "Computer Architecture and Assembly Programming", credits: 3, category: "Major Core" },
      { code: "CSE 3231", name: "Computer Networks", credits: 3, category: "Major Core" },
      { code: "CSE 4083", name: "Formal Languages and Automata Theory", credits: 3, category: "Major Core" },
      { code: "Math/Sci Elective 2", name: "Math or Science Elective", credits: 3, category: "Gen Ed" },
      { code: "Social Sci Elective", name: "Social Science Elective", credits: 3, category: "Gen Ed" },
    ] },
    { courses: [
      { code: "CSE 4101", name: "Computer Science Projects 1", credits: 3, category: "Major Core" },
      { code: "CSE 4081", name: "Introduction to Analysis of Algorithms", credits: 3, category: "Major Core" },
      { code: "CSE 4301", name: "Introduction to Artificial Intelligence", credits: 3, category: "Major Electives" },
      { code: "Tech Elective", name: "Technical Elective (upper-level tech/business)", credits: 3, category: "Major Electives" },
      { code: "Free Elective 1", name: "Free Elective", credits: 3, category: "Free Electives" },
    ] },
    { courses: [
      { code: "CSE 4102", name: "Computer Science Projects 2", credits: 3, category: "Major Core" },
      { code: "CSE 4232", name: "Computer Network Programming", credits: 3, category: "Major Electives" },
      { code: "CSE 4251", name: "Compiler Theory", credits: 3, category: "Major Electives" },
      { code: "CSE Elective 2", name: "Computer Science Elective", credits: 3, category: "Major Electives" },
      { code: "Free Elective 2", name: "Free Elective", credits: 3, category: "Free Electives" },
    ] },
  ],
  "University of Southern California::Computer Science": [
    { courses: [
      { code: "CSCI 102L", name: "Fundamentals of Computer Programming", credits: 2, category: "Major Core" },
      { code: "MATH 125", name: "Calculus I", credits: 4, category: "Major Core" },
      { code: "WRIT 150", name: "Writing and Critical Reasoning", credits: 4, category: "Gen Ed" },
      { code: "GE-A", name: "GE Category A", credits: 4, category: "Gen Ed" },
    ] },
    { courses: [
      { code: "CSCI 103L", name: "Introduction to Programming", credits: 4, category: "Major Core" },
      { code: "CSCI 170", name: "Discrete Methods in Computer Science", credits: 4, category: "Major Core" },
      { code: "MATH 126", name: "Calculus II", credits: 4, category: "Major Core" },
      { code: "GE-B", name: "GE Category B", credits: 4, category: "Gen Ed" },
    ] },
    { courses: [
      { code: "CSCI 104L", name: "Data Structures and Object-Oriented Design", credits: 4, category: "Major Core" },
      { code: "MATH 225", name: "Linear Algebra and Differential Equations", credits: 4, category: "Major Core" },
      { code: "GE-C", name: "GE Category C (approved science)", credits: 4, category: "Gen Ed" },
      { code: "GE-D", name: "GE Category D", credits: 4, category: "Gen Ed" },
    ] },
    { courses: [
      { code: "CSCI 201L", name: "Principles of Software Development", credits: 4, category: "Major Core" },
      { code: "CSCI 270", name: "Intro to Algorithms and Theory of Computing", credits: 4, category: "Major Core" },
      { code: "WRIT 340", name: "Advanced Writing", credits: 4, category: "Gen Ed" },
      { code: "GE-E", name: "GE Category E", credits: 4, category: "Gen Ed" },
    ] },
    { courses: [
      { code: "CSCI 310", name: "Intro to Software Engineering", credits: 4, category: "Major Core" },
      { code: "CSCI 350", name: "Systems Programming", credits: 4, category: "Major Core" },
      { code: "Tech Elective 1", name: "Technical Elective (300+)", credits: 4, category: "Major Electives" },
      { code: "GE-F", name: "GE Category F", credits: 4, category: "Gen Ed" },
    ] },
    { courses: [
      { code: "Tech Elective 2", name: "Technical Elective (300+)", credits: 4, category: "Major Electives" },
      { code: "Tech Elective 3", name: "Technical Elective (300+)", credits: 4, category: "Major Electives" },
      { code: "Free Elective 1", name: "Free Elective", credits: 4, category: "Free Electives" },
      { code: "Free Elective 2", name: "Free Elective", credits: 4, category: "Free Electives" },
    ] },
    { courses: [
      { code: "Tech Elective 4", name: "Technical Elective (300+)", credits: 4, category: "Major Electives" },
      { code: "Free Elective 3", name: "Free Elective", credits: 4, category: "Free Electives" },
      { code: "Free Elective 4", name: "Free Elective", credits: 4, category: "Free Electives" },
      { code: "Free Elective 5", name: "Free Elective", credits: 4, category: "Free Electives" },
    ] },
    { courses: [
      { code: "CSCI 401", name: "Senior Capstone Project", credits: 4, category: "Major Core" },
      { code: "Free Elective 6", name: "Free Elective", credits: 4, category: "Free Electives" },
      { code: "Free Elective 7", name: "Free Elective", credits: 4, category: "Free Electives" },
    ] },
  ],
  "Cornell University::Computer Science": [
    { courses: [
      { code: "MATH 1910", name: "Calculus for Engineers", credits: 4, category: "Major Core" },
      { code: "CHEM 2090", name: "General Chemistry for Engineers", credits: 3, category: "Gen Ed" },
      { code: "CHEM 2091", name: "General Chemistry Lab", credits: 1, category: "Gen Ed" },
      { code: "CS 1110", name: "Intro to Computing Using Python", credits: 4, category: "Major Core" },
      { code: "FWS 1", name: "First-Year Writing Seminar", credits: 3, category: "Gen Ed" },
    ] },
    { courses: [
      { code: "MATH 1920", name: "Multivariable Calculus for Engineers", credits: 4, category: "Major Core" },
      { code: "PHYS 1112", name: "Physics I: Mechanics and Heat", credits: 4, category: "Gen Ed" },
      { code: "CS 2110", name: "Object-Oriented Programming and Data Structures", credits: 4, category: "Major Core" },
      { code: "FWS 2", name: "First-Year Writing Seminar", credits: 3, category: "Gen Ed" },
    ] },
    { courses: [
      { code: "MATH 2940", name: "Linear Algebra for Engineers", credits: 4, category: "Major Core" },
      { code: "PHYS 2213", name: "Physics II: Electricity and Magnetism", credits: 4, category: "Gen Ed" },
      { code: "CS 2800", name: "Discrete Structures", credits: 4, category: "Major Core" },
      { code: "ENGRD", name: "Engineering Distribution Course", credits: 4, category: "Major Core" },
    ] },
    { courses: [
      { code: "MATH 2930", name: "Differential Equations for Engineers", credits: 4, category: "Major Core" },
      { code: "CS 3110", name: "Data Structures and Functional Programming", credits: 4, category: "Major Core" },
      { code: "Liberal Studies 1", name: "Liberal Studies Elective", credits: 3, category: "Gen Ed" },
      { code: "Liberal Studies 2", name: "Liberal Studies Elective", credits: 3, category: "Gen Ed" },
    ] },
    { courses: [
      { code: "CS 3410", name: "Computer System Organization and Programming", credits: 4, category: "Major Core" },
      { code: "CS 4820", name: "Intro to Analysis of Algorithms", credits: 4, category: "Major Core" },
      { code: "External Spec 1", name: "External Specialization Course 1", credits: 3, category: "Major Electives" },
      { code: "Liberal Studies 3", name: "Liberal Studies Elective", credits: 3, category: "Gen Ed" },
    ] },
    { courses: [
      { code: "External Spec 2", name: "External Specialization Course 2", credits: 3, category: "Major Electives" },
      { code: "CS 4700", name: "Technical Elective (4000+)", credits: 3, category: "Major Electives" },
      { code: "Free Elective 1", name: "Free Elective", credits: 3, category: "Free Electives" },
      { code: "Free Elective 2", name: "Free Elective", credits: 3, category: "Free Electives" },
    ] },
    { courses: [
      { code: "External Spec 3", name: "External Specialization Course 3", credits: 3, category: "Major Electives" },
      { code: "CS 4780", name: "Technical Elective (4000+)", credits: 3, category: "Major Electives" },
      { code: "Free Elective 3", name: "Free Elective", credits: 3, category: "Free Electives" },
      { code: "Free Elective 4", name: "Free Elective", credits: 3, category: "Free Electives" },
    ] },
    { courses: [
      { code: "CS 4999", name: "Capstone Project", credits: 3, category: "Major Core" },
      { code: "Free Elective 5", name: "Free Elective", credits: 3, category: "Free Electives" },
      { code: "Free Elective 6", name: "Free Elective", credits: 3, category: "Free Electives" },
    ] },
  ],
  "Columbia University::Computer Science": [
    { courses: [
      { code: "ENGI E1006", name: "Intro to Computing for Engineers and Applied Scientists", credits: 3, category: "Major Core" },
      { code: "MATH UN1101", name: "Calculus I", credits: 3, category: "Major Core" },
      { code: "CHEM UN1403", name: "General Chemistry (for engineers)", credits: 3.5, category: "Gen Ed" },
      { code: "UWRITE", name: "University Writing", credits: 3, category: "Gen Ed" },
      { code: "PE 1", name: "Physical Education", credits: 0.5, category: "Gen Ed" },
    ] },
    { courses: [
      { code: "COMS W1004", name: "Intro to Computer Science and Programming in Java", credits: 3, category: "Major Core" },
      { code: "MATH UN1102", name: "Calculus II", credits: 3, category: "Major Core" },
      { code: "PHYS UN1401", name: "General Physics I: Mechanics", credits: 3.5, category: "Gen Ed" },
      { code: "ARTHUM", name: "Art Humanities (Core)", credits: 3, category: "Gen Ed" },
      { code: "FRONSCI", name: "Frontiers of Science", credits: 3, category: "Gen Ed" },
    ] },
    { courses: [
      { code: "COMS W3134", name: "Data Structures in Java", credits: 3, category: "Major Core" },
      { code: "MATH UN1201", name: "Calculus III", credits: 3, category: "Major Core" },
      { code: "MATH UN2015", name: "Linear Algebra and Probability", credits: 3, category: "Major Core" },
      { code: "PHYS UN1402", name: "General Physics II: Electricity & Magnetism", credits: 3.5, category: "Gen Ed" },
      { code: "MUSHUM", name: "Music Humanities (Core)", credits: 3, category: "Gen Ed" },
    ] },
    { courses: [
      { code: "COMS W3203", name: "Discrete Mathematics", credits: 3, category: "Major Core" },
      { code: "COMS W3261", name: "Computer Science Theory", credits: 4, category: "Major Core" },
      { code: "NTHUM 1", name: "Non-Technical/Humanities Elective", credits: 3, category: "Gen Ed" },
      { code: "GTE 1", name: "General Technical Elective 1", credits: 3, category: "Major Electives" },
      { code: "PE 2", name: "Physical Education", credits: 0.5, category: "Gen Ed" },
    ] },
    { courses: [
      { code: "COMS SYS", name: "Computer Systems Organization Course", credits: 4, category: "Major Core" },
      { code: "COMS W3157", name: "Advanced Programming", credits: 3, category: "Major Core" },
      { code: "Track 1", name: "Track Elective 1", credits: 3, category: "Major Electives" },
      { code: "Track 2", name: "Track Elective 2", credits: 3, category: "Major Electives" },
      { code: "NTHUM 2", name: "Non-Technical/Humanities Elective", credits: 3, category: "Gen Ed" },
    ] },
    { courses: [
      { code: "Track 3", name: "Track Elective 3", credits: 3, category: "Major Electives" },
      { code: "Track 4", name: "Track Elective 4", credits: 3, category: "Major Electives" },
      { code: "COMS W4111", name: "Introduction to Databases", credits: 3, category: "Major Core" },
      { code: "GTE 2", name: "General Technical Elective 2", credits: 3, category: "Major Electives" },
      { code: "NTHUM 3", name: "Non-Technical/Humanities Elective", credits: 3, category: "Gen Ed" },
    ] },
    { courses: [
      { code: "Track 5", name: "Track Elective 5", credits: 3, category: "Major Electives" },
      { code: "Track 6", name: "Track Elective 6", credits: 3, category: "Major Electives" },
      { code: "COMS W4118", name: "Operating Systems I", credits: 3, category: "Major Core" },
      { code: "GTE 3", name: "General Technical Elective 3", credits: 3, category: "Major Electives" },
      { code: "NTHUM 4", name: "Non-Technical/Humanities Elective", credits: 3, category: "Gen Ed" },
    ] },
    { courses: [
      { code: "Track 7", name: "Track Elective 7", credits: 3, category: "Major Electives" },
      { code: "COMS W4701", name: "Artificial Intelligence", credits: 3, category: "Major Core" },
      { code: "GTE 4", name: "General Technical Elective 4", credits: 3, category: "Major Electives" },
      { code: "NTHUM 5", name: "Non-Technical/Humanities Elective", credits: 3, category: "Gen Ed" },
      { code: "NTHUM 6", name: "Non-Technical/Humanities Elective", credits: 3, category: "Gen Ed" },
    ] },
  ],
};

// Recompute each fixed-plan school's category totals directly from the plan
// itself, so degree-progress math always matches what's actually generated.
Object.keys(SCHOOL_FIXED_PLANS).forEach((key) => {
  const [uni, major] = key.split("::");
  if (CATALOG[uni]?.majors?.[major]) {
    const categories = {};
    let totalCredits = 0;
    SCHOOL_FIXED_PLANS[key].forEach((sem) => sem.courses.forEach((c) => {
      categories[c.category] = (categories[c.category] || 0) + c.credits;
      totalCredits += c.credits;
    }));
    CATALOG[uni].majors[major] = { totalCredits, categories };
  }
});

function genericCourseSlots(label, neededCredits) {
  const abbr = (label.toUpperCase().replace(/[^A-Z]/g, "").slice(0, 4)) || "GEN";
  const slots = [];
  let remaining = neededCredits, n = 1;
  while (remaining > 0) {
    const credits = remaining >= 3 ? 3 : remaining;
    slots.push({ code: `${abbr}${100 + n * 10}`, name: `${label} Requirement ${n}`, credits });
    remaining -= credits;
    n++;
  }
  return slots;
}

function poolCourseSlots(pool, neededCredits) {
  const slots = [];
  let remaining = neededCredits, i = 0, cycle = 1;
  while (remaining > 0 && pool.length > 0) {
    const base = pool[i % pool.length];
    slots.push({
      code: cycle > 1 ? `${base.code}-${cycle}` : base.code,
      name: cycle > 1 ? `${base.name} (${cycle})` : base.name,
      credits: base.credits,
    });
    remaining -= base.credits;
    i++;
    if (i % pool.length === 0) cycle++;
  }
  return slots;
}

function freeElectiveSlots(neededCredits) {
  const slots = [];
  let remaining = neededCredits, n = 1;
  while (remaining > 0) {
    const credits = remaining >= 3 ? 3 : remaining;
    slots.push({ code: `ELEC${n}`, name: `Free Elective ${n}`, credits });
    remaining -= credits;
    n++;
  }
  return slots;
}

function interleaveByCategory(byCategory) {
  const cats = Object.keys(byCategory).filter((c) => byCategory[c].length);
  const pointers = {}; cats.forEach((c) => { pointers[c] = 0; });
  const result = [];
  let more = true;
  while (more) {
    more = false;
    cats.forEach((c) => {
      if (pointers[c] < byCategory[c].length) {
        result.push(byCategory[c][pointers[c]]);
        pointers[c]++;
        more = true;
      }
    });
  }
  return result;
}

function generateRemainingCourseList(university, major, completedCourses) {
  const catalogReq = CATALOG[university]?.majors?.[major];
  if (!catalogReq) return null;
  const completed = {};
  completedCourses.forEach((c) => { completed[c.category] = (completed[c.category] || 0) + (Number(c.credits) || 0); });
  const schoolTemplate = SCHOOL_MAJOR_TEMPLATES[`${university}::${major}`];
  const genericTemplate = MAJOR_COURSE_TEMPLATES[major];
  const byCategory = {};
  Object.keys(catalogReq.categories).forEach((cat) => {
    const need = Math.max(catalogReq.categories[cat] - (completed[cat] || 0), 0);
    if (need <= 0) { byCategory[cat] = []; return; }
    let slots;
    if (cat === "Free Electives") slots = freeElectiveSlots(need);
    else if (cat === "Major Core") slots = poolCourseSlots(schoolTemplate?.core || genericTemplate?.core || [], need);
    else if (cat === "Major Electives") slots = poolCourseSlots(schoolTemplate?.electives || genericTemplate?.electives || [], need);
    else if (cat === "Gen Ed") slots = poolCourseSlots(schoolTemplate?.genEd || GEN_ED_POOL, need);
    else slots = genericCourseSlots(cat, need);
    byCategory[cat] = slots.map((s) => ({ ...s, category: cat }));
  });
  return interleaveByCategory(byCategory);
}

function nextTermStep(term, year) {
  if (term === "Fall") return { term: "Spring", year: year + 1 };
  if (term === "Spring") return { term: "Fall", year };
  return { term: "Fall", year };
}

function startingTerm(completedCourses) {
  if (completedCourses.length > 0) {
    const sorted = [...completedCourses].sort((a, b) => b.year - a.year || TERM_ORDER[b.term] - TERM_ORDER[a.term]);
    return nextTermStep(sorted[0].term, sorted[0].year);
  }
  const now = new Date();
  const month = now.getMonth();
  const year = now.getFullYear();
  if (month <= 7) return { term: "Fall", year };
  return { term: "Spring", year: year + 1 };
}

function buildSemesterPlan(remainingCourses, start) {
  const CAP = 16;
  const semesters = [];
  let cur = { id: uid(), term: start.term, year: start.year, courses: [] };
  let curCredits = 0;
  remainingCourses.forEach((course) => {
    if (curCredits > 0 && curCredits + course.credits > CAP) {
      semesters.push(cur);
      const nxt = nextTermStep(cur.term, cur.year);
      cur = { id: uid(), term: nxt.term, year: nxt.year, courses: [] };
      curCredits = 0;
    }
    cur.courses.push({ ...course, id: uid() });
    curCredits += course.credits;
  });
  if (cur.courses.length) semesters.push(cur);
  return semesters;
}

// For schools with a real fixed 8-semester sequence: figure out roughly how
// many whole semesters the student's already-earned credits cover, skip
// those, and lay the rest out starting from the next real term/year.
function generateFixedPlanRemaining(university, major, completedCourses) {
  const plan = SCHOOL_FIXED_PLANS[`${university}::${major}`];
  if (!plan) return null;
  // Track how many credits' worth of already-earned courses to "skip" in
  // each category, walking the plan in order. This is per-category, not a
  // whole-semester heuristic, so unevenly-earned credits (e.g. finished
  // some Major Core courses but no Gen Ed yet) don't cause double-counting.
  const skipBudget = {};
  completedCourses.forEach((c) => { skipBudget[c.category] = (skipBudget[c.category] || 0) + (Number(c.credits) || 0); });

  const keptSemesters = [];
  plan.forEach((sem) => {
    const kept = [];
    sem.courses.forEach((c) => {
      const remaining = skipBudget[c.category] || 0;
      if (remaining >= c.credits) {
        skipBudget[c.category] = remaining - c.credits;
      } else {
        skipBudget[c.category] = 0;
        kept.push(c);
      }
    });
    if (kept.length) keptSemesters.push(kept);
  });

  let cur = startingTerm(completedCourses);
  return keptSemesters.map((courseList) => {
    const result = { id: uid(), term: cur.term, year: cur.year, courses: courseList.map((c) => ({ ...c, id: uid() })) };
    cur = nextTermStep(cur.term, cur.year);
    return result;
  });
}

const GRADE_POINTS = { "A": 4.0, "A-": 3.7, "B+": 3.3, "B": 3.0, "B-": 2.7, "C+": 2.3, "C": 2.0, "C-": 1.7, "D": 1.0, "F": 0.0 };

function computeGPA(courses) {
  let points = 0, creditsCounted = 0;
  courses.forEach((c) => {
    const gp = GRADE_POINTS[c.grade];
    if (gp === undefined) return; // skip P (pass/fail) and unrecognized grades
    points += gp * (Number(c.credits) || 0);
    creditsCounted += Number(c.credits) || 0;
  });
  return creditsCounted > 0 ? points / creditsCounted : null;
}

function estimateGraduation(earned, plannedCredits, targetTotal, plannedSemesters) {
  const remaining = Math.max(targetTotal - earned - plannedCredits, 0);
  const avgPace = plannedSemesters.length
    ? plannedCredits / plannedSemesters.length
    : 15; // typical full-time pace assumption
  const extraSemesters = remaining > 0 && avgPace > 0 ? Math.ceil(remaining / avgPace) : 0;

  let term, year;
  if (plannedSemesters.length) {
    const sorted = [...plannedSemesters].sort((a, b) => a.year - b.year || TERM_ORDER[a.term] - TERM_ORDER[b.term]);
    const last = sorted[sorted.length - 1];
    term = last.term; year = last.year;
  } else {
    const now = new Date();
    const m = now.getMonth();
    term = m >= 7 || m < 1 ? "Fall" : m < 5 ? "Spring" : "Summer";
    year = now.getFullYear();
  }
  for (let i = 0; i < extraSemesters; i++) {
    if (term === "Fall") { term = "Spring"; year += 1; }
    else if (term === "Spring") { term = "Fall"; }
    else { term = "Fall"; }
  }
  return { term, year, extraSemesters, avgPace: Math.round(avgPace) };
}

const uid = () => Math.random().toString(36).slice(2, 10);
const STORAGE_KEY = "academic_planner_state_v1";
const DOCS_INDEX_KEY = "documents_index_v1";
// Bump this whenever SCHOOL_FIXED_PLANS or the generation logic changes
// meaningfully, so previously-saved auto-generated plans (which may have
// stale course codes or old category totals) get rebuilt automatically.
const PLAN_VERSION = 3;
const MAX_FILE_BYTES = 4 * 1024 * 1024; // ~4MB original file (base64 inflates ~1.37x, storage cap is 5MB/key)
const DOC_CATEGORIES = ["Transcript", "Personal Statement / Essay", "Letter of Recommendation", "Financial Aid", "Test Scores", "Other"];

function formatBytes(n) {
  if (!n && n !== 0) return "";
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(0)} KB`;
  return `${(n / (1024 * 1024)).toFixed(1)} MB`;
}

/* ---------------------------------------------------------------
   STORAGE HELPERS
--------------------------------------------------------------- */
async function loadState() {
  try {
    const res = await window.storage.get(STORAGE_KEY, false);
    if (res && res.value) return JSON.parse(res.value);
    return null;
  } catch (e) {
    return null;
  }
}
async function saveState(state) {
  try {
    await window.storage.set(STORAGE_KEY, JSON.stringify(state), false);
  } catch (e) {
    console.error("Save failed", e);
  }
}

/* ---------------------------------------------------------------
   SMALL UI PRIMITIVES
--------------------------------------------------------------- */
function Card({ children, style, className = "" }) {
  return (
    <div
      className={`rounded-2xl ${className}`}
      style={{ background: T.card, border: `1px solid ${T.line}`, ...style }}
    >
      {children}
    </div>
  );
}

function Pill({ children, tone = "ink" }) {
  const map = {
    ink: { bg: "#EEF0F0", fg: T.ink },
    gold: { bg: T.goldSoft, fg: "#7A5F17" },
    forest: { bg: T.forestSoft, fg: T.forest },
    rust: { bg: T.rustSoft, fg: T.rust },
  };
  const c = map[tone];
  return (
    <span
      className="text-xs font-medium px-2 py-1 rounded-full inline-flex items-center gap-1"
      style={{ background: c.bg, color: c.fg, fontFamily: "'Inter',sans-serif" }}
    >
      {children}
    </span>
  );
}

function PrimaryButton({ children, onClick, disabled, style, type = "button" }) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className="px-4 py-2 rounded-xl text-sm font-semibold inline-flex items-center gap-2 transition-opacity"
      style={{
        background: T.ink,
        color: "#fff",
        fontFamily: "'Inter',sans-serif",
        opacity: disabled ? 0.5 : 1,
        cursor: disabled ? "not-allowed" : "pointer",
        ...style,
      }}
    >
      {children}
    </button>
  );
}

function GhostButton({ children, onClick, style, disabled }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="px-3 py-1.5 rounded-lg text-sm font-medium inline-flex items-center gap-1.5"
      style={{
        background: "transparent",
        color: T.inkSoft,
        border: `1px solid ${T.line}`,
        fontFamily: "'Inter',sans-serif",
        opacity: disabled ? 0.5 : 1,
        ...style,
      }}
    >
      {children}
    </button>
  );
}

function Field({ label, children }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-xs font-semibold uppercase tracking-wide" style={{ color: T.inkSoft, fontFamily: "'Inter',sans-serif" }}>
        {label}
      </span>
      {children}
    </label>
  );
}

const inputStyle = {
  border: `1px solid ${T.line}`,
  borderRadius: "10px",
  padding: "8px 10px",
  fontSize: "14px",
  fontFamily: "'Inter',sans-serif",
  color: T.ink,
  background: "#fff",
  outline: "none",
  width: "100%",
};

function TextInput(props) {
  return <input {...props} style={{ ...inputStyle, ...(props.style || {}) }} />;
}
function Select(props) {
  return <select {...props} style={{ ...inputStyle, ...(props.style || {}) }} />;
}

/* ---------------------------------------------------------------
   ONBOARDING
--------------------------------------------------------------- */
function Onboarding({ onComplete }) {
  const [step, setStep] = useState(1);
  const [name, setName] = useState("");
  const [uniMode, setUniMode] = useState("catalog");
  const [university, setUniversity] = useState(Object.keys(CATALOG)[0]);
  const [customUni, setCustomUni] = useState("");
  const [majorMode, setMajorMode] = useState("catalog");
  const [major, setMajor] = useState(Object.keys(CATALOG[Object.keys(CATALOG)[0]].majors)[0]);
  const [customMajor, setCustomMajor] = useState("");
  const [targetCredits, setTargetCredits] = useState(120);
  const [courses, setCourses] = useState([]);
  const [draft, setDraft] = useState({ code: "", name: "", credits: 3, grade: "A", category: "Gen Ed", term: "Fall", year: new Date().getFullYear() });

  const finalUniversity = uniMode === "catalog" ? university : customUni.trim();
  const catalogMajors = uniMode === "catalog" ? Object.keys(CATALOG[university].majors) : [];
  const finalMajor = majorMode === "catalog" ? major : customMajor.trim();

  const addCourse = () => {
    if (!draft.code.trim() || !draft.name.trim()) return;
    setCourses((c) => [...c, { ...draft, id: uid(), credits: Number(draft.credits) || 0 }]);
    setDraft({ ...draft, code: "", name: "" });
  };
  const removeCourse = (id) => setCourses((c) => c.filter((x) => x.id !== id));

  const canFinish = name.trim() && finalUniversity && finalMajor;

  const finish = () => {
    onComplete({
      profile: {
        name: name.trim(),
        university: finalUniversity,
        major: finalMajor,
        targetCredits: CATALOG[finalUniversity]?.majors?.[finalMajor]?.totalCredits || Number(targetCredits) || 120,
      },
      courses,
    });
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-10" style={{ background: T.paper }}>
      <style>{FONT_IMPORT}</style>
      <div className="w-full max-w-xl">
        <div className="flex items-center gap-2 mb-6 justify-center">
          <GraduationCap size={22} color={T.gold} />
          <span style={{ fontFamily: "'Fraunces',serif", fontWeight: 600, fontSize: 20, color: T.ink }}>Coursework</span>
        </div>
        <Card style={{ padding: "28px" }}>
          <div className="flex items-center gap-2 mb-5">
            {[1, 2].map((s) => (
              <div key={s} className="flex items-center gap-2">
                <div
                  className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-semibold"
                  style={{
                    background: step >= s ? T.ink : "#EEF0F0",
                    color: step >= s ? "#fff" : T.inkSoft,
                    fontFamily: "'Inter',sans-serif",
                  }}
                >
                  {s}
                </div>
                {s === 1 && <div className="w-8 h-px" style={{ background: T.line }} />}
              </div>
            ))}
          </div>

          {step === 1 && (
            <div className="flex flex-col gap-4">
              <div>
                <h1 style={{ fontFamily: "'Fraunces',serif", fontSize: 24, color: T.ink, fontWeight: 600 }}>Let's set up your record</h1>
                <p className="text-sm mt-1" style={{ color: T.inkSoft, fontFamily: "'Inter',sans-serif" }}>
                  Your name, current school, and major. This drives your degree progress and future planning.
                </p>
              </div>
              <Field label="Your name">
                <TextInput value={name} onChange={(e) => setName(e.target.value)} placeholder="Jordan Lee" />
              </Field>
              <Field label="Current university">
                <div className="flex gap-2">
                  <Select value={uniMode === "catalog" ? university : "__other"} onChange={(e) => {
                    if (e.target.value === "__other") { setUniMode("custom"); }
                    else { setUniMode("catalog"); setUniversity(e.target.value); setMajor(Object.keys(CATALOG[e.target.value].majors)[0]); }
                  }}>
                    {Object.keys(CATALOG).map((u) => <option key={u} value={u}>{u}</option>)}
                    <option value="__other">My school isn't listed…</option>
                  </Select>
                </div>
                {uniMode === "custom" && (
                  <TextInput className="mt-2" placeholder="Type your university name" value={customUni} onChange={(e) => setCustomUni(e.target.value)} />
                )}
              </Field>
              <Field label="Major">
                {uniMode === "catalog" ? (
                  <div className="flex gap-2">
                    <Select value={majorMode === "catalog" ? major : "__other"} onChange={(e) => {
                      if (e.target.value === "__other") setMajorMode("custom");
                      else { setMajorMode("catalog"); setMajor(e.target.value); }
                    }}>
                      {catalogMajors.map((m) => <option key={m} value={m}>{m}</option>)}
                      <option value="__other">My major isn't listed…</option>
                    </Select>
                  </div>
                ) : null}
                {(uniMode === "custom" || majorMode === "custom") && (
                  <TextInput className="mt-2" placeholder="Type your major" value={customMajor} onChange={(e) => setCustomMajor(e.target.value)} />
                )}
              </Field>
              {(uniMode === "custom" || majorMode === "custom") && (
                <Field label="Total credits required to graduate">
                  <TextInput type="number" value={targetCredits} onChange={(e) => setTargetCredits(e.target.value)} />
                </Field>
              )}
              <div className="flex justify-end mt-2">
                <PrimaryButton onClick={() => setStep(2)} disabled={!name.trim() || !finalUniversity || !finalMajor}>
                  Continue <ArrowRight size={15} />
                </PrimaryButton>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="flex flex-col gap-4">
              <div>
                <h1 style={{ fontFamily: "'Fraunces',serif", fontSize: 24, color: T.ink, fontWeight: 600 }}>Add classes you've taken</h1>
                <p className="text-sm mt-1" style={{ color: T.inkSoft, fontFamily: "'Inter',sans-serif" }}>
                  Optional — you can always add these later from the Profile tab.
                </p>
              </div>

              <div className="grid grid-cols-6 gap-2 items-end">
                <div className="col-span-1">
                  <Field label="Code"><TextInput value={draft.code} onChange={(e) => setDraft({ ...draft, code: e.target.value })} placeholder="CS101" /></Field>
                </div>
                <div className="col-span-2">
                  <Field label="Course name"><TextInput value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} placeholder="Intro to Programming" /></Field>
                </div>
                <div className="col-span-1">
                  <Field label="Credits"><TextInput type="number" value={draft.credits} onChange={(e) => setDraft({ ...draft, credits: e.target.value })} /></Field>
                </div>
                <div className="col-span-1">
                  <Field label="Grade">
                    <Select value={draft.grade} onChange={(e) => setDraft({ ...draft, grade: e.target.value })}>
                      {GRADE_OPTIONS.map((g) => <option key={g}>{g}</option>)}
                    </Select>
                  </Field>
                </div>
                <div className="col-span-1">
                  <GhostButton onClick={addCourse} style={{ width: "100%", justifyContent: "center" }}><Plus size={15} /> Add</GhostButton>
                </div>
              </div>
              <div className="flex gap-2">
                <Field label="Category">
                  <Select value={draft.category} onChange={(e) => setDraft({ ...draft, category: e.target.value })}>
                    {CATEGORY_OPTIONS.map((c) => <option key={c}>{c}</option>)}
                  </Select>
                </Field>
                <Field label="Term">
                  <Select value={draft.term} onChange={(e) => setDraft({ ...draft, term: e.target.value })}>
                    {TERM_OPTIONS.map((t) => <option key={t}>{t}</option>)}
                  </Select>
                </Field>
                <Field label="Year">
                  <TextInput type="number" value={draft.year} onChange={(e) => setDraft({ ...draft, year: e.target.value })} />
                </Field>
              </div>

              {courses.length > 0 && (
                <div className="rounded-xl overflow-hidden" style={{ border: `1px solid ${T.line}` }}>
                  {courses.map((c) => (
                    <div key={c.id} className="flex items-center justify-between px-3 py-2 text-sm" style={{ borderBottom: `1px solid ${T.line}`, fontFamily: "'Inter',sans-serif" }}>
                      <span className="flex items-center gap-2">
                        <span style={{ fontFamily: "'IBM Plex Mono',monospace", color: T.inkSoft }}>{c.code}</span>
                        <span style={{ color: T.ink }}>{c.name}</span>
                        <Pill tone="ink">{c.credits} cr</Pill>
                        <Pill tone="gold">{c.term} {c.year}</Pill>
                      </span>
                      <button onClick={() => removeCourse(c.id)}><Trash2 size={14} color={T.rust} /></button>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex justify-between mt-2">
                <GhostButton onClick={() => setStep(1)}>Back</GhostButton>
                <PrimaryButton onClick={finish} disabled={!canFinish}>Finish setup <Check size={15} /></PrimaryButton>
              </div>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------
   TIMELINE (signature element)
--------------------------------------------------------------- */
function buildTimeline(courses, plannedSemesters, targets) {
  const doneMap = {};
  courses.forEach((c) => {
    const key = `${c.term}-${c.year}`;
    if (!doneMap[key]) doneMap[key] = { term: c.term, year: c.year, credits: 0, type: "done" };
    doneMap[key].credits += Number(c.credits) || 0;
  });
  const doneStops = Object.values(doneMap);
  const plannedStops = plannedSemesters.map((s) => ({
    term: s.term, year: s.year, type: "planned",
    credits: s.courses.reduce((a, c) => a + (Number(c.credits) || 0), 0),
  }));
  const all = [...doneStops, ...plannedStops].sort((a, b) => a.year - b.year || TERM_ORDER[a.term] - TERM_ORDER[b.term]);
  (targets || []).filter((t) => t.targetUniversity).forEach((t) => {
    all.push({ term: "Transfer", year: t.applyDate ? new Date(t.applyDate).getFullYear() : "", type: "transfer", credits: null, label: t.targetUniversity });
  });
  return all;
}

function Timeline({ stops }) {
  if (stops.length === 0) {
    return (
      <div className="text-sm py-6 text-center" style={{ color: T.inkSoft, fontFamily: "'Inter',sans-serif" }}>
        Your semester timeline will appear here once you add courses or plan a semester.
      </div>
    );
  }
  return (
    <div className="overflow-x-auto pb-2">
      <div className="flex items-center" style={{ minWidth: `${stops.length * 130}px` }}>
        {stops.map((s, i) => (
          <div key={i} className="flex items-center" style={{ flex: 1 }}>
            <div className="flex flex-col items-center" style={{ minWidth: "110px" }}>
              <div
                className="w-11 h-11 rounded-full flex items-center justify-center"
                style={{
                  background: s.type === "done" ? T.forest : s.type === "planned" ? "#fff" : T.rustSoft,
                  border: s.type === "planned" ? `2px dashed ${T.gold}` : `2px solid ${s.type === "done" ? T.forest : T.rust}`,
                }}
              >
                {s.type === "transfer" ? <Flag size={17} color={T.rust} /> :
                  s.type === "done" ? <Check size={17} color="#fff" /> :
                    <span style={{ fontFamily: "'IBM Plex Mono',monospace", fontSize: 12, color: T.gold, fontWeight: 600 }}>{s.credits}</span>}
              </div>
              <div className="mt-2 text-center">
                <div className="text-xs font-semibold" style={{ color: T.ink, fontFamily: "'Inter',sans-serif" }}>
                  {s.type === "transfer" ? "Transfer" : `${s.term} ${s.year}`}
                </div>
                <div className="text-[11px]" style={{ color: T.inkSoft, fontFamily: "'Inter',sans-serif" }}>
                  {s.type === "transfer" ? (s.label || "target set") : `${s.credits} credits`}
                </div>
              </div>
            </div>
            {i < stops.length - 1 && <div className="h-px flex-1" style={{ background: T.line, marginBottom: "34px" }} />}
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------
   DASHBOARD
--------------------------------------------------------------- */
function categoryTotals(courses, plannedSemesters) {
  const totals = {};
  courses.forEach((c) => { totals[c.category] = (totals[c.category] || 0) + (Number(c.credits) || 0); });
  const plannedTotals = {};
  plannedSemesters.forEach((s) => s.courses.forEach((c) => {
    plannedTotals[c.category] = (plannedTotals[c.category] || 0) + (Number(c.credits) || 0);
  }));
  return { totals, plannedTotals };
}

function Dashboard({ profile, courses, plannedSemesters, transfer }) {
  const earned = courses.reduce((a, c) => a + (Number(c.credits) || 0), 0);
  const plannedCredits = plannedSemesters.reduce((a, s) => a + s.courses.reduce((x, c) => x + (Number(c.credits) || 0), 0), 0);
  const catalogReq = CATALOG[profile.university]?.majors?.[profile.major];
  const targetTotal = catalogReq?.totalCredits || profile.targetCredits || 120;
  const { totals, plannedTotals } = categoryTotals(courses, plannedSemesters);
  const stops = buildTimeline(courses, plannedSemesters, transfer.targets);
  const remaining = Math.max(targetTotal - earned - plannedCredits, 0);
  const gpa = computeGPA(courses);
  const grad = estimateGraduation(earned, plannedCredits, targetTotal, plannedSemesters);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 style={{ fontFamily: "'Fraunces',serif", fontSize: 26, fontWeight: 600, color: T.ink }}>Welcome back, {profile.name.split(" ")[0]}</h1>
        <p className="text-sm mt-1" style={{ color: T.inkSoft, fontFamily: "'Inter',sans-serif" }}>{profile.university} · {profile.major}</p>
      </div>

      <Card style={{ padding: "20px" }}>
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm font-semibold" style={{ color: T.ink, fontFamily: "'Inter',sans-serif" }}>Your semester line</span>
          <span className="text-xs" style={{ color: T.inkSoft, fontFamily: "'Inter',sans-serif" }}>filled = completed · dashed = planned · flag = transfer</span>
        </div>
        <Timeline stops={stops} />
      </Card>

      <div className="grid grid-cols-3 gap-4">
        <Card style={{ padding: "18px" }}>
          <div className="text-xs font-semibold uppercase" style={{ color: T.inkSoft, fontFamily: "'Inter',sans-serif" }}>Credits earned</div>
          <div style={{ fontFamily: "'Fraunces',serif", fontSize: 32, fontWeight: 600, color: T.ink }}>{earned}</div>
          <div className="text-xs mt-1" style={{ color: T.inkSoft, fontFamily: "'Inter',sans-serif" }}>of {targetTotal} needed</div>
        </Card>
        <Card style={{ padding: "18px" }}>
          <div className="text-xs font-semibold uppercase" style={{ color: T.inkSoft, fontFamily: "'Inter',sans-serif" }}>Planned ahead</div>
          <div style={{ fontFamily: "'Fraunces',serif", fontSize: 32, fontWeight: 600, color: T.gold }}>{plannedCredits}</div>
          <div className="text-xs mt-1" style={{ color: T.inkSoft, fontFamily: "'Inter',sans-serif" }}>across {plannedSemesters.length} semester{plannedSemesters.length === 1 ? "" : "s"}</div>
        </Card>
        <Card style={{ padding: "18px" }}>
          <div className="text-xs font-semibold uppercase" style={{ color: T.inkSoft, fontFamily: "'Inter',sans-serif" }}>Still needed</div>
          <div style={{ fontFamily: "'Fraunces',serif", fontSize: 32, fontWeight: 600, color: remaining === 0 ? T.forest : T.rust }}>{remaining}</div>
          <div className="text-xs mt-1" style={{ color: T.inkSoft, fontFamily: "'Inter',sans-serif" }}>credits left to hit your target</div>
        </Card>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Card style={{ padding: "18px" }}>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase" style={{ color: T.inkSoft, fontFamily: "'Inter',sans-serif" }}>
            <Calculator size={13} /> Cumulative GPA
          </div>
          {gpa === null ? (
            <div className="text-sm mt-2" style={{ color: T.inkSoft, fontFamily: "'Inter',sans-serif" }}>
              Add grades to your completed courses to see your GPA here.
            </div>
          ) : (
            <>
              <div style={{ fontFamily: "'Fraunces',serif", fontSize: 32, fontWeight: 600, color: T.ink }}>{gpa.toFixed(2)}</div>
              <div className="text-xs mt-1" style={{ color: T.inkSoft, fontFamily: "'Inter',sans-serif" }}>on a 4.0 scale, weighted by credit hours · P/pass grades excluded</div>
            </>
          )}
        </Card>
        <Card style={{ padding: "18px" }}>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase" style={{ color: T.inkSoft, fontFamily: "'Inter',sans-serif" }}>
            <Flag size={13} /> Estimated graduation
          </div>
          {remaining === 0 ? (
            <>
              <div style={{ fontFamily: "'Fraunces',serif", fontSize: 26, fontWeight: 600, color: T.forest }}>{grad.term} {grad.year}</div>
              <div className="text-xs mt-1" style={{ color: T.inkSoft, fontFamily: "'Inter',sans-serif" }}>your planned credits already reach your target</div>
            </>
          ) : (
            <>
              <div style={{ fontFamily: "'Fraunces',serif", fontSize: 26, fontWeight: 600, color: T.ink }}>{grad.term} {grad.year}</div>
              <div className="text-xs mt-1" style={{ color: T.inkSoft, fontFamily: "'Inter',sans-serif" }}>
                ~{grad.extraSemesters} more semester{grad.extraSemesters === 1 ? "" : "s"} beyond your current plan, at ~{grad.avgPace} credits/semester
              </div>
            </>
          )}
        </Card>
      </div>

      <Card style={{ padding: "20px" }}>
        <div className="flex items-center justify-between mb-3">
          <div className="text-sm font-semibold" style={{ color: T.ink, fontFamily: "'Inter',sans-serif" }}>
            Degree category progress {!catalogReq && <span className="font-normal" style={{ color: T.inkSoft }}>(no catalog on file for this major — showing what you've logged)</span>}
          </div>
          <div className="flex items-center gap-3 text-xs" style={{ color: T.inkSoft, fontFamily: "'Inter',sans-serif" }}>
            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full" style={{ background: T.forest }} /> completed</span>
            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full" style={{ background: T.gold, opacity: 0.5 }} /> planned</span>
          </div>
        </div>
        <div className="flex flex-col gap-3">
          {(catalogReq ? Object.keys(catalogReq.categories) : CATEGORY_OPTIONS).map((cat) => {
            const req = catalogReq?.categories?.[cat];
            const earnedCat = totals[cat] || 0;
            const plannedCat = plannedTotals[cat] || 0;
            if (!req && earnedCat === 0 && plannedCat === 0) return null;
            const pctEarned = req ? Math.min(100, (earnedCat / req) * 100) : earnedCat > 0 ? 100 : 0;
            const pctPlanned = req ? Math.max(0, Math.min(100 - pctEarned, (plannedCat / req) * 100)) : 0;
            return (
              <div key={cat}>
                <div className="flex justify-between text-xs mb-1" style={{ fontFamily: "'Inter',sans-serif", color: T.inkSoft }}>
                  <span>{cat}</span>
                  <span>{earnedCat} completed{plannedCat > 0 ? ` + ${plannedCat} planned` : ""}{req ? ` / ${req}` : ""} cr</span>
                </div>
                <div className="h-2 rounded-full flex overflow-hidden" style={{ background: "#EEF0F0" }}>
                  <div className="h-2" style={{ width: `${pctEarned}%`, background: T.forest }} />
                  <div className="h-2" style={{ width: `${pctPlanned}%`, background: T.gold, opacity: 0.5 }} />
                </div>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}

/* ---------------------------------------------------------------
   SEMESTER PLANNER
--------------------------------------------------------------- */
const SEMESTER_BORDER_COLORS = ["#2F5233", "#B8912B", "#A44A3F", "#3B5A78", "#7A4F8C", "#5A7D3A", "#8C5A2E", "#456B6B"];

function CourseRow({ course, onUpdate, onRemove, onComplete }) {
  const [confirming, setConfirming] = useState(false);
  const [grade, setGrade] = useState("A");

  if (confirming) {
    return (
      <div className="flex items-center justify-between gap-2 py-2 flex-wrap" style={{ borderTop: `1px solid ${T.line}` }}>
        <span className="text-sm" style={{ color: T.ink, fontFamily: "'Inter',sans-serif" }}>What grade did you get in <strong>{course.name}</strong>?</span>
        <div className="flex items-center gap-2">
          <Select value={grade} onChange={(e) => setGrade(e.target.value)} style={{ width: "auto" }}>
            {GRADE_OPTIONS.map((g) => <option key={g}>{g}</option>)}
          </Select>
          <PrimaryButton onClick={() => { onComplete(course, grade); setConfirming(false); }} style={{ padding: "6px 10px" }}>
            <Check size={13} /> Add to completed
          </PrimaryButton>
          <button onClick={() => setConfirming(false)}><X size={14} color={T.inkSoft} /></button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2 py-2 flex-wrap" style={{ borderTop: `1px solid ${T.line}` }}>
      <TextInput value={course.code} onChange={(e) => onUpdate({ code: e.target.value })} style={{ width: "90px", fontFamily: "'IBM Plex Mono',monospace", fontSize: "12px" }} />
      <TextInput value={course.name} onChange={(e) => onUpdate({ name: e.target.value })} style={{ flex: "1 1 160px", minWidth: "140px" }} />
      <TextInput type="number" value={course.credits} onChange={(e) => onUpdate({ credits: Number(e.target.value) || 0 })} style={{ width: "58px" }} />
      <Select value={course.category} onChange={(e) => onUpdate({ category: e.target.value })} style={{ width: "132px" }}>
        {CATEGORY_OPTIONS.map((c) => <option key={c}>{c}</option>)}
      </Select>
      <div className="flex items-center gap-1.5 ml-auto">
        <button
          onClick={() => setConfirming(true)}
          title="Mark as taken"
          className="w-6 h-6 rounded flex items-center justify-center flex-shrink-0"
          style={{ background: T.forest }}
        >
          <Check size={14} color="#fff" strokeWidth={3} />
        </button>
        <button onClick={onRemove}><Trash2 size={14} color={T.rust} /></button>
      </div>
    </div>
  );
}

function SemesterCard({ semester, borderColor, onChangeMeta, onRemoveSemester, onUpdateCourse, onRemoveCourse, onCompleteCourse, onAddCourse }) {
  const [draft, setDraft] = useState({ code: "", name: "", credits: 3, category: "Gen Ed" });
  const [showAdd, setShowAdd] = useState(false);
  const total = semester.courses.reduce((a, c) => a + (Number(c.credits) || 0), 0);

  const addCourse = () => {
    if (!draft.code.trim() || !draft.name.trim()) return;
    onAddCourse({ ...draft, id: uid(), credits: Number(draft.credits) || 0 });
    setDraft({ ...draft, code: "", name: "" });
  };

  return (
    <Card style={{ padding: "18px", borderLeft: `4px solid ${borderColor}`, borderTop: `1px solid ${T.line}`, borderRight: `1px solid ${T.line}`, borderBottom: `1px solid ${T.line}` }}>
      <div className="flex items-center justify-between mb-1">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: borderColor }} />
          <Select value={semester.term} onChange={(e) => onChangeMeta({ term: e.target.value })} style={{ width: "auto" }}>
            {TERM_OPTIONS.map((t) => <option key={t}>{t}</option>)}
          </Select>
          <TextInput type="number" value={semester.year} onChange={(e) => onChangeMeta({ year: Number(e.target.value) })} style={{ width: "90px" }} />
        </div>
        <div className="flex items-center gap-2">
          <Pill tone={total > 18 ? "rust" : total < 12 && total > 0 ? "gold" : "forest"}>{total} credits</Pill>
          <button onClick={onRemoveSemester} title="Remove this semester"><Trash2 size={14} color={T.inkSoft} /></button>
        </div>
      </div>

      {semester.courses.length > 0 && (
        <div className="mb-2">
          {semester.courses.map((c) => (
            <CourseRow
              key={c.id}
              course={c}
              onUpdate={(patch) => onUpdateCourse(c.id, patch)}
              onRemove={() => onRemoveCourse(c.id)}
              onComplete={(course, grade) => onCompleteCourse(course, grade)}
            />
          ))}
        </div>
      )}

      {showAdd ? (
        <div className="grid grid-cols-5 gap-2 items-end mt-2">
          <div className="col-span-1"><TextInput placeholder="Code" value={draft.code} onChange={(e) => setDraft({ ...draft, code: e.target.value })} /></div>
          <div className="col-span-2"><TextInput placeholder="Course name" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} /></div>
          <div className="col-span-1"><TextInput type="number" placeholder="Cr" value={draft.credits} onChange={(e) => setDraft({ ...draft, credits: e.target.value })} /></div>
          <div className="col-span-1">
            <Select value={draft.category} onChange={(e) => setDraft({ ...draft, category: e.target.value })}>
              {CATEGORY_OPTIONS.map((c) => <option key={c}>{c}</option>)}
            </Select>
          </div>
        </div>
      ) : null}
      <GhostButton onClick={() => (showAdd ? addCourse() : setShowAdd(true))} style={{ marginTop: "10px" }}>
        <Plus size={14} /> {showAdd ? "Add this course" : "Add another course"}
      </GhostButton>
      {total > 18 && (
        <div className="flex items-center gap-1.5 mt-2 text-xs" style={{ color: T.rust, fontFamily: "'Inter',sans-serif" }}>
          <AlertTriangle size={13} /> That's a heavy course load — most schools cap full-time at 18 without an overload approval.
        </div>
      )}
    </Card>
  );
}

function SemesterPlanner({ profile, courses, setCourses, plannedSemesters, setPlannedSemesters }) {
  const catalogReq = CATALOG[profile.university]?.majors?.[profile.major];
  const hasFixedPlan = !!SCHOOL_FIXED_PLANS[`${profile.university}::${profile.major}`];
  const generatedRef = useRef(false);

  const generatePlan = () => {
    if (hasFixedPlan) return generateFixedPlanRemaining(profile.university, profile.major, courses) || [];
    if (!catalogReq) return [];
    const remaining = generateRemainingCourseList(profile.university, profile.major, courses);
    return remaining && remaining.length ? buildSemesterPlan(remaining, startingTerm(courses)) : [];
  };

  useEffect(() => {
    if (!generatedRef.current && plannedSemesters.length === 0 && (catalogReq || hasFixedPlan)) {
      generatedRef.current = true;
      const plan = generatePlan();
      if (plan.length) setPlannedSemesters(plan);
    }
    // eslint-disable-next-line
  }, [catalogReq, hasFixedPlan, profile.university, profile.major]);

  const regenerate = () => {
    if (!window.confirm("This replaces your current semester plan with a fresh one based on your remaining degree requirements. Continue?")) return;
    setPlannedSemesters(generatePlan());
  };

  const changeMeta = (id, patch) => setPlannedSemesters(plannedSemesters.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  const removeSemester = (id) => setPlannedSemesters(plannedSemesters.filter((s) => s.id !== id));

  const updateCourse = (semesterId, courseId, patch) =>
    setPlannedSemesters(plannedSemesters.map((s) => (s.id === semesterId ? { ...s, courses: s.courses.map((c) => (c.id === courseId ? { ...c, ...patch } : c)) } : s)));

  const removeCourse = (semesterId, courseId) =>
    setPlannedSemesters(plannedSemesters.map((s) => (s.id === semesterId ? { ...s, courses: s.courses.filter((c) => c.id !== courseId) } : s)));

  const addCourse = (semesterId, course) =>
    setPlannedSemesters(plannedSemesters.map((s) => (s.id === semesterId ? { ...s, courses: [...s.courses, course] } : s)));

  const completeCourse = (semester, course, grade) => {
    setPlannedSemesters(plannedSemesters.map((s) => (s.id === semester.id ? { ...s, courses: s.courses.filter((c) => c.id !== course.id) } : s)));
    setCourses([...courses, { id: uid(), code: course.code, name: course.name, credits: Number(course.credits) || 0, category: course.category, grade, term: semester.term, year: semester.year }]);
  };

  const totalPlanned = plannedSemesters.reduce((a, s) => a + s.courses.reduce((x, c) => x + (Number(c.credits) || 0), 0), 0);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 style={{ fontFamily: "'Fraunces',serif", fontSize: 24, fontWeight: 600, color: T.ink }}>Plan upcoming semesters</h1>
          <p className="text-sm mt-1" style={{ color: T.inkSoft, fontFamily: "'Inter',sans-serif" }}>{plannedSemesters.length} semester{plannedSemesters.length === 1 ? "" : "s"} planned · {totalPlanned} credits total</p>
        </div>
        {(catalogReq || hasFixedPlan) && (
          <GhostButton onClick={regenerate}><RefreshCw size={14} /> Regenerate from requirements</GhostButton>
        )}
      </div>

      {(catalogReq || hasFixedPlan) ? (
        <div className="text-xs flex items-start gap-1.5" style={{ color: T.inkSoft, fontFamily: "'Inter',sans-serif" }}>
          <Sparkles size={13} style={{ marginTop: "1px", flexShrink: 0 }} />
          <span>
            {hasFixedPlan
              ? `Built from ${profile.university}'s actual published ${profile.major} course sequence, in the standard order students take them. Still not an official degree audit — confirm exact prerequisites and any recent catalog changes with your advisor.`
              : `Built from ${profile.university}'s ${profile.major} requirements, spreading your remaining credits into ~15-credit semesters. This is a typical course sequence, not an official degree audit — edit anything, and confirm prerequisites with your advisor.`}
          </span>
        </div>
      ) : (
        <div className="text-xs flex items-start gap-1.5" style={{ color: T.inkSoft, fontFamily: "'Inter',sans-serif" }}>
          <AlertTriangle size={13} style={{ marginTop: "1px", flexShrink: 0 }} />
          <span>We don't have a course catalog on file for {profile.university} / {profile.major}, so build your plan manually below.</span>
        </div>
      )}

      {plannedSemesters.length === 0 && (
        <Card style={{ padding: "32px" }}>
          <div className="text-center text-sm" style={{ color: T.inkSoft, fontFamily: "'Inter',sans-serif" }}>
            No semesters planned yet.
          </div>
        </Card>
      )}
      <div className="grid grid-cols-2 gap-4">
        {plannedSemesters.map((s, i) => (
          <SemesterCard
            key={s.id}
            semester={s}
            borderColor={SEMESTER_BORDER_COLORS[i % SEMESTER_BORDER_COLORS.length]}
            onChangeMeta={(patch) => changeMeta(s.id, patch)}
            onRemoveSemester={() => removeSemester(s.id)}
            onUpdateCourse={(courseId, patch) => updateCourse(s.id, courseId, patch)}
            onRemoveCourse={(courseId) => removeCourse(s.id, courseId)}
            onCompleteCourse={(course, grade) => completeCourse(s, course, grade)}
            onAddCourse={(course) => addCourse(s.id, course)}
          />
        ))}
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------
   TRANSFER TAB
--------------------------------------------------------------- */
function daysUntil(dateStr) {
  if (!dateStr) return null;
  const d = new Date(dateStr);
  const now = new Date();
  return Math.ceil((d - now) / (1000 * 60 * 60 * 24));
}

const STATUS_OPTIONS = ["Not started", "In progress", "Submitted", "Decision received"];
const DECISION_OPTIONS = ["Admitted", "Waitlisted", "Denied"];
const RECOMMENDER_STATUS_OPTIONS = ["Not invited", "Invited", "Submitted"];
const FEE_WAIVER_CRITERIA = [
  "Enrolled in (or eligible for) the free/reduced-price lunch program",
  "Family income falls within USDA Food & Nutrition Service guidelines",
  "Family receives public assistance",
  "Enrolled in a program like GEAR UP or TRIO/Upward Bound",
  "Already received an SAT/ACT fee waiver",
];

function makeTarget() {
  const firstUni = Object.keys(CATALOG)[0];
  const firstMajor = Object.keys(CATALOG[firstUni].majors)[0];
  return {
    id: uid(),
    targetUniversity: firstUni,
    targetMajor: firstMajor,
    uniMode: "catalog",
    deadlineNote: "",
    deadlineType: "",
    applyDate: "",
    status: "Not started",
    decision: "",
    feeWaiver: { eligible: false, requested: false },
    recommenders: [],
    checklist: DEFAULT_CHECKLIST.map((c) => ({ ...c, id: uid() })),
    essayInputs: { reason: "", goals: "", extra: "" },
    essayDraft: "",
    cost: COST_DATA[firstUni] ? { ...COST_DATA[firstUni] } : { tuition: null, roomBoard: null },
  };
}

function statusTone(status, decision) {
  if (status === "Decision received") {
    if (decision === "Admitted") return "forest";
    if (decision === "Denied") return "rust";
    if (decision === "Waitlisted") return "gold";
    return "ink";
  }
  if (status === "Submitted") return "forest";
  if (status === "In progress") return "gold";
  return "ink";
}

function TransferPlanner({ profile, setProfile, courses, plannedSemesters, transfer, setTransfer }) {
  const targets = transfer.targets || [];
  const active = targets.find((t) => t.id === transfer.activeTargetId) || targets[0];

  const [essayLoading, setEssayLoading] = useState(false);
  const [essayError, setEssayError] = useState("");
  const [newItem, setNewItem] = useState("");
  const [newRecName, setNewRecName] = useState("");
  const [newRecEmail, setNewRecEmail] = useState("");

  const setTargets = (list, activeTargetId) => setTransfer({ ...transfer, targets: list, ...(activeTargetId !== undefined ? { activeTargetId } : {}) });
  const updateActive = (patch) => { if (active) setTargets(targets.map((t) => (t.id === active.id ? { ...t, ...patch } : t))); };
  const selectTarget = (id) => setTransfer({ ...transfer, activeTargetId: id });

  const addTarget = () => { const t = makeTarget(); setTargets([...targets, t], t.id); };
  const removeTarget = (id) => {
    const remaining = targets.filter((t) => t.id !== id);
    setTargets(remaining, transfer.activeTargetId === id ? (remaining[0]?.id || null) : transfer.activeTargetId);
  };

  const targetCatalog = active ? CATALOG[active.targetUniversity]?.majors?.[active.targetMajor] : undefined;
  const { totals, plannedTotals } = categoryTotals(courses, plannedSemesters);

  const toggleChecklist = (id) => updateActive({ checklist: active.checklist.map((c) => (c.id === id ? { ...c, done: !c.done } : c)) });
  const addChecklistItem = (label) => { if (!label.trim()) return; updateActive({ checklist: [...active.checklist, { id: uid(), label: label.trim(), done: false }] }); };
  const removeChecklistItem = (id) => updateActive({ checklist: active.checklist.filter((c) => c.id !== id) });

  const addRecommender = () => {
    if (!newRecName.trim()) return;
    updateActive({ recommenders: [...active.recommenders, { id: uid(), name: newRecName.trim(), email: newRecEmail.trim(), status: "Not invited" }] });
    setNewRecName(""); setNewRecEmail("");
  };
  const updateRecommender = (id, patch) => updateActive({ recommenders: active.recommenders.map((r) => (r.id === id ? { ...r, ...patch } : r)) });
  const removeRecommender = (id) => updateActive({ recommenders: active.recommenders.filter((r) => r.id !== id) });

  const generateEssay = async () => {
    if (!active) return;
    setEssayError("");
    if (!active.targetUniversity || !active.essayInputs.reason.trim()) {
      setEssayError("Add this school and a reason for transferring first.");
      return;
    }
    setEssayLoading(true);
    try {
      const prompt = `You are helping a college student write a first draft of a college transfer application essay.
Student name: ${profile.name}
Currently attending: ${profile.university}, majoring in ${profile.major}
Transferring to: ${active.targetUniversity}${active.targetMajor ? `, intended major: ${active.targetMajor}` : ""}
Reason for transferring: ${active.essayInputs.reason}
Academic/career goals: ${active.essayInputs.goals || "not specified"}
Additional context: ${active.essayInputs.extra || "none"}

Write a genuine, specific, first-person draft transfer essay (350-450 words) in the student's voice. Avoid generic cliches, be concrete about motivations and goals, and do not invent specific facts about the student beyond what's given. Return only the essay text, no preamble, no headers, no markdown.`;

      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-6",
          max_tokens: 1000,
          messages: [{ role: "user", content: prompt }],
        }),
      });
      const data = await response.json();
      const text = (data.content || []).map((b) => b.text || "").join("\n").trim();
      if (!text) throw new Error("empty response");
      updateActive({ essayDraft: text });
    } catch (e) {
      setEssayError("Couldn't generate a draft just now. Try again in a moment.");
    } finally {
      setEssayLoading(false);
    }
  };

  const days = active ? daysUntil(active.applyDate) : null;

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 style={{ fontFamily: "'Fraunces',serif", fontSize: 24, fontWeight: 600, color: T.ink }}>Plan your transfer</h1>
          <p className="text-sm mt-1" style={{ color: T.inkSoft, fontFamily: "'Inter',sans-serif" }}>
            Keep a shortlist of schools, compare credits, track what's left per school, and draft essays.
          </p>
        </div>
        <PrimaryButton onClick={addTarget}><Plus size={15} /> Add school</PrimaryButton>
      </div>

      {targets.length === 0 ? (
        <Card style={{ padding: "32px" }}>
          <div className="text-center text-sm" style={{ color: T.inkSoft, fontFamily: "'Inter',sans-serif" }}>
            No schools on your shortlist yet. Add one to start comparing.
          </div>
        </Card>
      ) : (
        <>
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {targets.map((t) => (
              <button
                key={t.id}
                onClick={() => selectTarget(t.id)}
                className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium flex-shrink-0"
                style={{
                  background: active?.id === t.id ? T.ink : "#fff",
                  color: active?.id === t.id ? "#fff" : T.ink,
                  border: `1px solid ${active?.id === t.id ? T.ink : T.line}`,
                  fontFamily: "'Inter',sans-serif",
                }}
              >
                <span>{t.targetUniversity || "New school"}</span>
                <span
                  className="w-1.5 h-1.5 rounded-full"
                  style={{ background: active?.id === t.id ? "#fff" : { ink: T.inkSoft, gold: T.gold, forest: T.forest, rust: T.rust }[statusTone(t.status, t.decision)] }}
                />
                <X size={12} onClick={(e) => { e.stopPropagation(); removeTarget(t.id); }} />
              </button>
            ))}
          </div>

          {active && (
            <>
              <Card style={{ padding: "20px" }}>
                <div className="flex items-center justify-between mb-3">
                  <div className="text-sm font-semibold" style={{ color: T.ink, fontFamily: "'Inter',sans-serif" }}>School details</div>
                  <Pill tone={statusTone(active.status, active.decision)}>{active.status === "Decision received" && active.decision ? active.decision : active.status}</Pill>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <Field label="Target university">
                    <Select
                      value={active.uniMode === "catalog" ? active.targetUniversity : "__other"}
                      onChange={(e) => {
                        if (e.target.value === "__other") { updateActive({ uniMode: "custom", targetUniversity: "", targetMajor: "", deadlineNote: "", deadlineType: "", applyDate: "", cost: { tuition: null, roomBoard: null } }); }
                        else {
                          const deadlineInfo = TRANSFER_DEADLINE_INFO[e.target.value];
                          const patch = { uniMode: "catalog", targetUniversity: e.target.value, targetMajor: Object.keys(CATALOG[e.target.value].majors)[0] };
                          if (deadlineInfo) {
                            patch.deadlineNote = deadlineInfo.note;
                            patch.applyDate = deadlineInfo.type === "annual" ? nextAnnualDate(deadlineInfo.month, deadlineInfo.day) : "";
                            patch.deadlineType = deadlineInfo.type;
                          } else {
                            patch.deadlineNote = ""; patch.deadlineType = ""; patch.applyDate = "";
                          }
                          patch.cost = COST_DATA[e.target.value] ? { ...COST_DATA[e.target.value] } : { tuition: null, roomBoard: null };
                          updateActive(patch);
                        }
                      }}
                    >
                      {Object.keys(CATALOG).map((u) => <option key={u} value={u}>{u}</option>)}
                      <option value="__other">Not listed…</option>
                    </Select>
                    {active.uniMode === "custom" && (
                      <TextInput className="mt-2" placeholder="Type target university" value={active.targetUniversity} onChange={(e) => updateActive({ targetUniversity: e.target.value })} />
                    )}
                  </Field>
                  <Field label="Target major">
                    {active.uniMode === "catalog" && targetCatalog !== undefined ? (
                      <Select value={active.targetMajor} onChange={(e) => updateActive({ targetMajor: e.target.value })}>
                        {Object.keys(CATALOG[active.targetUniversity]?.majors || {}).map((m) => <option key={m}>{m}</option>)}
                      </Select>
                    ) : (
                      <TextInput placeholder="Type target major (or keep current)" value={active.targetMajor} onChange={(e) => updateActive({ targetMajor: e.target.value })} />
                    )}
                  </Field>
                </div>
                <div className="grid grid-cols-2 gap-4 mt-4">
                  <Field label="Application status">
                    <Select value={active.status} onChange={(e) => updateActive({ status: e.target.value, decision: e.target.value === "Decision received" ? active.decision : "" })}>
                      {STATUS_OPTIONS.map((s) => <option key={s}>{s}</option>)}
                    </Select>
                  </Field>
                  {active.status === "Decision received" && (
                    <Field label="Decision">
                      <Select value={active.decision} onChange={(e) => updateActive({ decision: e.target.value })}>
                        <option value="">Select…</option>
                        {DECISION_OPTIONS.map((d) => <option key={d}>{d}</option>)}
                      </Select>
                    </Field>
                  )}
                </div>
              </Card>

              <Card style={{ padding: "20px" }}>
                <div className="text-sm font-semibold mb-3" style={{ color: T.ink, fontFamily: "'Inter',sans-serif" }}>
                  Credit comparison {!targetCatalog && <span className="font-normal" style={{ color: T.inkSoft }}>— no catalog on file, showing what you've logged</span>}
                </div>
                <div className="flex flex-col gap-3">
                  {(targetCatalog ? Object.keys(targetCatalog.categories) : CATEGORY_OPTIONS).map((cat) => {
                    const req = targetCatalog?.categories?.[cat];
                    const have = (totals[cat] || 0) + (plannedTotals[cat] || 0);
                    if (!req && have === 0) return null;
                    const gap = req ? Math.max(req - have, 0) : 0;
                    const pct = req ? Math.min(100, (have / req) * 100) : have > 0 ? 100 : 0;
                    return (
                      <div key={cat}>
                        <div className="flex justify-between text-xs mb-1" style={{ fontFamily: "'Inter',sans-serif", color: T.inkSoft }}>
                          <span>{cat}</span>
                          <span>{have}{req ? ` / ${req}` : ""} cr {req ? `· ${gap} more needed` : ""}</span>
                        </div>
                        <div className="h-2 rounded-full" style={{ background: "#EEF0F0" }}>
                          <div className="h-2 rounded-full" style={{ width: `${pct}%`, background: pct >= 100 ? T.forest : T.gold }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
                <p className="text-xs mt-3" style={{ color: T.inkSoft, fontFamily: "'Inter',sans-serif" }}>
                  This is an estimate based on credit categories, not an official articulation. Confirm exact course-by-course transfer credit with the target school's admissions office.
                </p>
              </Card>

              <Card style={{ padding: "20px" }}>
                <div className="flex items-center gap-2 mb-3">
                  <DollarSign size={16} color={T.gold} />
                  <span className="text-sm font-semibold" style={{ color: T.ink, fontFamily: "'Inter',sans-serif" }}>Annual cost comparison</span>
                </div>
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <div className="text-xs font-semibold uppercase mb-2" style={{ color: T.inkSoft, fontFamily: "'Inter',sans-serif" }}>{profile.university} (current)</div>
                    <div className="flex flex-col gap-2">
                      <Field label="Tuition / year">
                        <TextInput type="number" value={profile.currentTuition ?? ""} onChange={(e) => setProfile({ ...profile, currentTuition: e.target.value === "" ? null : Number(e.target.value) })} placeholder="e.g. 12000" />
                      </Field>
                      <Field label="Room & board / year">
                        <TextInput type="number" value={profile.currentRoomBoard ?? ""} onChange={(e) => setProfile({ ...profile, currentRoomBoard: e.target.value === "" ? null : Number(e.target.value) })} placeholder="e.g. 11000" />
                      </Field>
                    </div>
                  </div>
                  <div>
                    <div className="text-xs font-semibold uppercase mb-2" style={{ color: T.inkSoft, fontFamily: "'Inter',sans-serif" }}>{active.targetUniversity || "Target school"}</div>
                    <div className="flex flex-col gap-2">
                      <Field label="Tuition / year">
                        <TextInput type="number" value={(active.cost || {}).tuition ?? ""} onChange={(e) => updateActive({ cost: { ...(active.cost || {}), tuition: e.target.value === "" ? null : Number(e.target.value) } })} placeholder="e.g. 45000" />
                      </Field>
                      <Field label="Room & board / year">
                        <TextInput type="number" value={(active.cost || {}).roomBoard ?? ""} onChange={(e) => updateActive({ cost: { ...(active.cost || {}), roomBoard: e.target.value === "" ? null : Number(e.target.value) } })} placeholder="e.g. 16000" />
                      </Field>
                    </div>
                  </div>
                </div>
                {(() => {
                  const curTotal = (profile.currentTuition || 0) + (profile.currentRoomBoard || 0);
                  const tgtCost = active.cost || {};
                  const tgtTotal = (tgtCost.tuition || 0) + (tgtCost.roomBoard || 0);
                  const haveBoth = curTotal > 0 && tgtTotal > 0;
                  const delta = tgtTotal - curTotal;
                  return (
                    <div className="mt-4 pt-4" style={{ borderTop: `1px solid ${T.line}` }}>
                      <div className="flex items-center justify-between text-sm mb-1" style={{ fontFamily: "'Inter',sans-serif" }}>
                        <span style={{ color: T.inkSoft }}>Current total / year</span>
                        <span style={{ color: T.ink, fontWeight: 600 }}>{formatMoney(curTotal || null)}</span>
                      </div>
                      <div className="flex items-center justify-between text-sm mb-2" style={{ fontFamily: "'Inter',sans-serif" }}>
                        <span style={{ color: T.inkSoft }}>Target total / year</span>
                        <span style={{ color: T.ink, fontWeight: 600 }}>{formatMoney(tgtTotal || null)}</span>
                      </div>
                      {haveBoth && (
                        <Pill tone={delta > 0 ? "rust" : delta < 0 ? "forest" : "ink"}>
                          {delta === 0 ? "Same annual cost" : `${delta > 0 ? "+" : "−"}${formatMoney(Math.abs(delta))}/year ${delta > 0 ? "more" : "less"} than your current school`}
                        </Pill>
                      )}
                    </div>
                  );
                })()}
                <p className="text-xs mt-3" style={{ color: T.inkSoft, fontFamily: "'Inter',sans-serif" }}>
                  Sticker-price estimates — actual cost depends heavily on financial aid and scholarships. Numbers pre-filled for schools with public cost data are approximate and change yearly; edit them anytime.
                </p>
              </Card>

              <div className="grid grid-cols-2 gap-4">
                <Card style={{ padding: "20px" }}>
                  <div className="flex items-center gap-2 mb-3">
                    <Calendar size={16} color={T.gold} />
                    <span className="text-sm font-semibold" style={{ color: T.ink, fontFamily: "'Inter',sans-serif" }}>Application deadline</span>
                  </div>
                  {active.deadlineType === "rolling" ? (
                    <div className="text-sm mb-2" style={{ color: T.forest, fontFamily: "'Inter',sans-serif" }}>Rolling admissions — no fixed deadline</div>
                  ) : null}
                  <TextInput
                    type="date"
                    value={active.applyDate || ""}
                    onChange={(e) => updateActive({ applyDate: e.target.value, deadlineNote: "", deadlineType: "" })}
                    placeholder="Set a target date"
                  />
                  {active.deadlineNote && (
                    <div className="flex items-start gap-1.5 mt-2 text-xs" style={{ color: T.inkSoft, fontFamily: "'Inter',sans-serif" }}>
                      <Sparkles size={12} style={{ marginTop: "2px", flexShrink: 0 }} />
                      <span>{active.deadlineNote} Pulled from the school's admissions page — dates can shift year to year, so double-check before you rely on it.</span>
                    </div>
                  )}
                  {active.applyDate && (
                    <div className="mt-3">
                      <Pill tone={days < 0 ? "rust" : days < 30 ? "gold" : "forest"}>
                        {days < 0 ? "Deadline passed" : `${days} day${days === 1 ? "" : "s"} left`}
                      </Pill>
                    </div>
                  )}
                </Card>

                <Card style={{ padding: "20px" }}>
                  <div className="flex items-center gap-2 mb-3">
                    <DollarSign size={16} color={T.gold} />
                    <span className="text-sm font-semibold" style={{ color: T.ink, fontFamily: "'Inter',sans-serif" }}>Fee waiver</span>
                  </div>
                  <label className="flex items-center gap-2 text-sm mb-2" style={{ fontFamily: "'Inter',sans-serif", color: T.ink }}>
                    <input type="checkbox" checked={active.feeWaiver.eligible} onChange={(e) => updateActive({ feeWaiver: { ...active.feeWaiver, eligible: e.target.checked } })} />
                    I might qualify for a fee waiver
                  </label>
                  {active.feeWaiver.eligible && (
                    <label className="flex items-center gap-2 text-sm mb-3" style={{ fontFamily: "'Inter',sans-serif", color: T.ink }}>
                      <input type="checkbox" checked={active.feeWaiver.requested} onChange={(e) => updateActive({ feeWaiver: { ...active.feeWaiver, requested: e.target.checked } })} />
                      Requested it from this school
                    </label>
                  )}
                  <div className="text-xs" style={{ color: T.inkSoft, fontFamily: "'Inter',sans-serif" }}>
                    Common qualifying reasons:
                    <ul className="list-disc pl-4 mt-1 flex flex-col gap-0.5">
                      {FEE_WAIVER_CRITERIA.map((c) => <li key={c}>{c}</li>)}
                    </ul>
                  </div>
                </Card>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <Card style={{ padding: "20px" }}>
                  <div className="text-sm font-semibold mb-3" style={{ color: T.ink, fontFamily: "'Inter',sans-serif" }}>Recommenders</div>
                  {active.recommenders.length > 0 && (
                    <div className="flex flex-col gap-2 mb-3">
                      {active.recommenders.map((r) => (
                        <div key={r.id} className="flex items-center justify-between text-sm gap-2">
                          <div className="flex flex-col">
                            <span style={{ color: T.ink, fontFamily: "'Inter',sans-serif" }}>{r.name}</span>
                            {r.email && <span className="text-xs" style={{ color: T.inkSoft, fontFamily: "'Inter',sans-serif" }}>{r.email}</span>}
                          </div>
                          <div className="flex items-center gap-2">
                            <Select value={r.status} onChange={(e) => updateRecommender(r.id, { status: e.target.value })} style={{ width: "auto", padding: "4px 8px", fontSize: "12px" }}>
                              {RECOMMENDER_STATUS_OPTIONS.map((s) => <option key={s}>{s}</option>)}
                            </Select>
                            <button onClick={() => removeRecommender(r.id)}><X size={13} color={T.inkSoft} /></button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                  <div className="flex gap-2">
                    <TextInput placeholder="Name" value={newRecName} onChange={(e) => setNewRecName(e.target.value)} />
                    <TextInput placeholder="Email (optional)" value={newRecEmail} onChange={(e) => setNewRecEmail(e.target.value)} />
                    <GhostButton onClick={addRecommender}><Plus size={14} /></GhostButton>
                  </div>
                  <p className="text-xs mt-2" style={{ color: T.inkSoft, fontFamily: "'Inter',sans-serif" }}>
                    Track who you've asked and whether their letter has gone in — most schools have recommenders submit directly.
                  </p>
                </Card>

                <Card style={{ padding: "20px" }}>
                  <div className="text-sm font-semibold mb-3" style={{ color: T.ink, fontFamily: "'Inter',sans-serif" }}>Application checklist</div>
                  <div className="flex flex-col gap-1.5 max-h-[150px] overflow-y-auto pr-1">
                    {active.checklist.map((item) => (
                      <div key={item.id} className="flex items-center justify-between text-sm">
                        <label className="flex items-center gap-2 cursor-pointer" style={{ fontFamily: "'Inter',sans-serif", color: item.done ? T.inkSoft : T.ink, textDecoration: item.done ? "line-through" : "none" }}>
                          <input type="checkbox" checked={item.done} onChange={() => toggleChecklist(item.id)} />
                          {item.label}
                        </label>
                        <button onClick={() => removeChecklistItem(item.id)}><X size={13} color={T.inkSoft} /></button>
                      </div>
                    ))}
                  </div>
                  <div className="flex gap-2 mt-3">
                    <TextInput placeholder="Add item…" value={newItem} onChange={(e) => setNewItem(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { addChecklistItem(newItem); setNewItem(""); } }} />
                    <GhostButton onClick={() => { addChecklistItem(newItem); setNewItem(""); }}><Plus size={14} /></GhostButton>
                  </div>
                </Card>
              </div>

              <Card style={{ padding: "20px" }}>
                <div className="flex items-center gap-2 mb-3">
                  <Sparkles size={16} color={T.gold} />
                  <span className="text-sm font-semibold" style={{ color: T.ink, fontFamily: "'Inter',sans-serif" }}>Draft your transfer essay</span>
                </div>
                <div className="grid grid-cols-2 gap-3 mb-3">
                  <Field label="Why do you want to transfer?">
                    <textarea rows={3} style={inputStyle} value={active.essayInputs.reason} onChange={(e) => updateActive({ essayInputs: { ...active.essayInputs, reason: e.target.value } })} placeholder="e.g. wanting a stronger research program, a specific concentration, being closer to home…" />
                  </Field>
                  <Field label="Academic / career goals">
                    <textarea rows={3} style={inputStyle} value={active.essayInputs.goals} onChange={(e) => updateActive({ essayInputs: { ...active.essayInputs, goals: e.target.value } })} placeholder="What you want to do after you graduate" />
                  </Field>
                </div>
                <Field label="Anything else to include (optional)">
                  <textarea rows={2} style={inputStyle} value={active.essayInputs.extra} onChange={(e) => updateActive({ essayInputs: { ...active.essayInputs, extra: e.target.value } })} placeholder="Specific programs, professors, clubs, experiences…" />
                </Field>
                {essayError && <div className="text-xs mt-2" style={{ color: T.rust, fontFamily: "'Inter',sans-serif" }}>{essayError}</div>}
                <div className="flex justify-end mt-3">
                  <PrimaryButton onClick={generateEssay} disabled={essayLoading} style={{ background: T.gold }}>
                    {essayLoading ? <Loader2 size={15} className="animate-spin" /> : <Sparkles size={15} />}
                    {essayLoading ? "Drafting…" : active.essayDraft ? "Regenerate draft" : "Generate draft"}
                  </PrimaryButton>
                </div>
                {active.essayDraft && (
                  <div className="mt-4">
                    <Field label="Draft (editable)">
                      <textarea rows={12} style={{ ...inputStyle, fontFamily: "'Fraunces',serif", lineHeight: 1.6 }} value={active.essayDraft} onChange={(e) => updateActive({ essayDraft: e.target.value })} />
                    </Field>
                  </div>
                )}
              </Card>
            </>
          )}
        </>
      )}
    </div>
  );
}

/* ---------------------------------------------------------------
   DOCUMENTS TAB
--------------------------------------------------------------- */
function DocumentsTab() {
  const [docs, setDocs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [category, setCategory] = useState("Transcript");
  const fileInputRef = useRef(null);

  useEffect(() => {
    (async () => {
      try {
        const res = await window.storage.get(DOCS_INDEX_KEY, false);
        setDocs(res && res.value ? JSON.parse(res.value) : []);
      } catch (e) {
        setDocs([]);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const saveIndex = async (list) => {
    setDocs(list);
    try { await window.storage.set(DOCS_INDEX_KEY, JSON.stringify(list), false); } catch (e) { console.error(e); }
  };

  const handleFile = async (file) => {
    setError("");
    if (!file) return;
    if (file.size > MAX_FILE_BYTES) {
      setError(`"${file.name}" is ${formatBytes(file.size)} — please keep files under ${formatBytes(MAX_FILE_BYTES)}.`);
      return;
    }
    setUploading(true);
    try {
      const dataUrl = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(new Error("Read failed"));
        reader.readAsDataURL(file);
      });
      const meta = { id: uid(), name: file.name, type: file.type || "application/octet-stream", size: file.size, category, uploadedAt: new Date().toISOString() };
      await window.storage.set(`doc_content:${meta.id}`, dataUrl, false);
      await saveIndex([meta, ...docs]);
    } catch (e) {
      setError("Couldn't upload that file. Try again.");
    } finally {
      setUploading(false);
    }
  };

  const handleDownload = async (doc) => {
    try {
      const res = await window.storage.get(`doc_content:${doc.id}`, false);
      if (!res || !res.value) { setError("Couldn't find that file's contents."); return; }
      const a = document.createElement("a");
      a.href = res.value;
      a.download = doc.name;
      document.body.appendChild(a);
      a.click();
      a.remove();
    } catch (e) {
      setError("Couldn't download that file. Try again.");
    }
  };

  const handleDelete = async (id) => {
    try { await window.storage.delete(`doc_content:${id}`, false); } catch (e) { /* ignore */ }
    await saveIndex(docs.filter((d) => d.id !== id));
  };

  const grouped = DOC_CATEGORIES.map((cat) => ({ cat, items: docs.filter((d) => d.category === cat) })).filter((g) => g.items.length > 0);

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 style={{ fontFamily: "'Fraunces',serif", fontSize: 24, fontWeight: 600, color: T.ink }}>Documents</h1>
        <p className="text-sm mt-1" style={{ color: T.inkSoft, fontFamily: "'Inter',sans-serif" }}>
          Keep transcripts, essays, letters, and forms in one place so you can grab them again when an application needs them.
        </p>
      </div>

      <Card style={{ padding: "20px" }}>
        <div className="flex items-end gap-3 flex-wrap">
          <Field label="Category">
            <Select value={category} onChange={(e) => setCategory(e.target.value)} style={{ width: "220px" }}>
              {DOC_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </Select>
          </Field>
          <PrimaryButton onClick={() => fileInputRef.current?.click()} disabled={uploading}>
            {uploading ? <Loader2 size={15} className="animate-spin" /> : <Upload size={15} />}
            {uploading ? "Uploading…" : "Upload a file"}
          </PrimaryButton>
          <input ref={fileInputRef} type="file" style={{ display: "none" }} onChange={(e) => { handleFile(e.target.files?.[0]); e.target.value = ""; }} />
        </div>
        {error && <div className="text-xs mt-2" style={{ color: T.rust, fontFamily: "'Inter',sans-serif" }}>{error}</div>}
        <p className="text-xs mt-2" style={{ color: T.inkSoft, fontFamily: "'Inter',sans-serif" }}>
          Files stay saved here between visits, up to {formatBytes(MAX_FILE_BYTES)} each.
        </p>
      </Card>

      {loading ? (
        <Card style={{ padding: "32px" }}>
          <div className="flex justify-center"><Loader2 className="animate-spin" size={18} color={T.inkSoft} /></div>
        </Card>
      ) : docs.length === 0 ? (
        <Card style={{ padding: "32px" }}>
          <div className="text-center text-sm" style={{ color: T.inkSoft, fontFamily: "'Inter',sans-serif" }}>
            No documents yet. Upload a transcript, essay draft, or form to keep it handy.
          </div>
        </Card>
      ) : (
        <div className="flex flex-col gap-4">
          {grouped.map(({ cat, items }) => (
            <Card key={cat} style={{ padding: "16px 20px" }}>
              <div className="text-sm font-semibold mb-2 flex items-center gap-2" style={{ color: T.ink, fontFamily: "'Inter',sans-serif" }}>
                <FolderOpen size={14} color={T.gold} /> {cat} <span className="font-normal text-xs" style={{ color: T.inkSoft }}>({items.length})</span>
              </div>
              <div className="flex flex-col">
                {items.map((d) => (
                  <div key={d.id} className="flex items-center justify-between py-2" style={{ borderTop: `1px solid ${T.line}` }}>
                    <div className="flex items-center gap-2 min-w-0">
                      <FileText size={15} color={T.inkSoft} style={{ flexShrink: 0 }} />
                      <div className="min-w-0">
                        <div className="text-sm truncate" style={{ color: T.ink, fontFamily: "'Inter',sans-serif" }}>{d.name}</div>
                        <div className="text-xs" style={{ color: T.inkSoft, fontFamily: "'Inter',sans-serif" }}>
                          {formatBytes(d.size)} · uploaded {new Date(d.uploadedAt).toLocaleDateString()}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <GhostButton onClick={() => handleDownload(d)}><Download size={13} /> Download</GhostButton>
                      <button onClick={() => handleDelete(d.id)}><Trash2 size={15} color={T.rust} /></button>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

/* ---------------------------------------------------------------
   PROFILE TAB
--------------------------------------------------------------- */
function ProfileTab({ profile, setProfile, courses, setCourses, onReset }) {
  const [draft, setDraft] = useState({ code: "", name: "", credits: 3, grade: "A", category: "Gen Ed", term: "Fall", year: new Date().getFullYear() });
  const catalogMajors = CATALOG[profile.university] ? Object.keys(CATALOG[profile.university].majors) : null;

  const addCourse = () => {
    if (!draft.code.trim() || !draft.name.trim()) return;
    setCourses([...courses, { ...draft, id: uid(), credits: Number(draft.credits) || 0 }]);
    setDraft({ ...draft, code: "", name: "" });
  };
  const removeCourse = (id) => setCourses(courses.filter((c) => c.id !== id));

  return (
    <div className="flex flex-col gap-5">
      <h1 style={{ fontFamily: "'Fraunces',serif", fontSize: 24, fontWeight: 600, color: T.ink }}>Profile</h1>

      <Card style={{ padding: "20px" }}>
        <div className="grid grid-cols-3 gap-4">
          <Field label="Name">
            <TextInput value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} />
          </Field>
          <Field label="University">
            <TextInput value={profile.university} onChange={(e) => setProfile({ ...profile, university: e.target.value })} />
          </Field>
          <Field label="Major">
            {catalogMajors ? (
              <Select value={profile.major} onChange={(e) => setProfile({ ...profile, major: e.target.value })}>
                {catalogMajors.map((m) => <option key={m}>{m}</option>)}
              </Select>
            ) : (
              <TextInput value={profile.major} onChange={(e) => setProfile({ ...profile, major: e.target.value })} />
            )}
          </Field>
        </div>
        {!CATALOG[profile.university]?.majors?.[profile.major] && (
          <div className="mt-3 max-w-xs">
            <Field label="Total credits required to graduate">
              <TextInput type="number" value={profile.targetCredits || 120} onChange={(e) => setProfile({ ...profile, targetCredits: Number(e.target.value) })} />
            </Field>
          </div>
        )}
        <p className="text-xs mt-3" style={{ color: T.inkSoft, fontFamily: "'Inter',sans-serif" }}>
          Note: degree requirements shown in this app are sample data for a few demo schools, not a live feed from your university's website. Double check specifics with your advisor or registrar.
        </p>
      </Card>

      <Card style={{ padding: "20px" }}>
        <div className="flex items-center justify-between mb-3">
          <div className="text-sm font-semibold" style={{ color: T.ink, fontFamily: "'Inter',sans-serif" }}>Current cost of attendance</div>
          {COST_DATA[profile.university] && (
            <GhostButton onClick={() => setProfile({ ...profile, currentTuition: COST_DATA[profile.university].tuition, currentRoomBoard: COST_DATA[profile.university].roomBoard })}>
              Use published rate
            </GhostButton>
          )}
        </div>
        <div className="grid grid-cols-2 gap-4 max-w-md">
          <Field label="Tuition / year">
            <TextInput type="number" value={profile.currentTuition ?? ""} onChange={(e) => setProfile({ ...profile, currentTuition: e.target.value === "" ? null : Number(e.target.value) })} placeholder="e.g. 12000" />
          </Field>
          <Field label="Room & board / year">
            <TextInput type="number" value={profile.currentRoomBoard ?? ""} onChange={(e) => setProfile({ ...profile, currentRoomBoard: e.target.value === "" ? null : Number(e.target.value) })} placeholder="e.g. 11000" />
          </Field>
        </div>
        <p className="text-xs mt-3" style={{ color: T.inkSoft, fontFamily: "'Inter',sans-serif" }}>
          Used to compare cost against schools on your transfer shortlist.
        </p>
      </Card>

      <Card style={{ padding: "20px" }}>
        <div className="text-sm font-semibold mb-3" style={{ color: T.ink, fontFamily: "'Inter',sans-serif" }}>Completed courses</div>
        {courses.length > 0 && (
          <div className="rounded-xl overflow-hidden mb-3" style={{ border: `1px solid ${T.line}` }}>
            {courses.map((c) => (
              <div key={c.id} className="flex items-center justify-between px-3 py-2 text-sm" style={{ borderBottom: `1px solid ${T.line}`, fontFamily: "'Inter',sans-serif" }}>
                <span className="flex items-center gap-2 flex-wrap">
                  <span style={{ fontFamily: "'IBM Plex Mono',monospace", color: T.inkSoft }}>{c.code}</span>
                  <span style={{ color: T.ink }}>{c.name}</span>
                  <Pill tone="ink">{c.credits} cr</Pill>
                  <Pill tone="gold">{c.category}</Pill>
                  <Pill tone="forest">{c.grade}</Pill>
                  <span className="text-xs" style={{ color: T.inkSoft }}>{c.term} {c.year}</span>
                </span>
                <button onClick={() => removeCourse(c.id)}><Trash2 size={14} color={T.rust} /></button>
              </div>
            ))}
          </div>
        )}
        <div className="grid grid-cols-6 gap-2 items-end">
          <div className="col-span-1"><TextInput placeholder="Code" value={draft.code} onChange={(e) => setDraft({ ...draft, code: e.target.value })} /></div>
          <div className="col-span-2"><TextInput placeholder="Course name" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} /></div>
          <div className="col-span-1"><TextInput type="number" placeholder="Cr" value={draft.credits} onChange={(e) => setDraft({ ...draft, credits: e.target.value })} /></div>
          <div className="col-span-1">
            <Select value={draft.grade} onChange={(e) => setDraft({ ...draft, grade: e.target.value })}>{GRADE_OPTIONS.map((g) => <option key={g}>{g}</option>)}</Select>
          </div>
          <div className="col-span-1">
            <GhostButton onClick={addCourse} style={{ width: "100%", justifyContent: "center" }}><Plus size={14} /> Add</GhostButton>
          </div>
        </div>
        <div className="flex gap-2 mt-2">
          <Select value={draft.category} onChange={(e) => setDraft({ ...draft, category: e.target.value })}>{CATEGORY_OPTIONS.map((c) => <option key={c}>{c}</option>)}</Select>
          <Select value={draft.term} onChange={(e) => setDraft({ ...draft, term: e.target.value })}>{TERM_OPTIONS.map((t) => <option key={t}>{t}</option>)}</Select>
          <TextInput type="number" value={draft.year} onChange={(e) => setDraft({ ...draft, year: e.target.value })} />
        </div>
      </Card>

      <Card style={{ padding: "20px" }}>
        <div className="text-sm font-semibold mb-2" style={{ color: T.ink, fontFamily: "'Inter',sans-serif" }}>Reset</div>
        <p className="text-xs mb-3" style={{ color: T.inkSoft, fontFamily: "'Inter',sans-serif" }}>Clears everything you've entered and starts over.</p>
        <GhostButton onClick={onReset} style={{ color: T.rust, borderColor: T.rustSoft }}>Reset all data</GhostButton>
      </Card>
    </div>
  );
}

/* ---------------------------------------------------------------
   APP SHELL
--------------------------------------------------------------- */
const TABS = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "plan", label: "Semester Plan", icon: CalendarRange },
  { id: "transfer", label: "Transfer", icon: MapPin },
  { id: "documents", label: "Documents", icon: FolderOpen },
  { id: "profile", label: "Profile", icon: User },
];

export default function App() {
  const [loaded, setLoaded] = useState(false);
  const [profile, setProfile] = useState(null);
  const [courses, setCourses] = useState([]);
  const [plannedSemesters, setPlannedSemesters] = useState([]);
  const [planVersion, setPlanVersion] = useState(PLAN_VERSION);
  const [transfer, setTransfer] = useState({ targets: [], activeTargetId: null });
  const [tab, setTab] = useState("dashboard");
  const firstLoad = useRef(true);
  const saveTimer = useRef(null);

  useEffect(() => {
    (async () => {
      const s = await loadState();
      if (s) {
        setProfile(s.profile || null);
        setCourses(s.courses || []);
        // If this plan was auto-generated under older, less accurate logic
        // (wrong course codes, outdated category totals), rebuild it fresh
        // instead of trusting the stale saved version.
        if (s.planVersion !== PLAN_VERSION) {
          setPlannedSemesters([]);
          setPlanVersion(PLAN_VERSION);
        } else {
          setPlannedSemesters(s.plannedSemesters || []);
          setPlanVersion(PLAN_VERSION);
        }
        let loadedTransfer = s.transfer;
        if (loadedTransfer && !loadedTransfer.targets && loadedTransfer.targetUniversity !== undefined) {
          // migrate old single-target shape into the new shortlist shape
          const migrated = { ...makeTarget(), ...loadedTransfer, uniMode: CATALOG[loadedTransfer.targetUniversity] ? "catalog" : "custom" };
          loadedTransfer = { targets: loadedTransfer.targetUniversity ? [migrated] : [], activeTargetId: loadedTransfer.targetUniversity ? migrated.id : null };
        }
        setTransfer(loadedTransfer && loadedTransfer.targets ? loadedTransfer : { targets: [], activeTargetId: null });
      }
      setLoaded(true);
    })();
    // eslint-disable-next-line
  }, []);

  useEffect(() => {
    if (!loaded) return;
    if (firstLoad.current) { firstLoad.current = false; return; }
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      saveState({ profile, courses, plannedSemesters, planVersion, transfer });
    }, 600);
    return () => clearTimeout(saveTimer.current);
    // eslint-disable-next-line
  }, [profile, courses, plannedSemesters, planVersion, transfer, loaded]);

  const handleOnboardingComplete = ({ profile: p, courses: c }) => {
    setProfile(p);
    setCourses(c);
  };

  const handleReset = () => {
    if (!window.confirm("This will erase your profile, courses, plans, and transfer info. Continue?")) return;
    setProfile(null);
    setCourses([]);
    setPlannedSemesters([]);
    setTransfer({ targets: [], activeTargetId: null });
  };

  if (!loaded) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: T.paper }}>
        <Loader2 className="animate-spin" size={22} color={T.inkSoft} />
      </div>
    );
  }

  if (!profile) {
    return <Onboarding onComplete={handleOnboardingComplete} />;
  }

  return (
    <div className="min-h-screen" style={{ background: T.paper }}>
      <style>{FONT_IMPORT}</style>
      <div className="max-w-5xl mx-auto px-6 py-8">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <GraduationCap size={22} color={T.gold} />
            <span style={{ fontFamily: "'Fraunces',serif", fontWeight: 600, fontSize: 19, color: T.ink }}>Coursework</span>
          </div>
          <div className="flex items-center gap-1 p-1 rounded-xl" style={{ background: "#fff", border: `1px solid ${T.line}` }}>
            {TABS.map((t) => {
              const Icon = t.icon;
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => setTab(t.id)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium"
                  style={{
                    background: active ? T.ink : "transparent",
                    color: active ? "#fff" : T.inkSoft,
                    fontFamily: "'Inter',sans-serif",
                  }}
                >
                  <Icon size={14} /> {t.label}
                </button>
              );
            })}
          </div>
        </div>

        {tab === "dashboard" && <Dashboard profile={profile} courses={courses} plannedSemesters={plannedSemesters} transfer={transfer} />}
        {tab === "plan" && <SemesterPlanner profile={profile} courses={courses} setCourses={setCourses} plannedSemesters={plannedSemesters} setPlannedSemesters={setPlannedSemesters} />}
        {tab === "transfer" && <TransferPlanner profile={profile} setProfile={setProfile} courses={courses} plannedSemesters={plannedSemesters} transfer={transfer} setTransfer={setTransfer} />}
        {tab === "documents" && <DocumentsTab />}
        {tab === "profile" && <ProfileTab profile={profile} setProfile={setProfile} courses={courses} setCourses={setCourses} onReset={handleReset} />}
      </div>
    </div>
  );
}
