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
              : undefined
        }
      >
        {copy}
      </p>
    </details>
  );
}
export default function Education() {
  return (
    <>
      <section className="chapter" id="topics">
        <div className="copy">
          <div className="eyebrow">
            <b>01</b> Health topics
          </div>
          <h2>Understand your disease</h2>
          <p>
            Choose a topic for a short guide to what you can discuss with a
            healthcare professional.
          </p>
          <p className="safety">
            For urgent symptoms such as sudden weakness or severe breathing
            difficulty, seek emergency care immediately.
          </p>
        </div>
        <div className="directory">
          <div className="tiles">{topics.slice(0, 6).map(tile)}</div>
          <details className="more">
            <summary>
              <span>View all 20 topics</span>
              <span>Show fewer topics</span>
              <ChevronDown size={18} />
            </summary>
            <div className="tiles">{topics.slice(6).map(tile)}</div>
          </details>
        </div>
      </section>
      <section className="chapter evidence" id="homeopathy">
        <div className="copy">
          <div className="eyebrow">
            <b>02</b> The practice
          </div>
          <h2>What is homeopathy?</h2>
          <p>
            Homeopathy is a complementary practice based on the idea that a
            substance that causes symptoms in a healthy person can treat similar
            symptoms when highly diluted.
          </p>
          <p>
            There is little evidence that homeopathy effectively treats any
            specific health condition. Do not delay medical care or stop
            prescribed treatment to try it.
          </p>
          <a
            className="source"
            href="https://www.nccih.nih.gov/health/homeopathy"
            rel="noreferrer"
          >
            Read the evidence from NCCIH <ArrowUpRight size={18} />
          </a>
        </div>
        <div className="engraving" aria-hidden="true">
          <svg viewBox="0 0 500 500" fill="none" stroke="currentColor">
            <circle cx="250" cy="250" r="218" strokeDasharray="1 5" />
            <circle cx="250" cy="250" r="207" opacity=".4" />
            {Array.from({ length: 48 }, (_, i) => (
              <g key={i} transform={`rotate(${i * 7.5} 250 250)`}>
                <path
                  d="M250 32v12 M250 58Q325 109 250 181Q175 109 250 58Z"
                  strokeWidth=".7"
                />
                <path d="M250 70V150" opacity=".55" />
              </g>
            ))}
          </svg>
          <span>Homeopathy</span>
        </div>
        <a className="toplink" href="#home">
          Back to top <ArrowUp size={16} />
        </a>
      </section>
    </>
  );
}
