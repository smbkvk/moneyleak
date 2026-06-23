import { AuthProvider } from "../../store/auth-store";
import { ProfileProvider } from "../../store/profile-store";

export default function OnboardingLayout({ children }: { children: React.ReactNode }) {
  return <AuthProvider><ProfileProvider>{children}</ProfileProvider></AuthProvider>;
}
