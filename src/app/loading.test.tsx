import { render, screen } from "@testing-library/react";
import Loading from "./loading";
import ClubsLoading from "./clubs/loading";
import ClubProfileLoading from "./clubs/[id]/loading";
import DashboardLoading from "./dashboard/loading";
import MyClubsLoading from "./my-clubs/loading";

describe("route loading skeletons", () => {
  it.each([
    ["root", <Loading key="root" />, "Loading page..."],
    ["clubs", <ClubsLoading key="clubs" />, "Loading clubs directory..."],
    ["club profile", <ClubProfileLoading key="profile" />, "Loading club profile..."],
    ["dashboard", <DashboardLoading key="dashboard" />, "Loading club dashboard..."],
    ["my-clubs", <MyClubsLoading key="my-clubs" />, "Loading your clubs..."],
  ])("renders accessible %s loading skeleton", (_label, element, text) => {
    render(element);
    expect(screen.getByRole("status")).toBeInTheDocument();
    expect(screen.getByText(text)).toBeInTheDocument();
  });
});
