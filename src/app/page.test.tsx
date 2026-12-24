
import { render, screen } from "@testing-library/react";
import Home from "./page";

jest.mock("../lib/clubs-adapter", () => ({
  clubsDiscoveryAdapter: {
    listPublishedClubs: jest.fn().mockResolvedValue({
      clubs: [
        {
          id: "robotics-1",
          name: "Robotics Club",
          description: "A club for robotics enthusiasts.",
          category: "Technology",
          department: "Computer Science",
          campus: "Main Campus",
          status: "published",
          createdAt: "2026-01-01T00:00:00.000Z",
          updatedAt: "2026-01-01T00:00:00.000Z",
        },
      ],
      pagination: { page: 1, pageSize: 6, total: 1, totalPages: 1 },
    }),
    getFilterOptions: jest.fn().mockResolvedValue({
      categories: ["Technology"],
      departments: ["Computer Science"],
      campuses: ["Main Campus"],
    }),
  },
}));

describe("CampusConnect home page", () => {
  it("introduces CampusConnect, navigation, and published club discovery", async () => {
    render(<Home />);

    expect(
      screen.getByRole("heading", {
        name: "Find your people. Find your placeeeeee.",
      }),
    ).toBeInTheDocument();

    expect(screen.getByText("CampusConnect")).toBeInTheDocument();

    expect(
      screen.getByText(/discover student clubs/i),
    ).toBeInTheDocument();

    expect(screen.getByRole("link", { name: "Sign In" })).toHaveAttribute(
      "href",
      "/login",
    );

    expect(
      screen.getByRole("heading", { name: "Explore student clubs" }),
    ).toBeInTheDocument();

    expect(
      await screen.findByRole("heading", { name: "Robotics Club" }),
    ).toBeInTheDocument();
  });
});
