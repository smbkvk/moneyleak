import { ProfileProvider } from "../../store/profile-store";

export default function OnboardingLayout({ children }: { children: React.ReactNode }) {
  return <ProfileProvider>{children}</ProfileProvider>;
}
