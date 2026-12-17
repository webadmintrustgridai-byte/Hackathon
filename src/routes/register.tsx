import { Navigate, createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/register")({
  component: () => <Navigate to="/login" replace />,
});
