import { AppShell } from "../../components/app/app-shell";
import { ExpensesProvider } from "../../store/expenses-store";
import "./app.css";

export default function ApplicationLayout({ children }: { children: React.ReactNode }) {
  return <ExpensesProvider><AppShell>{children}</AppShell></ExpensesProvider>;
}
