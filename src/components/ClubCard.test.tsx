import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { ClubCard } from "./ClubCard";
import type { Club } from "@/types/club";

describe("ClubCard", () => {
  it("renders club discovery fields when supplied", () => {
    const club: Club = {
      id: "club-1",
      name: "Robotics Club",
      description: "Build autonomous systems with fellow students.",
      category: "Technology",
      department: "Engineering",
      campus: "Main",
      contactDetails: "robotics@campus.edu",
      membershipInfo: "Open to all undergraduate students.",
      status: "published",
      createdAt: "2026-12-01T10:00:00.000Z",
      updatedAt: "2026-12-01T10:00:00.000Z",
    };

    render(
      <MemoryRouter>
        <ClubCard club={club} />
      </MemoryRouter>,
    );

    expect(
      screen.getByRole("heading", { name: "Robotics Club" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Technology")).toBeInTheDocument();
    expect(screen.getByText("Main Campus")).toBeInTheDocument();
    expect(screen.getByText("Engineering")).toBeInTheDocument();
    expect(
      screen.getByText("Build autonomous systems with fellow students."),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Open to all undergraduate students."),
    ).toBeInTheDocument();
    expect(screen.getByText("robotics@campus.edu")).toBeInTheDocument();
  });

  it("omits optional metadata blocks cleanly when absent", () => {
    const minimalClub: Club = {
      id: "club-2",
      name: "Minimal Club",
      description: "A concise description.",
      category: "Academic",
      status: "published",
      createdAt: "2026-12-01T10:00:00.000Z",
      updatedAt: "2026-12-01T10:00:00.000Z",
    };

    render(
      <MemoryRouter>
        <ClubCard club={minimalClub} />
      </MemoryRouter>,
    );

    expect(
      screen.getByRole("heading", { name: "Minimal Club" }),
    ).toBeInTheDocument();
    expect(screen.queryByText(/Campus$/)).not.toBeInTheDocument();
    expect(screen.queryByText("Membership")).not.toBeInTheDocument();
    expect(screen.queryByText("Contact")).not.toBeInTheDocument();
});
  it("renders campus independently when provided", () => {
    const club: Club = {
      id: "club-3",
      name: "Science Club",
      description: "Explore science.",
      category: "Academic",
      campus: "North",
      status: "published",
      createdAt: "2026-12-01T10:00:00.000Z",
      updatedAt: "2026-12-01T10:00:00.000Z",
    };

    render(
      <MemoryRouter>
        <ClubCard club={club} />
      </MemoryRouter>,
    );

    expect(screen.getByText("North Campus")).toBeInTheDocument();
  });

  it("renders department independently when provided", () => {
    const club: Club = {
      id: "club-4",
      name: "Coding Club",
      description: "Learn programming.",
      category: "Technology",
      department: "Computer Science",
      status: "published",
      createdAt: "2026-12-01T10:00:00.000Z",
      updatedAt: "2026-12-01T10:00:00.000Z",
    };

    render(
      <MemoryRouter>
        <ClubCard club={club} />
      </MemoryRouter>,
    );

    expect(screen.getByText("Computer Science")).toBeInTheDocument();
  });

  it("renders membership information independently when provided", () => {
    const club: Club = {
      id: "club-5",
      name: "Reading Club",
      description: "Enjoy reading.",
      category: "Academic",
      membershipInfo: "Registration is open.",
      status: "published",
      createdAt: "2026-12-01T10:00:00.000Z",
      updatedAt: "2026-12-01T10:00:00.000Z",
    };

    render(
      <MemoryRouter>
        <ClubCard club={club} />
      </MemoryRouter>,
    );

    expect(screen.getByText("Membership")).toBeInTheDocument();
    expect(screen.getByText("Registration is open.")).toBeInTheDocument();
  });

  it("renders contact details independently when provided", () => {
    const club: Club = {
      id: "club-6",
      name: "Music Club",
      description: "Enjoy music.",
      category: "Arts",
      contactDetails: "music@campus.edu",
      status: "published",
      createdAt: "2026-12-01T10:00:00.000Z",
      updatedAt: "2026-12-01T10:00:00.000Z",
    };

    render(
      <MemoryRouter>
        <ClubCard club={club} />
      </MemoryRouter>,
    );

    expect(screen.getByText("Contact")).toBeInTheDocument();
    expect(screen.getByText("music@campus.edu")).toBeInTheDocument();
  });
});