import { ArrowRight, Check, CircleArrowDown, ScanSearch } from "lucide-react";
import { DashboardPreview } from "../components/dashboard-preview";
import { FeatureCard } from "../components/feature-card";
import { Header } from "../components/header";
import { Logo } from "../components/logo";
import { features, navigation } from "../data/site";

const steps = [
  ["01", "Добавляйте расходы", "Записывайте покупки по одной или загружайте сразу несколько."],
  ["02", "Замечайте паттерны", "Наблюдайте, как из ежедневных трат складывается ясная картина."],
  ["03", "Устраняйте утечки", "Сокращайте лишнее, не отказываясь от всего, что приносит радость."],
  ["04", "Копите больше", "Направляйте свободные деньги на цели, которые важны именно вам."],
];

export default function Home() {
  return (
    <main id="top">
      <Header />

      <section className="hero shell">
        <div className="hero-copy">
          <div className="status-pill"><span /> Ваши деньги — без загадок</div>
          <h1>Узнайте, куда <em>исчезают деньги</em></h1>
          <p>Контролируйте расходы, находите денежные утечки, формируйте полезные привычки и быстрее достигайте финансовых целей.</p>
          <div className="hero-actions">
            <a className="button button-primary" href="/dashboard">Начать учёт <ArrowRight /></a>
            <a className="button button-secondary" href="#dashboard"><CircleArrowDown /> Посмотреть демо</a>
          </div>
          <div className="trust-row">
            <span><Check /> Без подключения банка</span>
            <span><Check /> Можно попробовать бесплатно</span>
          </div>
        </div>
        <DashboardPreview />
      </section>

      <section className="ticker" aria-label="Преимущества MoneyLeak">
        <div>НАХОДИТЕ УТЕЧКИ <i /> ТРАТЬТЕ ОСОЗНАННО <i /> ДОСТИГАЙТЕ ЦЕЛЕЙ <i /> СОХРАНЯЙТЕ БОЛЬШЕ <i /> НАХОДИТЕ УТЕЧКИ <i /> ТРАТЬТЕ ОСОЗНАННО</div>
      </section>

      <section className="problem-section shell">
        <div className="section-kicker"><span>01</span> В ЧЁМ ПРОБЛЕМА</div>
        <div className="problem-grid">
          <h2>Дело редко в одной большой трате.<br /><em>Чаще — в сотне мелких.</em></h2>
          <div className="problem-copy">
            <p>Кофе по дороге. Забытая подписка. Ночной заказ еды, о котором вы почти не помните. Мелкие ежедневные расходы сливаются с фоном — пока баланс внезапно не становится заметно меньше.</p>
            <p>MoneyLeak делает невидимые привычки заметными, чтобы вы могли изменить важное и продолжать тратить на то, что действительно любите.</p>
          </div>
        </div>
        <div className="problem-stats">
          <div><strong>350 ₽</strong><span>средняя «мелкая» трата в день</span></div>
          <div><strong>10 500 ₽</strong><span>незаметно исчезают каждый месяц</span></div>
          <div><strong>126 000 ₽</strong><span>можно сохранить за год</span></div>
        </div>
      </section>

      <section className="features-section" id="features">
        <div className="shell">
          <div className="section-heading">
            <div><div className="section-kicker"><span>02</span> ВСЁ, ЧТО НУЖНО</div><h2>Меньше догадок.<br /><em>Больше ясности.</em></h2></div>
            <p>Спокойный и понятный взгляд на ваши деньги — чтобы замечать больше, а переживать меньше.</p>
          </div>
          <div className="features-grid">
            {features.map((feature, index) => <FeatureCard key={feature.title} feature={feature} index={index} />)}
          </div>
        </div>
      </section>

      <section className="how-section shell">
        <div className="section-kicker"><span>03</span> КАК ЭТО РАБОТАЕТ</div>
        <div className="how-heading"><h2>Четыре шага. <em>Больше денег.</em></h2><p>Финансовое образование не понадобится. Начните с малого — и картина станет яснее.</p></div>
        <div className="steps">
          {steps.map(([number, title, description], index) => (
            <article className="step" key={number}>
              <div className="step-line"><span>{number}</span>{index < steps.length - 1 && <i />}</div>
              <h3>{title}</h3><p>{description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="goal-section shell" id="goals">
        <div className="goal-card">
          <div className="goal-copy"><span className="goal-label">ЦЕЛЬ УЖЕ БЛИЖЕ</span><h2>Ваши утечки могут оплатить <em>что-то важное.</em></h2><p>Забытая подписка может превратиться в билет на самолёт, финансовую подушку или ещё один шаг к свободе.</p></div>
          <div className="goal-widget">
            <div className="goal-top"><span>Летнее путешествие</span><strong>68%</strong></div>
            <div className="progress"><span /></div>
            <div className="goal-bottom"><span>81 600 ₽ накоплено</span><span>Цель: 120 000 ₽</span></div>
          </div>
        </div>
      </section>

      <section className="challenge-section shell" id="challenges">
        <div className="challenge-icon"><ScanSearch /></div>
        <div><span className="section-kicker">ЧЕЛЛЕНДЖ НЕДЕЛИ</span><h2>Найдите одну утечку на 1 000 ₽.</h2><p>Одна маленькая победа на этой неделе. Полезная привычка уже в следующем месяце.</p></div>
        <a href="/challenges" className="button button-secondary">Принять вызов <ArrowRight /></a>
      </section>

      <section className="final-cta shell" id="cta">
        <div className="cta-glow" />
        <span className="status-pill"><span /> Начните, когда будете готовы</span>
        <h2>Сохраняйте больше<br />из того, что <em>заработали.</em></h2>
        <p>Начните видеть свои расходы ясно уже сегодня. Будущий вы точно скажет спасибо.</p>
        <a className="button button-primary" href="/dashboard">Начать бесплатно <ArrowRight /></a>
      </section>

      <footer className="shell">
        <div className="footer-top"><Logo /><nav>{navigation.map((item) => <a href={item.href} key={item.label}>{item.label}</a>)}</nav></div>
        <div className="footer-bottom"><span>© 2026 MoneyLeak. Для разумного отношения к деньгам.</span><span>Демо · Без реальных финансовых данных</span></div>
      </footer>
    </main>
  );
}
