/**
 * Deterministic development seed catalog for CampusConnect clubs.
 * Contains no credentials or secrets. Repeat runs upsert by `name`.
 */
export const SEED_CLUBS = [
  {
    name: "Robotics Club",
    description:
      "Design autonomous rovers, experiment with embedded systems, and collaborate on interdisciplinary engineering builds.",
    category: "Technology",
    department: "Engineering",
    campus: "Main",
    contactDetails: "robotics@campusconnect.example.edu",
    membershipInfo:
      "Open to students from all majors; weekly build nights on campus.",
    status: "published",
  },
  {
    name: "Campus Debate Society",
    description:
      "Practice parliamentary argumentation, public speaking, and policy research in a welcoming peer setting.",
    category: "Academic",
    department: "Humanities",
    campus: "Main",
    contactDetails: "debate@campusconnect.example.edu",
    membershipInfo: "No prior debate experience required.",
    status: "published",
  },
  {
    name: "Environmental Action Guild",
    description:
      "Coordinate campus sustainability projects, zero-waste drives, and local conservation partnerships.",
    category: "Community Service",
    department: "Natural Sciences",
    campus: "North",
    contactDetails: "greenaction@campusconnect.example.edu",
    membershipInfo: "Join as an active project contributor or general member.",
    status: "published",
  },
  {
    name: "Creative Writing Collective",
    description:
      "Share fiction, poetry, and essays through peer workshops and contribute to the semester student anthology.",
    category: "Arts & Culture",
    department: "Humanities",
    campus: "Main",
    contactDetails: "writing@campusconnect.example.edu",
    membershipInfo: "Submit a short introduction when requesting to join.",
    status: "published",
  },
  {
    name: "Pre-Med Peer Network",
    description:
      "Connect with upper-year mentors, share study resources, and explore clinical volunteering opportunities.",
    category: "Academic",
    department: "Health Sciences",
    campus: "Health Sciences",
    contactDetails: "premed@campusconnect.example.edu",
    membershipInfo: "Open to pre-health undergraduate students.",
    status: "published",
  },
  {
    name: "Photography & Visual Media",
    description:
      "Explore digital photography, darkroom basics, and visual storytelling across campus life.",
    category: "Arts & Culture",
    department: "Student Life",
    campus: "North",
    contactDetails: "photoclub@campusconnect.example.edu",
    membershipInfo: "Phone cameras and DSLRs equally welcome.",
    status: "published",
  },
  {
    name: "Quantum Computing Study Group",
    description:
      "Draft profile for an upcoming student reading group exploring introductory quantum algorithms.",
    category: "Technology",
    department: "Computer Science",
    campus: "Main",
    contactDetails: "quantum@campusconnect.example.edu",
    membershipInfo: "Launching next term.",
    status: "draft",
  },
  {
    name: "Vintage Film Society",
    description:
      "Archived profile kept to verify public discovery excludes archived clubs.",
    category: "Arts & Culture",
    department: "Humanities",
    campus: "North",
    contactDetails: "vintagefilm@campusconnect.example.edu",
    membershipInfo: "Currently inactive.",
    status: "archived",
  },
];
