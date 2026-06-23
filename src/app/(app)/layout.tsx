import { AppShell } from "../../components/app/app-shell";
import { AppProviders } from "../../components/app/app-providers";
import "./app.css";

export default function ApplicationLayout({ children }: { children: React.ReactNode }) {
  return <AppProviders><AppShell>{children}</AppShell></AppProviders>;
}
