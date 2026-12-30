import { CSAT_MCQS } from "./csat";
import { ENVIRONMENT_MCQS } from "./subjects/environment";
import { POLITY_MCQS } from "./subjects/polity";
import { ECONOMY_MCQS } from "./subjects/economy";
import { SCIENCE_TECH_MCQS } from "./subjects/scienceTech";
import { IR_MCQS } from "./subjects/internationalRelations";
import { ANCIENT_HISTORY_MCQS } from "./subjects/ancientHistory";
import { MEDIEVAL_HISTORY_MCQS } from "./subjects/medievalHistory";
import { MODERN_HISTORY_MCQS } from "./subjects/modernHistory";
import { ART_CULTURE_MCQS } from "./subjects/artCulture";
import { GEOGRAPHY_MCQS } from "./subjects/geography";
import { CA_2026_2027_MCQS } from "./ca_2026_2027";

export const ALL_LOCAL_MCQS = [
  ...CSAT_MCQS,
  ...ENVIRONMENT_MCQS,
  ...POLITY_MCQS,
  ...ECONOMY_MCQS,
  ...SCIENCE_TECH_MCQS,
  ...IR_MCQS,
  ...ANCIENT_HISTORY_MCQS,
  ...MEDIEVAL_HISTORY_MCQS,
  ...MODERN_HISTORY_MCQS,
  ...ART_CULTURE_MCQS,
  ...GEOGRAPHY_MCQS,
  ...CA_2026_2027_MCQS,
];

export const SUBJECTS = [
  { name: "Environment & Ecology", color: "#16a34a" },
  { name: "Polity & Governance", color: "#2563eb" },
  { name: "Economy", color: "#059669" },
  { name: "Science & Technology", color: "#4f46e5" },
  { name: "International Relations", color: "#e11d48" },
  { name: "Ancient History", color: "#d97706" },
  { name: "Medieval History", color: "#b45309" },
  { name: "Modern History", color: "#dc2626" },
  { name: "Art & Culture", color: "#9333ea" },
  { name: "Geography", color: "#0284c7" },
];

export const YEARS = [
  "All", 2026, 2025, 2024, 2023, 2022, 2021, 2020, 2019, 2018, 2017, 2016, 2015, 2014, 2013,
];