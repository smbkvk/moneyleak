import { AppShell } from "../../components/app/app-shell";
import "./app.css";

export default function ApplicationLayout({ children }: { children: React.ReactNode }) {
  return <AppShell>{children}</AppShell>;
}
