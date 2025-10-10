import type { FileProcessStatus } from "../App";

export const testFileQueue: FileProcessStatus[] = [
  {
    file: {
      name: "Principal-Sample-Life-Insurance-Policy.pdf",
      size: 222772,
      type: "application/pdf",
    } as File,
    status: "done",
    analysis: {
      merged_summary:
        "S655 Principal Life Insurance Company Not found in document Not found in document",
      responses: [
        {
          prompt: "What is the policy number mentioned in this document?",
          title: "Policy Number",
          answer: "S655",
          explanation:
            "The document lists the policy number in multiple places, such as on page 3 under the rider section ('POLICY NO: S655') and on page 5 in the title page ('GROUP POLICY NO. GL S655'). The core policy number is S655.",
          success: true,
          error: null,
        },
        {
          prompt: "Who is the insurance company or insurer for this policy?",
          title: "Insurer Name",
          answer: "Principal Life Insurance Company",
          explanation:
            'The document repeatedly identifies the insurer as "PRINCIPAL LIFE INSURANCE COMPANY" (e.g., on Page 3 and Page 5 it states "PRINCIPAL LIFE INSURANCE COMPANY" and notes that this entity is referred to as "The Principal" throughout the group policy).',
          success: true,
          error: null,
        },
        {
          prompt: "What currency is used in this insurance policy?",
          title: "Currency",
          answer: "Not found in document",
          explanation:
            "The provided excerpts of the insurance policy do not contain any reference to a specific currency (e.g., US dollars). No section mentioning premium amounts or currency symbols was present in the text.",
          success: true,
          error: null,
        },
        {
          prompt: "What is the total premium amount listed?",
          title: "Total Premium",
          answer: "Not found in document",
          explanation:
            "The provided excerpts contain policy numbers, dates, coverage details, and definitions, but they do not include any specific figure for a total premium amount.",
          success: true,
          error: null,
        },
      ],
    },
  },
  {
    file: {
      name: "TestFIle2.pdf",
      size: 222772,
      type: "application/pdf",
    } as File,
    status: "done",
    analysis: {
      merged_summary:
        "S655 Principal Life Insurance Company Not found in document Not found in document",
      responses: [
        {
          prompt: "What is the policy number mentioned in this document?",
          title: "Policy Number 2",
          answer: "S655",
          explanation:
            "The document lists the policy number in multiple places, such as on page 3 under the rider section ('POLICY NO: S655') and on page 5 in the title page ('GROUP POLICY NO. GL S655'). The core policy number is S655.",
          success: true,
          error: null,
        },
        {
          prompt: "Who is the insurance company or insurer for this policy?",
          title: "Insurer Name",
          answer: "Principal Life Insurance Company",
          explanation:
            'The document repeatedly identifies the insurer as "PRINCIPAL LIFE INSURANCE COMPANY" (e.g., on Page 3 and Page 5 it states "PRINCIPAL LIFE INSURANCE COMPANY" and notes that this entity is referred to as "The Principal" throughout the group policy).',
          success: true,
          error: null,
        },
        {
          prompt: "What currency is used in this insurance policy?",
          title: "Currency",
          answer: "S655",
          explanation:
            "The provided excerpts of the insurance policy do not contain any reference to a specific currency (e.g., US dollars). No section mentioning premium amounts or currency symbols was present in the text.",
          success: true,
          error: null,
        },
        {
          prompt: "What is the total premium amount listed?",
          title: "Total Premium",
          answer: "S655",
          explanation:
            "The provided excerpts contain policy numbers, dates, coverage details, and definitions, but they do not include any specific figure for a total premium amount.",
          success: true,
          error: null,
        },
      ],
    },
  },
];
