export const SCIENCE_TECH_MCQS = [
  {
    id: 401,
    paper: "GS",
    exam_tags: "CSE 2023 • CDS 2021",
    year: 2023,
    subject: "Science & Technology",
    chapter: "Biotechnology",
    topic: "CRISPR-Cas9",
    difficulty: "Difficult",
    question:
      "In the CRISPR-Cas9 gene editing system, what is the primary role of the 'guide RNA' (gRNA)?",
    options: {
      A: "To cut both strands of DNA directly",
      B: "To direct the Cas9 enzyme to the specific target DNA sequence",
      C: "To repair the broken DNA strand via ligation",
      D: "To convert RNA back into complementary DNA",
    },
    correct_option: "B",
    explanations: {
      A: "False — Cas9 is the endonuclease enzyme that cuts DNA.",
      B: "True — gRNA matches the target DNA sequence to guide Cas9 accurately.",
      C: "False — Cellular mechanisms (NHEJ/HDR) perform the repair.",
      D: "False — That is reverse transcriptase.",
    },
    overall_explanation:
      "CRISPR-Cas9 pairs Cas9 (molecular scissors) with guide RNA (target locator).",
  },
];