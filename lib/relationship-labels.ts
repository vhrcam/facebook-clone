export const RELATIONSHIPS: [status: string, label: string, joiner: string][] = [
  ["single", "Single", ""],
  ["in_relationship", "In a relationship", "with"],
  ["engaged", "Engaged", "to"],
  ["married", "Married", "to"],
  ["civil_union", "In a civil union", "with"],
  ["domestic_partnership", "In a domestic partnership", "with"],
  ["open_relationship", "In an open relationship", "with"],
  ["complicated", "It's complicated", "with"],
  ["separated", "Separated", ""],
  ["divorced", "Divorced", ""],
  ["widowed", "Widowed", ""],
];

export const relationshipLabel = (status: string) => RELATIONSHIPS.find(([key]) => key === status) ?? [status, status, ""];
