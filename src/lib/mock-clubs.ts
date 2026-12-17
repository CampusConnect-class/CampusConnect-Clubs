import type { Club } from "@/types/club";

/**
 * Typed mock catalog of published clubs matching GET /api/clubs
 * until Member B's clubs endpoints are merged.
 */
export const MOCK_CLUBS: readonly Club[] = [
  {
    id: "club-robotics",
    name: "Robotics Club",
    description:
      "Design autonomous rovers, experiment with embedded systems, and collaborate on interdisciplinary engineering builds.",
    category: "Technology",
    department: "Engineering",
    campus: "Main",
    contactDetails: "robotics@campusconnect.example.edu",
    membershipInfo: "Open to students from all majors; weekly build nights on campus.",
    status: "published",
    createdAt: "2026-12-01T10:00:00.000Z",
    updatedAt: "2026-12-05T14:30:00.000Z",
  },
  {
    id: "club-debate",
    name: "Campus Debate Society",
    description:
      "Practice parliamentary argumentation, public speaking, and policy research in a welcoming peer setting.",
    category: "Academic",
    department: "Humanities",
    campus: "Main",
    contactDetails: "debate@campusconnect.example.edu",
    membershipInfo: "No prior debate experience required.",
    status: "published",
    createdAt: "2026-12-02T09:15:00.000Z",
    updatedAt: "2026-12-06T11:00:00.000Z",
  },
  {
    id: "club-green-action",
    name: "Environmental Action Guild",
    description:
      "Coordinate campus sustainability projects, zero-waste drives, and local conservation partnerships.",
    category: "Community Service",
    department: "Natural Sciences",
    campus: "North",
    contactDetails: "greenaction@campusconnect.example.edu",
    membershipInfo: "Join as an active project contributor or general member.",
    status: "published",
    createdAt: "2026-12-03T12:00:00.000Z",
    updatedAt: "2026-12-07T16:45:00.000Z",
  },
  {
    id: "club-creative-writing",
    name: "Creative Writing Collective",
    description:
      "Share fiction, poetry, and essays through peer workshops and contribute to the semester student anthology.",
    category: "Arts & Culture",
    department: "Humanities",
    campus: "Main",
    membershipInfo: "Submit a short introduction when requesting to join.",
    status: "published",
    createdAt: "2026-12-04T08:30:00.000Z",
    updatedAt: "2026-12-08T13:20:00.000Z",
  },
  {
    id: "club-premed",
    name: "Pre-Med Peer Network",
    description:
      "Connect with upper-year mentors, share study resources, and explore clinical volunteering opportunities.",
    category: "Academic",
    department: "Health Sciences",
    campus: "Health Sciences",
    contactDetails: "premed@campusconnect.example.edu",
    membershipInfo: "Open to pre-health undergraduate students.",
    status: "published",
    createdAt: "2026-12-04T15:00:00.000Z",
    updatedAt: "2026-12-09T10:10:00.000Z",
  },
  {
    id: "club-photo-media",
    name: "Photography & Visual Media",
    description:
      "Explore digital photography, darkroom basics, and visual storytelling across campus life.",
    category: "Arts & Culture",
    department: "Student Life",
    campus: "North",
    contactDetails: "photoclub@campusconnect.example.edu",
    membershipInfo: "Phone cameras and DSLRs equally welcome.",
    status: "published",
    createdAt: "2026-12-05T11:40:00.000Z",
    updatedAt: "2026-12-10T09:05:00.000Z",
  },
];
