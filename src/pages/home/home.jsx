import { Link } from "react-router-dom";
import { FaPython, FaHtml5, FaCss3Alt, FaJsSquare, FaReact, FaNodeJs } from "react-icons/fa";
import { SiSupabase, SiVite, SiMongodb, SiExpress } from "react-icons/si";
import { GrMysql } from "react-icons/gr";
import { BiLogoPostgresql } from "react-icons/bi";
import { FiArrowRight } from "react-icons/fi";
import SEO from "../../components/SEO";
import SpotlightCard from "../../components/SpotlightCard";
import SocialLinks from "../../components/SocialLinks";
import heroImg from "../../assets/assets.png";
import "./home.css";

const SKILLS = [
  { name: "JavaScript", icon: FaJsSquare, color: "#F7DF1E", level: 90, desc: "Dinamik va interaktiv ssenariylar" },
  { name: "React", icon: FaReact, color: "#58c4dc", level: 90, desc: "Single Page Applications (SPA)" },
  { name: "Node.js", icon: FaNodeJs, color: "#5fa04e", level: 80, desc: "Server tomoni va Telegram botlar" },
  { name: "Express", icon: SiExpress, color: "#e5e5e5", level: 80, desc: "REST API va xavfsiz backend" },
  { name: "Python", icon: FaPython, color: "#4b8bbe", level: 80, desc: "Avtomatizatsiya va asinxron botlar" },
  { name: "Vite", icon: SiVite, color: "#8a6dff", level: 80, desc: "Tezkor build va loyiha yig'uvchi" },
  { name: "HTML5", icon: FaHtml5, color: "#f74514", level: 90, desc: "Semantik va toza veb-struktura" },
  { name: "CSS3", icon: FaCss3Alt, color: "#2d8fe0", level: 90, desc: "Zamonaviy va moslashuvchan dizayn" },
];

const DATABASES = [
  { name: "MongoDB", icon: SiMongodb, color: "#00ED64", level: 80, desc: "NoSQL moslashuvchan ma'lumotlar oqimi" },
  { name: "Supabase", icon: SiSupabase, color: "#3ecf8e", level: 80, desc: "Tezkor va real vaqt ma'lumotlar bazasi" },
  { name: "MySQL", icon: GrMysql, color: "#4479a1", level: 60, desc: "Relyatsion tizimlar va tezkor so'rovlar" },
  { name: "PostgreSQL", icon: BiLogoPostgresql, color: "#4f87c0", level: 50, desc: "Murakkab va yuqori yuklamali arxitekturalar" },
];

const PRINCIPLES = [
  {
    id: 1,
    title: "Toza va Strukturaviy Kod",
    description:
      "Kelajakda osongina kengayadigan, tushunarli va Clean Code qoidalariga mos kod yozaman.",
  },
  {
    id: 2,
    title: "Xavfsizlik va Anti-Spam",
    description:
      "Ayniqsa Telegram botlarda tizimni turli xil spam-hujumlardan va crash holatlaridan himoya qila olaman.",
  },
  {
    id: 3,
    title: "UI/UX va Tezkorlik",
    description:
      "Vite va React yordamida mobil qurilmalarda ham, kompyuterda ham soniyalarda ochiladigan interfeyslar quraman.",
  },
];

function SkillCard({ item }) {
  const Icon = item.icon;
  return (
    <div className="skill-card" style={{ "--skill-color": item.color }}>
      <div className="skill-card-header">
        <span className="skill-icon" aria-hidden="true">
          <Icon />
        </span>
        <h4>{item.name}</h4>
        <span className="skill-level">{item.level}%</span>
      </div>
      <p className="skill-desc">{item.desc}</p>
      <div
        className="skill-bar"
        role="progressbar"
        aria-label={`${item.name} tajribasi`}
        aria-valuenow={item.level}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <span style={{ "--level": `${item.level}%` }} />
      </div>
    </div>
  );
}

function Home() {
  return (
    <div className="page-enter">
      <SEO
        title="Asosiy sahifa"
        path="/"
        keywords="Tursunboyev Akbarali, Akbarali, portfolio, dasturchi, fullstack, python, javascript, react, mongodb"
      />

      <section className="hero">
        <div className="hero-text">
          <span className="page-eyebrow">
            <span className="status-dot" aria-hidden="true" />
            Yangi loyihalar uchun ochiqman
          </span>
          <h1 className="hero-title">
            Salom, men <span className="accent">Akbarali</span>
          </h1>
          <p className="hero-desc">
            Full-Stack (Frontend & Backend) dasturchiman. 2 yildan buyon zamonaviy
            veb-saytlar, Telegram botlar va murakkab tizimlarni qurish bilan
            shug'ullanaman.
          </p>

          <div className="hero-actions">
            <Link to="/loyihalar" className="btn btn-primary">
              Loyihalarim <FiArrowRight />
            </Link>
            <Link to="/aloqa" className="btn btn-ghost">
              Bog'lanish
            </Link>
          </div>

          <SocialLinks className="hero-social" />
        </div>

        <div className="hero-img">
          <div className="hero-glow" aria-hidden="true" />
          <img src={heroImg} alt="Akbarali — illyustratsiya" />
        </div>
      </section>

      <section className="skills-section" aria-labelledby="skills-title">
        <header className="page-header">
          <span className="page-eyebrow">Ko'nikmalar</span>
          <h2 id="skills-title" className="page-title">
            Texnologik <span className="accent">Arsenal</span>
          </h2>
          <p className="page-subtitle">
            Zamonaviy Full-Stack muhandis sifatida, har bir loyiha uchun eng
            to'g'ri, tezkor va xavfsiz texnologiyalar kombinatsiyasini tanlayman.
          </p>
        </header>

        <h3 className="sub-section-title">Frontend & Backend</h3>
        <div className="skill-grid">
          {SKILLS.map((skill) => (
            <SkillCard key={skill.name} item={skill} />
          ))}
        </div>

        <h3 className="sub-section-title">Ma'lumotlar bazalari</h3>
        <div className="skill-grid">
          {DATABASES.map((db) => (
            <SkillCard key={db.name} item={db} />
          ))}
        </div>

        <h3 className="sub-section-title">Men qanday kod yozaman?</h3>
        <div className="principles-grid">
          {PRINCIPLES.map((principle) => (
            <SpotlightCard key={principle.id}>
              <div className="principle-item">
                <div className="p-num">0{principle.id}</div>
                <h4>{principle.title}</h4>
                <p>{principle.description}</p>
              </div>
            </SpotlightCard>
          ))}
        </div>
      </section>

      <section className="cta-banner">
        <div>
          <h2>Birgalikda nimadir quramizmi?</h2>
          <p>G'oyangiz bo'lsa — yozing, uni ishlaydigan mahsulotga aylantiraman.</p>
        </div>
        <Link to="/aloqa" className="btn btn-primary">
          Xabar yozish <FiArrowRight />
        </Link>
      </section>
    </div>
  );
}

export default Home;
