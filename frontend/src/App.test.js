import { fireEvent, render, screen } from "@testing-library/react";
import App from "./App";
import api from "./api/api";

jest.mock("./api/api", () => ({
  __esModule: true,
  default: {
    get: jest.fn(() => Promise.resolve({ data: [] })),
    post: jest.fn(() => Promise.resolve({ data: {} })),
    put: jest.fn(() => Promise.resolve({ data: {} })),
    delete: jest.fn(() => Promise.resolve({ data: {} })),
  },
}));

beforeEach(() => {
  jest.clearAllMocks();
  localStorage.clear();
});

test("renders brand and sign in form, and toggles to create account", () => {
  render(<App />);
  expect(screen.getByText("JobTracker")).toBeInTheDocument();
  expect(screen.getByRole("heading", { name: /Sign in to your account/i })).toBeInTheDocument();

  fireEvent.click(screen.getByRole("button", { name: /Create Account/i }));
  expect(screen.getByRole("heading", { name: /Get started/i })).toBeInTheDocument();
  expect(screen.getByLabelText(/Full name/i)).toBeInTheDocument();
});

test("renders KPI stats, filters jobs, and opens New Application modal", async () => {
  api.get.mockResolvedValueOnce({
    data: [
      { _id: "1", company: "Stripe", position: "Frontend Engineer", status: "Interview", location: "SF" },
      { _id: "2", company: "Vercel", position: "Full-Stack Dev", status: "Applied", location: "Remote" },
    ],
  });

  localStorage.setItem("token", "test-token");
  localStorage.setItem("user", JSON.stringify({ name: "Alex Rivera", email: "alex@example.com" }));

  render(<App />);
  expect(screen.getByText(/Alex Rivera/i)).toBeInTheDocument();
  expect(await screen.findByText("Stripe")).toBeInTheDocument();
  expect(screen.getByText("Vercel")).toBeInTheDocument();

  fireEvent.change(screen.getByPlaceholderText(/Search company, role, location/i), {
    target: { value: "Stripe" },
  });
  expect(screen.getByText("Stripe")).toBeInTheDocument();
  expect(screen.queryByText("Vercel")).not.toBeInTheDocument();

  fireEvent.click(screen.getByRole("button", { name: /New Application/i }));
  expect(screen.getByRole("dialog")).toBeInTheDocument();
});
