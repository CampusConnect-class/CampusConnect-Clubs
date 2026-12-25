import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { vi, type Mock } from "vitest";
import { CreateClubForm } from "./CreateClubForm";

const originalFetch = globalThis.fetch;

function renderForm() {
  return render(
    <MemoryRouter>
      <CreateClubForm />
    </MemoryRouter>,
  );
}

describe("CreateClubForm", () => {
  beforeEach(() => {
    globalThis.fetch = vi.fn();
  });

  afterAll(() => {
    globalThis.fetch = originalFetch;
  });

  it("shows validation errors when required fields are empty", async () => {
    renderForm();

    fireEvent.click(screen.getByRole("button", { name: "Create Draft Club" }));

    expect(await screen.findByText("Club name is required.")).toBeInTheDocument();
    expect(screen.getByText("Description is required.")).toBeInTheDocument();
    expect(screen.getByText("Category is required.")).toBeInTheDocument();
    expect(globalThis.fetch).not.toHaveBeenCalled();
  });

  it("submits valid club data and renders the draft success state", async () => {
    (globalThis.fetch as Mock).mockResolvedValue({
      ok: true,
      json: async () => ({
        club: {
          id: "club-1",
          name: "Robotics Club",
          description: "Build autonomous robots.",
          category: "Technology",
          department: "Engineering",
          campus: "Main",
          status: "draft",
          createdAt: "2026-01-01T10:00:00.000Z",
          updatedAt: "2026-01-01T10:00:00.000Z",
        },
      }),
    });

    renderForm();

    fireEvent.change(screen.getByLabelText(/Club name/i), {
      target: { value: "Robotics Club" },
    });
    fireEvent.change(screen.getByLabelText(/Description/i), {
      target: { value: "Build autonomous robots." },
    });
    fireEvent.change(screen.getByLabelText(/Category/i), {
      target: { value: "Technology" },
    });
    fireEvent.change(screen.getByLabelText(/Department/i), {
      target: { value: "Engineering" },
    });
    fireEvent.change(screen.getByLabelText(/Campus/i), {
      target: { value: "Main" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Create Draft Club" }));

    await waitFor(() => {
      expect(globalThis.fetch).toHaveBeenCalledWith(
        "/api/clubs",
        expect.objectContaining({
          method: "POST",
          headers: { "Content-Type": "application/json" },
        }),
      );
    });

    expect(await screen.findByText("Draft Created")).toBeInTheDocument();
    expect(screen.getByText("Robotics Club")).toBeInTheDocument();
    expect(screen.getByText("draft")).toBeInTheDocument();
  });

  it("shows API error feedback when submission fails", async () => {
    (globalThis.fetch as Mock).mockResolvedValue({
      ok: false,
      json: async () => ({
        error: {
          code: "FORBIDDEN",
          message: "Only club officers can create clubs.",
        },
      }),
    });

    renderForm();

    fireEvent.change(screen.getByLabelText(/Club name/i), {
      target: { value: "Robotics Club" },
    });
    fireEvent.change(screen.getByLabelText(/Description/i), {
      target: { value: "Build autonomous robots." },
    });
    fireEvent.change(screen.getByLabelText(/Category/i), {
      target: { value: "Technology" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Create Draft Club" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Only club officers can create clubs.",
    );
  });
});
