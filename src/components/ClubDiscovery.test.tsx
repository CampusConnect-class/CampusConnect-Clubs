import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { ClubDiscovery } from "./ClubDiscovery";
import {
  createMockClubsAdapter,
  type ClubsDiscoveryAdapter,
} from "@/lib/clubs-adapter";
import type { Club } from "@/types/club";

const TEST_CLUBS: Club[] = [
  {
    id: "club-robotics",
    name: "Robotics Club",
    description: "Autonomous rovers and embedded builds.",
    category: "Technology",
    department: "Engineering",
    campus: "Main",
    status: "published",
    createdAt: "2026-12-01T10:00:00.000Z",
    updatedAt: "2026-12-01T10:00:00.000Z",
  },
  {
    id: "club-debate",
    name: "Campus Debate Society",
    description: "Public speaking and policy discussions.",
    category: "Academic",
    department: "Humanities",
    campus: "North",
    status: "published",
    createdAt: "2026-12-02T10:00:00.000Z",
    updatedAt: "2026-12-02T10:00:00.000Z",
  },
];

describe("ClubDiscovery", () => {
  it("shows a loading state while fetching published clubs", () => {
    const pendingAdapter: ClubsDiscoveryAdapter = {
      listPublishedClubs: () => new Promise(() => {}),
      getFilterOptions: () => new Promise(() => {}),
    };

    render(<ClubDiscovery adapter={pendingAdapter} />);

    expect(screen.getByRole("status")).toHaveTextContent(
      "Loading published clubs...",
    );
  });

  it("filters by department and combines department with category", async () => {
    const adapter = createMockClubsAdapter(TEST_CLUBS);

    render(<ClubDiscovery adapter={adapter} />);

    // Wait until the clubs are displayed.
    expect(
      await screen.findByRole("heading", { name: "Robotics Club" }),
    ).toBeInTheDocument();

    // Select Engineering department.
    fireEvent.change(screen.getByLabelText("Department"), {
      target: { value: "Engineering" },
    });

    await waitFor(() => {
      expect(
        screen.queryByRole("heading", { name: "Campus Debate Society" }),
      ).not.toBeInTheDocument();
    });

    expect(
      screen.getByRole("heading", { name: "Robotics Club" }),
    ).toBeInTheDocument();

    // Combine Engineering department with Technology category.
    fireEvent.change(screen.getByLabelText("Category"), {
      target: { value: "Technology" },
    });

    expect(
      await screen.findByRole("heading", { name: "Robotics Club" }),
    ).toBeInTheDocument();

    expect(screen.getByText("1 published club")).toBeInTheDocument();

    // Change category to Academic while Engineering remains selected.
    fireEvent.change(screen.getByLabelText("Category"), {
      target: { value: "Academic" },
    });

    expect(
      await screen.findByRole("heading", { name: "No matching clubs found" }),
    ).toBeInTheDocument();
  });
    it("renders an empty state when no published clubs are available", async () => {
    const adapter = createMockClubsAdapter([]);

    render(<ClubDiscovery adapter={adapter} />);

    expect(
      await screen.findByRole("heading", {
        name: "No matching clubs found",
      }),
    ).toBeInTheDocument();

    expect(
      screen.getByText(
        "No published student clubs are available in the directory yet.",
      ),
    ).toBeInTheDocument();
  });

    it("searches clubs and clears filters", async () => {
    const adapter = createMockClubsAdapter(TEST_CLUBS);

    render(<ClubDiscovery adapter={adapter} />);

    expect(
      await screen.findByRole("heading", { name: "Robotics Club" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Campus Debate Society" }),
    ).toBeInTheDocument();
    expect(screen.getByText("2 published clubs")).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Search"), {
      target: { value: "policy" },
    });

    await waitFor(() => {
      expect(
        screen.queryByRole("heading", { name: "Robotics Club" }),
      ).not.toBeInTheDocument();
    });
    expect(
      screen.getByRole("heading", { name: "Campus Debate Society" }),
    ).toBeInTheDocument();
    expect(screen.getByText("1 published club")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Clear filters" }));

    expect(
      await screen.findByRole("heading", { name: "Robotics Club" }),
    ).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Category"), {
      target: { value: "Technology" },
    });

    await waitFor(() => {
      expect(
        screen.queryByRole("heading", { name: "Campus Debate Society" }),
      ).not.toBeInTheDocument();
    });
    expect(
      screen.getByRole("heading", { name: "Robotics Club" }),
    ).toBeInTheDocument();
  });

  it("renders an empty state when filters match nothing and lets users reset", async () => {
    const adapter = createMockClubsAdapter(TEST_CLUBS);

    render(<ClubDiscovery adapter={adapter} />);

    await screen.findByRole("heading", { name: "Robotics Club" });

    fireEvent.change(screen.getByLabelText("Search"), {
      target: { value: "nonexistent-club" },
    });

    expect(
      await screen.findByRole("heading", { name: "No matching clubs found" }),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Reset filters" }));

    expect(
      await screen.findByRole("heading", { name: "Robotics Club" }),
    ).toBeInTheDocument();
  });

  it("renders an error state when loading fails and recovers on retry", async () => {
    const listPublishedClubs = jest
      .fn()
      .mockRejectedValueOnce(new Error("Network error"))
      .mockResolvedValueOnce({
        clubs: TEST_CLUBS,
        pagination: {
          page: 1,
          pageSize: 12,
          total: TEST_CLUBS.length,
          totalPages: 1,
        },
      });

    const adapter: ClubsDiscoveryAdapter = {
      listPublishedClubs,
      getFilterOptions: async () => ({
        categories: ["Academic", "Technology"],
        departments: ["Engineering", "Humanities"],
        campuses: ["Main"],
      }),
    };

    render(<ClubDiscovery adapter={adapter} />);

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Unable to load campus clubs right now. Please try again.",
    );

    fireEvent.click(screen.getByRole("button", { name: "Try again" }));

    expect(
      await screen.findByRole("heading", { name: "Robotics Club" }),
    ).toBeInTheDocument();
    expect(listPublishedClubs).toHaveBeenCalledTimes(2);
  });

  it("paginates through the full directory and resets to page one after filtering", async () => {
    const clubs = Array.from({ length: 13 }, (_, index) => ({
      ...TEST_CLUBS[index % TEST_CLUBS.length],
      id: `club-${index + 1}`,
      name: `Club ${index + 1}`,
    }));
    const adapter = createMockClubsAdapter(clubs);

    render(<ClubDiscovery adapter={adapter} />);

    expect(await screen.findByRole("heading", { name: "Club 1" })).toBeInTheDocument();
    expect(
      screen.getByRole("navigation", { name: "Club pages" }),
    ).toHaveTextContent("Page 1 of 2");
    expect(
      screen.queryByRole("heading", { name: "Club 13" }),
    ).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Next" }));

    expect(
      await screen.findByRole("heading", { name: "Club 13" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("navigation", { name: "Club pages" }),
    ).toHaveTextContent("Page 2 of 2");

    fireEvent.change(screen.getByLabelText("Category"), {
      target: { value: "Academic" },
    });

    expect(
      await screen.findByRole("heading", { name: "Club 2" }),
    ).toBeInTheDocument();
    expect(await screen.findByText("6 published clubs")).toBeInTheDocument();
    expect(
      screen.queryByRole("heading", { name: "Club 13" }),
    ).not.toBeInTheDocument();
  });

  it("shows a homepage preview link without directory filters", async () => {
    render(
      <ClubDiscovery
        adapter={createMockClubsAdapter(TEST_CLUBS)}
        isPreview
        pageSize={1}
      />,
    );

    expect(
      await screen.findByRole("heading", { name: "Robotics Club" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Explore all clubs" }),
    ).toHaveAttribute("href", "/clubs");
    expect(screen.queryByLabelText("Category")).not.toBeInTheDocument();
  });
});
