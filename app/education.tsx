import {
  Brain,
  Apple,
  Hand,
  Bone,
  Wind,
  Thermometer,
  Flower2,
  Cloud,
  Activity,
  Heart,
  Moon,
  Waves,
  AudioLines,
  HeartPulse,
  Droplet,
  Shield,
  Eye,
  Ear,
  Smile,
  BicepsFlexed,
  ChevronDown,
  ArrowUpRight,
  ArrowUp,
  Plus,
} from "lucide-react";
const topics = [
  [
    "Nervous System Disorders",
    Brain,
    "If you have recurring headaches or tingling, note when each episode starts, how long it lasts and which areas are affected.",
  ],
  [
    "Digestive Disorders",
    Apple,
    "For bloating or abdominal discomfort, record when symptoms occur in relation to meals and any changes in bowel habits.",
  ],
  [
    "Skin Disorders",
    Hand,
    "For a rash or itching, note where it started and any new skin products or medicines. A dated photo can help show changes over time.",
  ],
  [
    "Bone & Joint Disorders",
    Bone,
    "Which movements cause discomfort? Note any swelling, recent injury and how long stiffness lasts after waking.",
  ],
  [
    "Respiratory Disorders",
    Wind,
    "For a recurring cough or wheeze, note whether exercise, sleep or environmental exposures affect your breathing.",
  ],
  [
    "Fever & Infections",
    Thermometer,
    "Record temperature readings, how you measured them and when the fever began. Bring a list of medicines you have taken.",
  ],
  [
    "Allergies",
    Flower2,
    "Note possible exposures and how quickly symptoms appeared. Do not deliberately repeat an exposure to test a reaction.",
  ],
  [
    "Mental Health",
    Cloud,
    "Consider how changes in mood, concentration or anxiety affect sleep, work and relationships. What support would be most useful?",
  ],
  [
    "Glandular & Hormonal Disorders",
    Activity,
    "Bring a timeline of changes in energy, weight or temperature sensitivity, along with any thyroid or other hormone test results.",
  ],
  [
    "Reproductive Health",
    Heart,
    "Note relevant cycle changes, discomfort or fertility concerns. Decide which questions you would like to discuss privately.",
  ],
  [
    "Sleep Disorders",
    Moon,
    "A short sleep diary can help: include bedtime, waking time, interruptions and daytime tiredness.",
  ],
  [
    "Nasal Disorders",
    Waves,
    "Does congestion affect one side or both? Note changes in smell and whether seasons or surroundings make a difference.",
  ],
  [
    "Throat Disorders",
    AudioLines,
    "Describe changes in your voice, swallowing or throat comfort and how long they have lasted.",
  ],
  [
    "Circulatory Disorders",
    HeartPulse,
    "Bring any existing blood pressure readings and a list of medicines. Mention swelling or changes in exercise tolerance.",
  ],
  [
    "Urinary Disorders",
    Droplet,
    "Mention changes in frequency, discomfort or urine appearance, including when you first noticed them.",
  ],
  [
    "Sexual Health",
    Shield,
    "You can request a confidential conversation about symptoms, testing and prevention. Ask which tests may be appropriate and when.",
  ],
  [
    "Eye Disorders",
    Eye,
    "Note whether one or both eyes are affected, any pain and how quickly vision changed. Sudden vision loss requires emergency care.",
  ],
  [
    "Ear Disorders",
    Ear,
    "Describe hearing changes, ringing or dizziness and any recent noise exposure. Seek urgent assessment for sudden hearing loss.",
  ],
  [
    "Oral Health",
    Smile,
    "Tell your dentist about tooth sensitivity, gum bleeding or mouth sores and how long they have been present.",
  ],
  [
    "Muscular Disorders",
    BicepsFlexed,
    "Describe any weakness, cramping or fatigue. Which everyday tasks have become harder, and does rest make a difference?",
  ],
] as const;
function tile([title, Icon, copy]: (typeof topics)[number]) {
  return (
    <details data-topic={title} key={title}>
      <summary>
        <span className="stamp">
          <Icon size={26} strokeWidth={1.6} />
        </span>
        <span>{title}</span>
        <ChevronDown size={18} />
      </summary>
      <p
        id={
          title === "Skin Disorders"
            ? "skin"
            : title === "Muscular Disorders"
              ? "fatigue"
              : title === "Respiratory Disorders"
                ? "lungs"
                : title === "Circulatory Disorders"
                  ? "heart"
                  : title === "Nervous System Disorders"
                    ? "nerves"
                    : undefined
        }
      >
        {copy}
      </p>
    </details>
  );
}
function Mosaic() {
  return (
    <div className="panel mosaic" aria-hidden="true">
      <div className="cell sun" />
      <div className="cell">
        <Plus strokeWidth={1.2} />
      </div>
      <div className="cell type">Aa</div>
      <div className="cell">
        <i className="ring" />
      </div>
      <div className="cell shade" />
      <div className="cell">
        <i className="swatch" />
      </div>
      <div className="cell">
        <i className="triangle" />
      </div>
      <div className="cell amber" />
      <div className="cell caption">
        Ions India
        <br />
        Homeopathy
      </div>
    </div>
  );
}
function Burst() {
  return (
    <div className="panel engraving" aria-hidden="true">
      <svg
        className="rays"
        viewBox="0 0 500 500"
        fill="none"
        stroke="currentColor"
      >
        {Array.from({ length: 32 }, (_, i) => (
          <line
            key={i}
            style={{ animationDelay: `${(i % 8) * 36}ms` }}
            x1="250"
            x2="250"
            y1="164"
            y2="32"
            pathLength="1"
            transform={`rotate(${i * 11.25} 250 250)`}
          />
        ))}
      </svg>
      <span>Homeopathy</span>
    </div>
  );
}
function Lungs() {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M16 3v11l-6 5m6-5 6 5M13 10C10 4 3 17 3 24q0 5 8 1 2-1 2-4Zm6 0c3-6 10 7 10 14q0 5-8 1-2-1-2-4Z" />
    </svg>
  );
}
export default function Education() {
  return (
    <>
      <section className="chapter" id="topics" aria-labelledby="disease-title">
        <div className="copy">
          <div className="eyebrow">
            <b data-value="01" aria-hidden="true">
              01
            </b>
            <span>Health topics</span>
          </div>
          <h2 id="disease-title">Understand your disease</h2>
          <div className="quick">
            <a href="#lungs">
              <Lungs />
              Lungs
            </a>
            <a href="#heart">
              <HeartPulse />
              Heart
            </a>
            <a href="#nerves">
              <Brain />
              Nerves
            </a>
          </div>
          <details className="more">
            <summary>
              <span>View all 20 topics</span>
              <span>Show fewer topics</span>
              <ChevronDown size={17} />
            </summary>
            <div className="tiles">{topics.map(tile)}</div>
          </details>
          <p className="safety">
            For sudden weakness or severe breathing difficulty, seek emergency
            care immediately.
          </p>
        </div>
        <Mosaic />
      </section>
      <section
        className="chapter evidence"
        id="homeopathy"
        aria-labelledby="intro-title"
      >
        <div className="copy">
          <div className="eyebrow">
            <b data-value="02" aria-hidden="true">
              02
            </b>
            <span>The practice</span>
          </div>
          <h2 id="intro-title">What is homeopathy?</h2>
          <p>
            Homeopathy is a complementary practice that uses highly diluted
            preparations. There is little evidence that it effectively treats
            any specific health condition.
          </p>
          <p>
            Do not delay medical care or stop prescribed treatment to try it.
          </p>
          <a
            className="source"
            href="https://www.nccih.nih.gov/health/homeopathy"
            rel="noreferrer"
          >
            Read the evidence from NCCIH <ArrowUpRight size={17} />
          </a>
        </div>
        <Burst />
        <a className="toplink" href="#home">
          Back to top <ArrowUp size={16} />
        </a>
      </section>
    </>
  );
}
