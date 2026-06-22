import { Droplets } from "lucide-react";

export function Logo() {
  return (
    <a href="#top" className="logo" aria-label="MoneyLeak — главная">
      <span className="logo-mark"><Droplets size={19} strokeWidth={2.5} /></span>
      <span>Money<span>Leak</span></span>
    </a>
  );
}
