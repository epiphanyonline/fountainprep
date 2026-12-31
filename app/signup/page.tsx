"use client";

import Link from "next/link";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import LearningSignupForm from "./learning/LearningSignupForm";
import {learningNext,learningSignupHref} from "./learning/journey";

const defaultParentNext =
  "/parent/students?mode=booking";

const defaultLearnerNext =
  "/learner/dashboard";

type SignupOption = {
  title: string;
  description: string;
  icon: string;
  href: string;
  action: string;
  points: string[];
  featured: boolean;
  badge: string;
};

export default function SignupLandingPage() {
  return (
    <Suspense fallback={<SignupLoading />}>
      <SignupEntry />
    </Suspense>
  );
}

function SignupEntry() {
  const searchParams = useSearchParams();
  const next = learningNext(searchParams.get("next"));
  return next ? <LearningSignupForm key={next} next={next}/> : <SignupLandingContent/>;
}

function SignupLandingContent() {
  const searchParams = useSearchParams();

  const incomingNext = safeLiveNextPath(
    searchParams.get("next"),
  );

  const parentNext =
    incomingNext || defaultParentNext;

  const learnerNext =
    incomingNext || defaultLearnerNext;

  const isFinancialLiteracySignup =
  incomingNext === "/academies/financial-literacy/start" ||
  incomingNext.startsWith(
    "/academies/financial-literacy/start?"
  );

  const signupOptions: SignupOption[] = isFinancialLiteracySignup
  ? [
      {
        title: "I'm learning myself",
        description:
          "Build practical financial knowledge at your own pace.",
        icon: "🎓",
        href: `/signup/learner?next=${encodeURIComponent(learnerNext)}`,
        action: "Continue as an Adult Learner",
        points: [
          "For learners aged 18 and above",
          "Self-paced Financial Literacy lessons",
          "Track your learning progress",
          "Certificate on completion",
        ],
        featured: true,
        badge: "FINANCIAL LITERACY",
      },
      {
        title: "I'm enrolling my child",
        description:
          "Register as a parent or guardian to support your child's financial education.",
        icon: "👨‍👩‍👧",
        href: `/signup/parent?next=${encodeURIComponent(parentNext)}`,
        action: "Continue as Parent or Guardian",
        points: [
          "Suitable for teenagers",
          "Parent-managed learning account",
          "Structured financial education",
          "Learner progress tracking",
        ],
        featured: false,
        badge: "",
      },
    ]
  : [
    {
      title: "Parent or Guardian",
      description:
        "Book and manage private lessons for a child.",
      icon: "👨‍👩‍👧",
      href: `/signup/parent?next=${encodeURIComponent(
        parentNext,
      )}`,
      action: "Create Parent Account",
      points: [
        "Academic tutoring",
        "African languages",
        "Weekly timetable",
        "Progress reports",
      ],
      featured: true,
      badge: "RECOMMENDED FOR BOOKING",
    },
    {
      title: "Adult Learner",
      description:
        "Book private African language lessons for yourself.",
      icon: "🎓",
      href: `/signup/learner?next=${encodeURIComponent(
        learnerNext,
      )}`,
      action: "Continue as Adult Learner",
      points: [
        "Learn Yoruba",
        "Learn Igbo",
        "Learn Hausa",
        "Private 1-to-1 lessons",
      ],
      featured: false,
      badge: "",
    },
    {
      title: "Tutor",
      description:
        "Apply to teach learners through Fountain Prep.",
      icon: "👩🏾‍🏫",
      href: "/signup/tutor",
      action: "Become a Tutor",
      points: [
        "Teach online",
        "Flexible availability",
        "Weekly payouts",
        "Professional platform",
      ],
      featured: false,
      badge: "",
    },
  ];

  const loginNext =
    incomingNext || defaultParentNext;

  const loginHref =
    `/login?next=${encodeURIComponent(
      loginNext,
    )}`;

  return (
    <main className="signupPage">
      <div className="signupContainer">
        <section className="signupHero">
          <span>Join Fountain Prep</span>

          <h1>
  {isFinancialLiteracySignup
    ? "Who will take the Financial Literacy course?"
    : !incomingNext ? "How would you like to learn?" : "Who are you joining as?"}
</h1>

          <p>
  {isFinancialLiteracySignup
    ? "Choose whether you're learning yourself or enrolling your child. Your lessons are self-paced, with no tutor booking required."
    : !incomingNext ? "Start AI learning or choose an account for live lessons." : "Choose the option that best describes who will take or manage live lessons."}
</p>
        </section>

        {!incomingNext && <div className="mb-5 rounded-2xl border border-violet-200 bg-violet-50 p-5">
          <h2 className="text-lg font-bold text-violet-950">AI learning centres and Fountain Kids</h2>
          <p className="my-2 text-sm text-slate-700">Start learning with a free account. No tutor booking required.</p>
          <Link href={learningSignupHref()} className="inline-block rounded-xl bg-violet-700 px-4 py-3 text-sm font-semibold text-white">Create free learning account →</Link>
        </div>}
        <section className="signupCards">
          {signupOptions.map((option) => (
            <Link
              key={option.href}
              href={option.href}
              className={
                option.featured
                  ? "signupCard featured"
                  : "signupCard"
              }
              aria-label={option.action}
            >
              {option.badge ? (
                <span className="cardBadge">
                  {option.badge}
                </span>
              ) : null}

              <div className="cardIcon">
                {option.icon}
              </div>

              <h2>{option.title}</h2>

              <p>{option.description}</p>

              <ul>
                {option.points.map(
                  (point) => (
                    <li key={point}>
                      ✓ {point}
                    </li>
                  ),
                )}
              </ul>

              <span className="cardAction">
                {option.action}
                <b aria-hidden="true">→</b>
              </span>
            </Link>
          ))}
        </section>

        <div className="loginRow">
          Already have an account?{" "}
          <Link href={loginHref}>
            Log in
          </Link>
        </div>
      </div>

      <style jsx global>{`
        .signupPage {
          min-height: 100vh;
          padding: 118px 18px 78px;
          color: #241235;
          background:
            radial-gradient(
              circle at 8% 0%,
              rgba(124, 58, 237, 0.13),
              transparent 30%
            ),
            linear-gradient(
              180deg,
              #fffaff,
              #f6efff
            );
        }

        .signupContainer {
          width: min(1180px, 100%);
          margin: 0 auto;
        }

        .signupHero {
          max-width: 760px;
          margin: 0 auto 40px;
          text-align: center;
        }

        .signupHero > span {
          display: inline-flex;
          padding: 9px 15px;
          border-radius: 999px;
          color: #6d28d9;
          background: #efe7ff;
          font-size: 13px;
          font-weight: 950;
        }

        .signupHero h1 {
          margin: 18px 0 0;
          font-size:
            clamp(42px, 6vw, 66px);
          line-height: 1;
          letter-spacing: -0.06em;
        }

        .signupHero p {
          margin: 16px auto 0;
          color: #6d647c;
          font-size: 18px;
          line-height: 1.65;
        }

        .signupCards {
          display: grid;
          grid-template-columns:
            repeat(3, minmax(0, 1fr));
          gap: 22px;
        }

        .signupCard {
          position: relative;
          min-height: 440px;
          display: flex;
          flex-direction: column;
          padding: 29px;
          border-radius: 30px;
          color: inherit;
          text-decoration: none;
          background:
            rgba(255, 255, 255, 0.97);
          border: 2px solid transparent;
          box-shadow:
            0 24px 70px
            rgba(55, 35, 95, 0.09);
          transition:
            transform 180ms ease,
            border-color 180ms ease,
            box-shadow 180ms ease;
        }

        .signupCard:hover {
          transform: translateY(-5px);
          border-color:
            rgba(124, 58, 237, 0.45);
          box-shadow:
            0 32px 80px
            rgba(74, 44, 120, 0.15);
        }

        .signupCard.featured {
          border-color: #7c3aed;
          background:
            radial-gradient(
              circle at top right,
              rgba(124, 58, 237, 0.12),
              transparent 34%
            ),
            #fff;
        }

        .cardBadge {
          position: absolute;
          top: 20px;
          right: 20px;
          max-width: 160px;
          padding: 7px 10px;
          border-radius: 999px;
          color: #fff;
          background: #6d28d9;
          font-size: 10px;
          font-weight: 950;
          text-align: center;
        }

        .cardIcon {
          width: 60px;
          height: 60px;
          display: grid;
          place-items: center;
          margin-bottom: 21px;
          border-radius: 19px;
          background: #f2eaff;
          font-size: 30px;
        }

        .signupCard h2 {
          margin: 0;
          font-size: 28px;
          line-height: 1.05;
          letter-spacing: -0.04em;
        }

        .signupCard p {
          min-height: 52px;
          margin: 13px 0 0;
          color: #685d74;
          line-height: 1.6;
        }

        .signupCard ul {
          flex: 1;
          display: grid;
          align-content: start;
          gap: 10px;
          margin: 23px 0 0;
          padding: 0;
          color: #51475c;
          list-style: none;
          font-weight: 750;
        }

        .signupCard li {
          line-height: 1.5;
        }

        .cardAction {
          min-height: 55px;
          margin-top: 26px;
          padding: 0 18px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          border-radius: 17px;
          color: #fff;
          background:
            linear-gradient(
              135deg,
              #7c3aed,
              #5b21b6
            );
          font-size: 15px;
          font-weight: 950;
        }

        .cardAction b {
          font-size: 20px;
        }

        .loginRow {
          margin-top: 38px;
          text-align: center;
          color: #6d647c;
          font-weight: 750;
        }

        .loginRow a {
          color: #6d28d9;
          font-weight: 950;
        }

        @media (max-width: 920px) {
          .signupCards {
            grid-template-columns: 1fr;
          }

          .signupCard {
            min-height: 0;
          }

          .signupCard p {
            min-height: 0;
          }
        }

        @media (max-width: 560px) {
          .signupPage {
            padding: 100px 13px 65px;
          }

          .signupCard {
            padding: 24px 20px;
            border-radius: 26px;
          }
        }
      `}</style>
    </main>
  );
}

function safeLiveNextPath(
  value: string | null,
) {
  if (
    !value ||
    !value.startsWith("/") ||
    value.startsWith("//")
  ) {
    return "";
  }

  /*
   * Financial Literacy is the first
   * self-paced Academy that is live.
   *
   * Preserve its destination through
   * signup/login so a learner who begins
   * the Financial Literacy journey is
   * returned to that journey after
   * creating an account.
   */
  const isFinancialLiteracyDestination =
    value ===
      "/academies/financial-literacy" ||
    value.startsWith(
      "/academies/financial-literacy/",
    ) ||
    value.startsWith(
      "/academies/financial-literacy?",
    ) ||
    value ===
      "/financial-education" ||
    value.startsWith(
      "/financial-education/",
    ) ||
    value.startsWith(
      "/financial-education?",
    );

  if (isFinancialLiteracyDestination) {
    return value;
  }

  /*
   * Keep all other unfinished
   * self-paced Academy destinations
   * protected.
   */
  const blockedDestinations = [
    "/academies",
    "/financial-education",
    "/classroom/academy",
  ];

  if (
    blockedDestinations.some(
      (path) =>
        value === path ||
        value.startsWith(`${path}/`) ||
        value.startsWith(`${path}?`),
    ) ||
    value.startsWith(
      "/pricing?product=academies",
    )
  ) {
    return "";
  }

  return value;
}

function SignupLoading() {
  return (
    <main
      style={{
        minHeight: "100vh",
        display: "grid",
        placeItems: "center",
        background: "#faf7ff",
        color: "#5b21b6",
        fontWeight: 900,
      }}
    >
      Preparing your Fountain Prep journey...
    </main>
  );
}