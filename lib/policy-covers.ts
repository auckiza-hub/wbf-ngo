export const policyCovers = [
  { title: "Legal Compliance Policy", source: 1 },
  { title: "Ethical Conduct Policy", source: 2 },
  { title: "Financial Transparency Policy", source: 3 },
  { title: "Anti-Corruption Policy", source: 4 },
  { title: "Conflict of Interest Policy", source: 5 },
  { title: "Accountability and Governance Policy", source: 6 },
  { title: "Safeguarding Policy", source: 7 },
  { title: "Data Protection and Privacy Policy", source: 8 },
  { title: "Representative Policy", source: 15 },
  { title: "Volunteer and Staff Conduct Policy", source: 10 },
  { title: "Media Use Policy", source: 13 },
  { title: "Monitoring and Evaluation Policy", source: 12 },
  { title: "Equal Opportunity and Non-Discrimination Policy", source: 9 },
  { title: "Documentation Retention and Destruction Policy", source: 14 },
  { title: "Whistleblower Protection Policy", source: 11 },
  { title: "Policy to Prevent Sexual Harassment at Workplace (POSH) Policy", source: 16 },
].map(({ title, source }, index) => ({
  title,
  number: String(index + 1).padStart(2, "0"),
  image: `/images/policies/policy-${source}.png`,
  pdf: source === 1
    ? "/documents/policies/legal-compliance-policy.pdf"
    : source === 2
      ? "/documents/policies/ethical-conduct-policy.pdf"
      : source === 3
        ? "/documents/policies/financial-transparency-policy.pdf"
        : source === 4
          ? "/documents/policies/anti-corruption-policy.pdf"
          : source === 5
            ? "/documents/policies/conflict-of-interest-policy.pdf"
            : source === 6
              ? "/documents/policies/accountability-and-governance-policy.pdf"
              : source === 7
                ? "/documents/policies/safeguarding-policy.pdf"
                : source === 8
                  ? "/documents/policies/data-protection-and-privacy-policy.pdf"
                  : source === 9
                    ? "/documents/policies/equal-opportunity-and-non-discrimination-policy.pdf"
                    : source === 10
                      ? "/documents/policies/volunteer-and-staff-conduct-policy.pdf"
                      : source === 11
                        ? "/documents/policies/whistleblower-protection-policy.pdf"
                        : source === 12
                          ? "/documents/policies/monitoring-and-evaluation-policy.pdf"
                          : source === 13
                            ? "/documents/policies/media-use-policy.pdf"
                            : source === 14
                              ? "/documents/policies/documentation-retention-and-destruction-policy.pdf"
                              : source === 15
                                ? "/documents/policies/representative-policy.pdf"
                                : source === 16
                                  ? "/documents/policies/posh-policy.pdf"
                                  : null,
}));
