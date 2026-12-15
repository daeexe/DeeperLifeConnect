import { FormEvent, ReactNode, useMemo, useState } from "react";

type Screen = "login" | "register" | "dashboard" | "members" | "profile" | "churches";
type Role = "Admin" | "Member";
type Status = "Active" | "Pending" | "Inactive";

type Member = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  dateOfBirth?: string;
  city: string;
  postcode: string;
  country: string;
  region: string;
  church: string;
  status: Status;
  joined: string;
};

type RegistrationData = Omit<Member, "id" | "status" | "joined">;

const churches = [
  { name: "London Central Church", region: "London", location: "Peckham, London" },
  { name: "Croydon Church", region: "London", location: "Croydon, London" },
  { name: "Manchester Church", region: "North West", location: "Manchester" },
  { name: "Liverpool Church", region: "North West", location: "Liverpool" },
  { name: "Birmingham Central Church", region: "West Midlands", location: "Birmingham" },
  { name: "Coventry Church", region: "West Midlands", location: "Coventry" },
  { name: "Leeds Church", region: "Yorkshire", location: "Leeds" },
  { name: "Glasgow Church", region: "Scotland", location: "Glasgow" },
  { name: "Edinburgh Church", region: "Scotland", location: "Edinburgh" },
  { name: "Cardiff Church", region: "Wales", location: "Cardiff" },
  { name: "Belfast Church", region: "Northern Ireland", location: "Belfast" },
];

const initialMembers: Member[] = [
  {
    id: "DLUK-2024-001",
    firstName: "Grace",
    lastName: "Adeyemi",
    email: "grace.adeyemi@example.org",
    phone: "07700 900101",
    city: "London",
    postcode: "SE15 5RS",
    country: "England",
    region: "London",
    church: "London Central Church",
    status: "Active",
    joined: "2024-01-14",
  },
  {
    id: "DLUK-2024-002",
    firstName: "Daniel",
    lastName: "Okafor",
    email: "daniel.okafor@example.org",
    phone: "07700 900102",
    city: "Manchester",
    postcode: "M14 5TP",
    country: "England",
    region: "North West",
    church: "Manchester Church",
    status: "Active",
    joined: "2024-02-03",
  },
  {
    id: "DLUK-2024-003",
    firstName: "Esther",
    lastName: "Williams",
    email: "esther.williams@example.org",
    phone: "07700 900103",
    city: "Birmingham",
    postcode: "B15 2TT",
    country: "England",
    region: "West Midlands",
    church: "Birmingham Central Church",
    status: "Active",
    joined: "2024-02-22",
  },
  {
    id: "DLUK-2024-004",
    firstName: "Samuel",
    lastName: "Bello",
    email: "samuel.bello@example.org",
    phone: "07700 900104",
    city: "Leeds",
    postcode: "LS7 3JB",
    country: "England",
    region: "Yorkshire",
    church: "Leeds Church",
    status: "Pending",
    joined: "2024-03-11",
  },
  {
    id: "DLUK-2024-005",
    firstName: "Ruth",
    lastName: "Mensah",
    email: "ruth.mensah@example.org",
    phone: "07700 900105",
    city: "Cardiff",
    postcode: "CF24 4HQ",
    country: "Wales",
    region: "Wales",
    church: "Cardiff Church",
    status: "Active",
    joined: "2024-03-28",
  },
  {
    id: "DLUK-2024-006",
    firstName: "Joshua",
    lastName: "Taylor",
    email: "joshua.taylor@example.org",
    phone: "07700 900106",
    city: "Croydon",
    postcode: "CR0 1LF",
    country: "England",
    region: "London",
    church: "Croydon Church",
    status: "Inactive",
    joined: "2024-04-09",
  },
  {
    id: "DLUK-2024-007",
    firstName: "Deborah",
    lastName: "Afolabi",
    email: "deborah.afolabi@example.org",
    phone: "07700 900107",
    city: "Glasgow",
    postcode: "G2 3AB",
    country: "Scotland",
    region: "Scotland",
    church: "Glasgow Church",
    status: "Active",
    joined: "2024-05-16",
  },
  {
    id: "DLUK-2024-008",
    firstName: "Michael",
    lastName: "Thompson",
    email: "michael.thompson@example.org",
    phone: "07700 900108",
    city: "Liverpool",
    postcode: "L7 8XP",
    country: "England",
    region: "North West",
    church: "Liverpool Church",
    status: "Active",
    joined: "2024-06-02",
  },
  {
    id: "DLUK-2024-009",
    firstName: "Faith",
    lastName: "Nwosu",
    email: "faith.nwosu@example.org",
    phone: "07700 900109",
    city: "Coventry",
    postcode: "CV1 4FS",
    country: "England",
    region: "West Midlands",
    church: "Coventry Church",
    status: "Active",
    joined: "2024-06-25",
  },
  {
    id: "DLUK-2024-010",
    firstName: "Emmanuel",
    lastName: "Davies",
    email: "emmanuel.davies@example.org",
    phone: "07700 900110",
    city: "Belfast",
    postcode: "BT7 1NN",
    country: "Northern Ireland",
    region: "Northern Ireland",
    church: "Belfast Church",
    status: "Pending",
    joined: "2024-07-13",
  },
  {
    id: "DLUK-2024-011",
    firstName: "Peace",
    lastName: "Eze",
    email: "peace.eze@example.org",
    phone: "07700 900111",
    city: "London",
    postcode: "SE5 8JF",
    country: "England",
    region: "London",
    church: "London Central Church",
    status: "Active",
    joined: "2024-08-05",
  },
  {
    id: "DLUK-2024-012",
    firstName: "Joseph",
    lastName: "MacLeod",
    email: "joseph.macleod@example.org",
    phone: "07700 900112",
    city: "Edinburgh",
    postcode: "EH8 9YL",
    country: "Scotland",
    region: "Scotland",
    church: "Edinburgh Church",
    status: "Active",
    joined: "2024-08-19",
  },
  {
    id: "DLUK-2024-013",
    firstName: "Joy",
    lastName: "Oladipo",
    email: "joy.oladipo@example.org",
    phone: "07700 900113",
    city: "Manchester",
    postcode: "M13 9PL",
    country: "England",
    region: "North West",
    church: "Manchester Church",
    status: "Active",
    joined: "2024-09-07",
  },
  {
    id: "DLUK-2024-014",
    firstName: "David",
    lastName: "Morgan",
    email: "david.morgan@example.org",
    phone: "07700 900114",
    city: "Cardiff",
    postcode: "CF10 3AT",
    country: "Wales",
    region: "Wales",
    church: "Cardiff Church",
    status: "Pending",
    joined: "2024-09-21",
  },
  {
    id: "DLUK-2024-015",
    firstName: "Mary",
    lastName: "Udo",
    email: "mary.udo@example.org",
    phone: "07700 900115",
    city: "London",
    postcode: "SW16 2QX",
    country: "England",
    region: "London",
    church: "Croydon Church",
    status: "Active",
    joined: "2024-10-01",
  },
];

const emptyRegistration: RegistrationData = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  dateOfBirth: "",
  city: "",
  postcode: "",
  country: "England",
  region: "",
  church: "",
};

const iconPaths: Record<string, ReactNode> = {
  home: (
    <>
      <path d="m3 11 9-8 9 8" />
      <path d="M5 10v10h14V10M9 20v-6h6v6" />
    </>
  ),
  members: (
    <>
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
    </>
  ),
  church: (
    <>
      <path d="M3 21h18M5 21V9l7-5 7 5v12M9 21v-6h6v6M9 10h6" />
      <path d="M12 2v4" />
    </>
  ),
  profile: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21a8 8 0 0 1 16 0" />
    </>
  ),
  search: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-4-4" />
    </>
  ),
  plus: (
    <>
      <path d="M12 5v14M5 12h14" />
    </>
  ),
  arrow: (
    <>
      <path d="m9 18 6-6-6-6" />
    </>
  ),
  back: (
    <>
      <path d="m15 18-6-6 6-6" />
    </>
  ),
  edit: (
    <>
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z" />
    </>
  ),
  mail: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3 7 9 6 9-6" />
    </>
  ),
  phone: (
    <>
      <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.8a2 2 0 0 1-.4 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2Z" />
    </>
  ),
  location: (
    <>
      <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
      <circle cx="12" cy="10" r="2.5" />
    </>
  ),
  check: <path d="m5 12 4 4L19 6" />,
  logout: (
    <>
      <path d="M10 17l5-5-5-5M15 12H3M15 3h5a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1h-5" />
    </>
  ),
  chevron: <path d="m9 18 6-6-6-6" />,
};

function Icon({ name, size = 20 }: { name: string; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {iconPaths[name]}
    </svg>
  );
}

function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="logo">
      <div className="logo-mark">
        <span className="logo-flame">◆</span>
        <span className="logo-cross">†</span>
      </div>
      {!compact && (
        <div>
          <strong>Deeper Life</strong>
          <span>Connect</span>
        </div>
      )}
    </div>
  );
}

function RoleSwitch({ role, setRole }: { role: Role; setRole: (role: Role) => void }) {
  return (
    <div className="role-switch" aria-label="Demo role switch">
      {(["Member", "Admin"] as Role[]).map((item) => (
        <button
          key={item}
          type="button"
          className={role === item ? "active" : ""}
          onClick={() => setRole(item)}
        >
          {item}
        </button>
      ))}
    </div>
  );
}

function Avatar({ member, size = "md" }: { member: Member; size?: "sm" | "md" | "lg" }) {
  return (
    <div className={`avatar avatar-${size}`}>
      {member.firstName[0]}
      {member.lastName[0]}
    </div>
  );
}

function StatusBadge({ status }: { status: Status }) {
  return (
    <span className={`status status-${status.toLowerCase()}`}>
      <i />
      {status}
    </span>
  );
}

function Field({
  label,
  required,
  error,
  children,
}: {
  label: string;
  required?: boolean;
  error?: string;
  children: ReactNode;
}) {
  return (
    <label className="field">
      <span>
        {label}
        {required && <b> *</b>}
      </span>
      {children}
      {error && <small>{error}</small>}
    </label>
  );
}

function PageHeader({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <header className="page-header">
      <div>
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {action}
    </header>
  );
}

function LoginScreen({
  onLogin,
  onRegister,
  role,
  setRole,
}: {
  onLogin: () => void;
  onRegister: () => void;
  role: Role;
  setRole: (role: Role) => void;
}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});

  function submit(event: FormEvent) {
    event.preventDefault();
    const next: typeof errors = {};
    if (!/^\S+@\S+\.\S+$/.test(email)) next.email = "Enter a valid email address";
    if (password.length < 6) next.password = "Password must be at least 6 characters";
    setErrors(next);
    if (!Object.keys(next).length) onLogin();
  }

  return (
    <main className="auth-screen">
      <section className="auth-brand">
        <div className="brand-content">
          <Logo />
          <div className="auth-illustration">
            <div className="glow glow-one" />
            <div className="glow glow-two" />
            <div className="church-window">
              <span>†</span>
            </div>
            <div className="people">
              <i />
              <i />
              <i />
              <i />
              <i />
            </div>
          </div>
          <p className="eyebrow light">One church. One community.</p>
          <h1>
            Connected in faith,
            <br />
            wherever you are.
          </h1>
          <p>
            Bringing Deeper Life members and churches across the United Kingdom closer together.
          </p>
        </div>
      </section>
      <section className="auth-panel">
        <div className="mobile-auth-logo">
          <Logo />
        </div>
        <div className="auth-card">
          <div className="auth-topline">
            <span>View prototype as</span>
            <RoleSwitch role={role} setRole={setRole} />
          </div>
          <p className="eyebrow">Welcome back</p>
          <h2>Sign in to your account</h2>
          <p className="subtle">Enter your details to continue to Deeper Life Connect.</p>
          <form onSubmit={submit}>
            <Field label="Email address" required error={errors.email}>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.org"
                autoComplete="email"
              />
            </Field>
            <Field label="Password" required error={errors.password}>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                autoComplete="current-password"
              />
            </Field>
            <div className="form-meta">
              <label>
                <input type="checkbox" /> Remember me
              </label>
              <button type="button" className="text-button">
                Forgot password?
              </button>
            </div>
            <button className="button button-primary button-full" type="submit">
              Sign in <Icon name="arrow" size={18} />
            </button>
          </form>
          <div className="divider">
            <span>New to Deeper Life Connect?</span>
          </div>
          <button
            type="button"
            className="button button-secondary button-full"
            onClick={onRegister}
          >
            Create an account
          </button>
          <p className="privacy-note">
            Your information is handled securely and is only visible to authorised church
            administrators.
          </p>
        </div>
      </section>
    </main>
  );
}

function RegistrationScreen({
  onCancel,
  onComplete,
  initialEmail = "",
}: {
  onCancel: () => void;
  onComplete: (member: Member) => void;
  initialEmail?: string;
}) {
  const [step, setStep] = useState(1);
  const [data, setData] = useState<RegistrationData>({ ...emptyRegistration, email: initialEmail });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [created, setCreated] = useState<Member | null>(null);
  const availableChurches = churches.filter((church) => church.region === data.region);
  const titles = [
    "Personal details",
    "Contact information",
    "Your location",
    "Select your church",
    "Review & submit",
  ];

  function update(key: keyof RegistrationData, value: string) {
    setData((current) => ({
      ...current,
      [key]: value,
      ...(key === "region" ? { church: "" } : {}),
    }));
    setErrors((current) => ({ ...current, [key]: "" }));
  }

  function validateStep() {
    const requiredByStep: Record<number, (keyof RegistrationData)[]> = {
      1: ["firstName", "lastName"],
      2: ["email", "phone"],
      3: ["city", "postcode", "country"],
      4: ["region", "church"],
      5: [],
    };
    const next: Record<string, string> = {};
    requiredByStep[step].forEach((key) => {
      if (!data[key]?.trim()) next[key] = "This field is required";
    });
    if (step === 2 && data.email && !/^\S+@\S+\.\S+$/.test(data.email))
      next.email = "Enter a valid email address";
    setErrors(next);
    return !Object.keys(next).length;
  }

  function next() {
    if (validateStep()) setStep((current) => Math.min(5, current + 1));
  }

  function submit() {
    const newMember: Member = {
      ...data,
      id: `DLUK-${new Date().getFullYear()}-${String(Date.now()).slice(-4)}`,
      status: "Pending",
      joined: new Date().toISOString().slice(0, 10),
    };
    setCreated(newMember);
    onComplete(newMember);
  }

  if (created) {
    return (
      <main className="registration-shell success-shell">
        <div className="registration-logo">
          <Logo />
        </div>
        <section className="success-card">
          <div className="success-icon">
            <Icon name="check" size={34} />
          </div>
          <p className="eyebrow">Registration complete</p>
          <h1>Welcome to the family, {created.firstName}.</h1>
          <p>Your member profile has been created and sent to {created.church} for confirmation.</p>
          <div className="membership-ticket">
            <span>Your membership ID</span>
            <strong>{created.id}</strong>
            <small>Keep this number safe for future reference</small>
          </div>
          <button className="button button-primary button-full" type="button" onClick={onCancel}>
            View member profile <Icon name="arrow" size={18} />
          </button>
        </section>
      </main>
    );
  }

  return (
    <main className="registration-shell">
      <div className="registration-logo">
        <Logo />
      </div>
      <button
        className="close-registration"
        type="button"
        onClick={onCancel}
        aria-label="Close registration"
      >
        ×
      </button>
      <section className="registration-card">
        <div className="registration-heading">
          <p className="eyebrow">Member registration</p>
          <h1>{titles[step - 1]}</h1>
          <p>
            Step {step} of 5 ·{" "}
            {step === 5
              ? "Check everything looks right before submitting."
              : "Tell us a little about yourself."}
          </p>
        </div>
        <div className="stepper" aria-label={`Step ${step} of 5`}>
          {[1, 2, 3, 4, 5].map((item) => (
            <span key={item} className={item <= step ? "active" : ""}>
              <i>{item < step ? "✓" : item}</i>
              <b />
            </span>
          ))}
        </div>
        <div className="registration-body">
          {step === 1 && (
            <div className="form-grid">
              <Field label="First name" required error={errors.firstName}>
                <input
                  value={data.firstName}
                  onChange={(e) => update("firstName", e.target.value)}
                  placeholder="e.g. Grace"
                />
              </Field>
              <Field label="Last name" required error={errors.lastName}>
                <input
                  value={data.lastName}
                  onChange={(e) => update("lastName", e.target.value)}
                  placeholder="e.g. Adeyemi"
                />
              </Field>
              <Field label="Date of birth (optional)">
                <input
                  type="date"
                  value={data.dateOfBirth}
                  onChange={(e) => update("dateOfBirth", e.target.value)}
                />
              </Field>
            </div>
          )}
          {step === 2 && (
            <div className="form-grid">
              <Field label="Email address" required error={errors.email}>
                <input
                  type="email"
                  value={data.email}
                  onChange={(e) => update("email", e.target.value)}
                  placeholder="you@example.org"
                />
              </Field>
              <Field label="Phone number" required error={errors.phone}>
                <input
                  type="tel"
                  value={data.phone}
                  onChange={(e) => update("phone", e.target.value)}
                  placeholder="e.g. 07700 900000"
                />
              </Field>
            </div>
          )}
          {step === 3 && (
            <div className="form-grid">
              <Field label="City" required error={errors.city}>
                <input
                  value={data.city}
                  onChange={(e) => update("city", e.target.value)}
                  placeholder="e.g. London"
                />
              </Field>
              <Field label="Postcode" required error={errors.postcode}>
                <input
                  value={data.postcode}
                  onChange={(e) => update("postcode", e.target.value.toUpperCase())}
                  placeholder="e.g. SE15 5RS"
                />
              </Field>
              <Field label="UK country" required error={errors.country}>
                <select value={data.country} onChange={(e) => update("country", e.target.value)}>
                  <option>England</option>
                  <option>Scotland</option>
                  <option>Wales</option>
                  <option>Northern Ireland</option>
                </select>
              </Field>
            </div>
          )}
          {step === 4 && (
            <div className="form-grid">
              <Field label="Church region" required error={errors.region}>
                <select value={data.region} onChange={(e) => update("region", e.target.value)}>
                  <option value="">Select a region</option>
                  {[...new Set(churches.map((church) => church.region))].map((region) => (
                    <option key={region}>{region}</option>
                  ))}
                </select>
              </Field>
              <Field label="Local Deeper Life church" required error={errors.church}>
                <select
                  value={data.church}
                  onChange={(e) => update("church", e.target.value)}
                  disabled={!data.region}
                >
                  <option value="">
                    {data.region ? "Select your church" : "Choose a region first"}
                  </option>
                  {availableChurches.map((church) => (
                    <option key={church.name}>{church.name}</option>
                  ))}
                </select>
              </Field>
              <div className="info-callout">
                <Icon name="church" />
                <p>
                  <strong>Your church is your local community.</strong>
                  <span>An administrator at this location will confirm your registration.</span>
                </p>
              </div>
            </div>
          )}
          {step === 5 && (
            <div className="review-list">
              <ReviewRow
                label="Personal details"
                value={`${data.firstName} ${data.lastName}${data.dateOfBirth ? ` · Born ${formatDate(data.dateOfBirth)}` : ""}`}
                onEdit={() => setStep(1)}
              />
              <ReviewRow
                label="Contact information"
                value={`${data.email} · ${data.phone}`}
                onEdit={() => setStep(2)}
              />
              <ReviewRow
                label="Location"
                value={`${data.city}, ${data.postcode} · ${data.country}`}
                onEdit={() => setStep(3)}
              />
              <ReviewRow
                label="Selected church"
                value={`${data.church} · ${data.region}`}
                onEdit={() => setStep(4)}
              />
              <label className="consent">
                <input type="checkbox" required defaultChecked />
                <span>
                  I confirm that the details provided are accurate and consent to their use for
                  church membership administration.
                </span>
              </label>
            </div>
          )}
        </div>
        <footer className="registration-actions">
          <button
            type="button"
            className="button button-ghost"
            onClick={step === 1 ? onCancel : () => setStep(step - 1)}
          >
            <Icon name="back" size={18} /> {step === 1 ? "Cancel" : "Back"}
          </button>
          {step < 5 ? (
            <button type="button" className="button button-primary" onClick={next}>
              Continue <Icon name="arrow" size={18} />
            </button>
          ) : (
            <button type="button" className="button button-primary" onClick={submit}>
              Submit registration <Icon name="check" size={18} />
            </button>
          )}
        </footer>
      </section>
      <p className="secure-caption">Secure member registration · Your privacy matters</p>
    </main>
  );
}

function ReviewRow({ label, value, onEdit }: { label: string; value: string; onEdit: () => void }) {
  return (
    <div className="review-row">
      <div>
        <span>{label}</span>
        <strong>{value}</strong>
      </div>
      <button type="button" onClick={onEdit}>
        Edit
      </button>
    </div>
  );
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(`${value}T12:00:00`));
}

function Dashboard({
  members,
  role,
  onAdd,
  navigate,
  viewMember,
}: {
  members: Member[];
  role: Role;
  onAdd: () => void;
  navigate: (screen: Screen) => void;
  viewMember: (id: string) => void;
}) {
  const active = members.filter((member) => member.status === "Active").length;
  const stats = [
    {
      label: "Total members",
      value: members.length,
      detail: "+8% this quarter",
      tone: "blue",
      icon: "members",
    },
    {
      label: "Active members",
      value: active,
      detail: `${Math.round((active / members.length) * 100)}% of total`,
      tone: "green",
      icon: "check",
    },
    {
      label: "New registrations",
      value: members.filter((member) => member.status === "Pending").length,
      detail: "Awaiting review",
      tone: "gold",
      icon: "plus",
    },
    {
      label: "Total churches",
      value: churches.length,
      detail: "Across 6 regions",
      tone: "purple",
      icon: "church",
    },
  ];
  const recent = [...members].sort((a, b) => b.joined.localeCompare(a.joined)).slice(0, 5);

  return (
    <>
      <PageHeader
        title={role === "Admin" ? "Good morning, Admin" : "Welcome back, Grace"}
        description={
          role === "Admin"
            ? "Here’s what’s happening across Deeper Life UK today."
            : "Stay connected with your church community."
        }
        action={
          <button className="button button-primary desktop-action" onClick={onAdd}>
            <Icon name="plus" size={18} /> Add member
          </button>
        }
      />
      <section className="welcome-banner">
        <div>
          <p className="eyebrow light">
            {role === "Admin" ? "Membership overview" : "Your community"}
          </p>
          <h2>
            {role === "Admin" ? "Building a connected church family." : "London Central Church"}
          </h2>
          <p>
            {role === "Admin"
              ? "Manage member records and support local churches from one secure place."
              : "You are an active member. Your membership details are up to date."}
          </p>
        </div>
        <div className="banner-symbol">
          <span>†</span>
        </div>
      </section>
      {role === "Admin" && (
        <section className="stats-grid">
          {stats.map((stat) => (
            <article className="stat-card" key={stat.label}>
              <div className={`stat-icon ${stat.tone}`}>
                <Icon name={stat.icon} />
              </div>
              <div>
                <span>{stat.label}</span>
                <strong>{stat.value}</strong>
                <small>{stat.detail}</small>
              </div>
            </article>
          ))}
        </section>
      )}
      <section className="dashboard-grid">
        <div className="content-card">
          <div className="card-header">
            <div>
              <h2>{role === "Admin" ? "Recent registrations" : "Church members"}</h2>
              <p>
                {role === "Admin"
                  ? "Latest members added to the directory"
                  : "People in your local church"}
              </p>
            </div>
            <button className="text-button" onClick={() => navigate("members")}>
              View all <Icon name="arrow" size={16} />
            </button>
          </div>
          <div className="recent-list">
            {recent.slice(0, role === "Admin" ? 5 : 4).map((member) => (
              <button
                key={member.id}
                className="recent-member"
                onClick={() => viewMember(member.id)}
              >
                <Avatar member={member} size="sm" />
                <span>
                  <strong>
                    {member.firstName} {member.lastName}
                  </strong>
                  <small>{member.church}</small>
                </span>
                <StatusBadge status={member.status} />
                <Icon name="chevron" size={18} />
              </button>
            ))}
          </div>
        </div>
        <aside className="content-card quick-card">
          <div className="card-header">
            <div>
              <h2>Quick actions</h2>
              <p>Common tasks</p>
            </div>
          </div>
          <button onClick={onAdd}>
            <span className="quick-icon">
              <Icon name="plus" />
            </span>
            <span>
              <strong>Add a new member</strong>
              <small>Create a membership record</small>
            </span>
            <Icon name="chevron" size={18} />
          </button>
          <button onClick={() => navigate("members")}>
            <span className="quick-icon">
              <Icon name="members" />
            </span>
            <span>
              <strong>View member directory</strong>
              <small>Search and manage members</small>
            </span>
            <Icon name="chevron" size={18} />
          </button>
          <button onClick={() => navigate("churches")}>
            <span className="quick-icon">
              <Icon name="church" />
            </span>
            <span>
              <strong>Browse churches</strong>
              <small>View locations by region</small>
            </span>
            <Icon name="chevron" size={18} />
          </button>
        </aside>
      </section>
    </>
  );
}

function MembersDirectory({
  members,
  onAdd,
  viewMember,
  role,
}: {
  members: Member[];
  onAdd: () => void;
  viewMember: (id: string) => void;
  role: Role;
}) {
  const [query, setQuery] = useState("");
  const [church, setChurch] = useState("All churches");
  const filtered = members.filter(
    (member) =>
      `${member.firstName} ${member.lastName}`.toLowerCase().includes(query.toLowerCase()) &&
      (church === "All churches" || member.church === church),
  );

  return (
    <>
      <PageHeader
        title="Member directory"
        description={`${members.length} fictional member records across Deeper Life UK.`}
        action={
          <button className="button button-primary" onClick={onAdd}>
            <Icon name="plus" size={18} /> Add member
          </button>
        }
      />
      <section className="directory-tools">
        <label className="search-box">
          <Icon name="search" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search members by name..."
          />
        </label>
        <select
          value={church}
          onChange={(e) => setChurch(e.target.value)}
          aria-label="Filter by church"
        >
          <option>All churches</option>
          {churches.map((item) => (
            <option key={item.name}>{item.name}</option>
          ))}
        </select>
      </section>
      <div className="results-meta">
        <span>
          Showing <strong>{filtered.length}</strong> {filtered.length === 1 ? "member" : "members"}
        </span>
        <span className="privacy-pill">Contact details hidden in directory</span>
      </div>
      <section className="members-grid">
        {filtered.map((member) => (
          <button key={member.id} className="member-card" onClick={() => viewMember(member.id)}>
            <div className="member-card-top">
              <Avatar member={member} />
              <StatusBadge status={member.status} />
            </div>
            <h2>
              {member.firstName} {member.lastName}
            </h2>
            <p className="member-id">{member.id}</p>
            <dl>
              <div>
                <dt>
                  <Icon name="church" size={17} />
                </dt>
                <dd>{member.church}</dd>
              </div>
              <div>
                <dt>
                  <Icon name="location" size={17} />
                </dt>
                <dd>
                  {member.city}, {member.country}
                </dd>
              </div>
            </dl>
            <div className="member-card-footer">
              <span>View {role === "Admin" ? "record" : "profile"}</span>
              <Icon name="arrow" size={17} />
            </div>
          </button>
        ))}
      </section>
      {!filtered.length && (
        <div className="empty-state">
          <Icon name="search" size={30} />
          <h2>No members found</h2>
          <p>Try a different name or church filter.</p>
        </div>
      )}
    </>
  );
}

function MemberProfile({
  member,
  role,
  onSave,
  onBack,
}: {
  member: Member;
  role: Role;
  onSave: (member: Member) => void;
  onBack: () => void;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(member);
  const [saved, setSaved] = useState(false);

  function save() {
    onSave(draft);
    setEditing(false);
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2400);
  }

  return (
    <>
      <button className="back-link" onClick={onBack}>
        <Icon name="back" size={18} /> Back to members
      </button>
      <section className="profile-hero">
        <div className="profile-identity">
          <Avatar member={draft} size="lg" />
          <div>
            <div className="profile-name-line">
              <h1>
                {draft.firstName} {draft.lastName}
              </h1>
              <StatusBadge status={draft.status} />
            </div>
            <p>
              {draft.id} · Member since {formatDate(draft.joined)}
            </p>
          </div>
        </div>
        {role === "Admin" && !editing && (
          <button className="button button-secondary" onClick={() => setEditing(true)}>
            <Icon name="edit" size={17} /> Edit profile
          </button>
        )}
        {editing && (
          <div className="profile-actions">
            <button
              className="button button-ghost"
              onClick={() => {
                setDraft(member);
                setEditing(false);
              }}
            >
              Cancel
            </button>
            <button className="button button-primary" onClick={save}>
              <Icon name="check" size={17} /> Save changes
            </button>
          </div>
        )}
      </section>
      {saved && (
        <div className="toast">
          <Icon name="check" size={18} /> Profile changes saved
        </div>
      )}
      <section className="profile-grid">
        <div className="content-card profile-section">
          <div className="section-title">
            <span>
              <Icon name="profile" />
            </span>
            <div>
              <h2>Personal information</h2>
              <p>Member identity and status</p>
            </div>
          </div>
          <div className="detail-grid">
            <ProfileField
              label="First name"
              value={draft.firstName}
              editing={editing}
              onChange={(value) => setDraft({ ...draft, firstName: value })}
            />
            <ProfileField
              label="Last name"
              value={draft.lastName}
              editing={editing}
              onChange={(value) => setDraft({ ...draft, lastName: value })}
            />
            <ProfileField label="Membership ID" value={draft.id} />
            <label className="profile-field">
              <span>Membership status</span>
              {editing ? (
                <select
                  value={draft.status}
                  onChange={(e) => setDraft({ ...draft, status: e.target.value as Status })}
                >
                  <option>Active</option>
                  <option>Pending</option>
                  <option>Inactive</option>
                </select>
              ) : (
                <strong>
                  <StatusBadge status={draft.status} />
                </strong>
              )}
            </label>
          </div>
        </div>
        <div className="content-card profile-section">
          <div className="section-title">
            <span>
              <Icon name="mail" />
            </span>
            <div>
              <h2>Contact details</h2>
              <p>Visible to authorised administrators</p>
            </div>
          </div>
          <div className="detail-grid">
            <ProfileField
              label="Email address"
              value={draft.email}
              editing={editing}
              type="email"
              onChange={(value) => setDraft({ ...draft, email: value })}
            />
            <ProfileField
              label="Phone number"
              value={draft.phone}
              editing={editing}
              onChange={(value) => setDraft({ ...draft, phone: value })}
            />
          </div>
        </div>
        <div className="content-card profile-section">
          <div className="section-title">
            <span>
              <Icon name="location" />
            </span>
            <div>
              <h2>Location</h2>
              <p>Current UK address area</p>
            </div>
          </div>
          <div className="detail-grid">
            <ProfileField
              label="City"
              value={draft.city}
              editing={editing}
              onChange={(value) => setDraft({ ...draft, city: value })}
            />
            <ProfileField
              label="Postcode"
              value={draft.postcode}
              editing={editing}
              onChange={(value) => setDraft({ ...draft, postcode: value })}
            />
            <ProfileField label="Country" value={draft.country} />
          </div>
        </div>
        <div className="content-card profile-section church-assignment">
          <div className="section-title">
            <span>
              <Icon name="church" />
            </span>
            <div>
              <h2>Assigned church</h2>
              <p>Member’s local congregation</p>
            </div>
          </div>
          {editing ? (
            <select
              value={draft.church}
              onChange={(e) => {
                const selected = churches.find((item) => item.name === e.target.value)!;
                setDraft({ ...draft, church: selected.name, region: selected.region });
              }}
            >
              {churches.map((item) => (
                <option key={item.name}>{item.name}</option>
              ))}
            </select>
          ) : (
            <div className="assigned-church">
              <div className="church-mini">
                <Icon name="church" />
              </div>
              <div>
                <strong>{draft.church}</strong>
                <span>{draft.region} Region</span>
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}

function ProfileField({
  label,
  value,
  editing,
  onChange,
  type = "text",
}: {
  label: string;
  value: string;
  editing?: boolean;
  onChange?: (value: string) => void;
  type?: string;
}) {
  return (
    <label className="profile-field">
      <span>{label}</span>
      {editing && onChange ? (
        <input type={type} value={value} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <strong>{value}</strong>
      )}
    </label>
  );
}

function ChurchDirectory({
  members,
  viewMember,
}: {
  members: Member[];
  viewMember: (id: string) => void;
}) {
  const [selected, setSelected] = useState<string | null>(null);
  const grouped = useMemo(
    () =>
      [...new Set(churches.map((church) => church.region))].map((region) => ({
        region,
        churches: churches.filter((church) => church.region === region),
      })),
    [],
  );
  const selectedMembers = selected ? members.filter((member) => member.church === selected) : [];

  return (
    <>
      <PageHeader
        title="Church directory"
        description="Explore Deeper Life congregations and their registered members across the UK."
      />
      <section className="church-summary">
        <div>
          <span>
            <Icon name="church" />
          </span>
          <div>
            <strong>{churches.length}</strong>
            <small>Local churches</small>
          </div>
        </div>
        <div>
          <span>
            <Icon name="location" />
          </span>
          <div>
            <strong>{grouped.length}</strong>
            <small>UK regions</small>
          </div>
        </div>
        <p>Select a church to view its registered members.</p>
      </section>
      {grouped.map((group) => (
        <section className="region-section" key={group.region}>
          <div className="region-heading">
            <h2>{group.region}</h2>
            <span>
              {group.churches.length} {group.churches.length === 1 ? "church" : "churches"}
            </span>
          </div>
          <div className="church-grid">
            {group.churches.map((church) => {
              const count = members.filter((member) => member.church === church.name).length;
              return (
                <button
                  key={church.name}
                  className={`church-card ${selected === church.name ? "selected" : ""}`}
                  onClick={() => setSelected(selected === church.name ? null : church.name)}
                >
                  <div className="church-card-icon">
                    <Icon name="church" />
                  </div>
                  <div className="church-card-content">
                    <span className="region-label">{church.region}</span>
                    <h3>{church.name}</h3>
                    <p>
                      <Icon name="location" size={15} /> {church.location}
                    </p>
                    <div>
                      <strong>{count}</strong>
                      <span>registered {count === 1 ? "member" : "members"}</span>
                    </div>
                  </div>
                  <span className="round-arrow">
                    <Icon name="chevron" size={18} />
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      ))}
      {selected && (
        <section className="selected-church-panel">
          <div className="card-header">
            <div>
              <p className="eyebrow">Selected church</p>
              <h2>{selected}</h2>
              <p>
                {selectedMembers.length} registered{" "}
                {selectedMembers.length === 1 ? "member" : "members"}
              </p>
            </div>
            <button className="button button-ghost" onClick={() => setSelected(null)}>
              Close
            </button>
          </div>
          <div className="recent-list">
            {selectedMembers.length ? (
              selectedMembers.map((member) => (
                <button
                  key={member.id}
                  className="recent-member"
                  onClick={() => viewMember(member.id)}
                >
                  <Avatar member={member} size="sm" />
                  <span>
                    <strong>
                      {member.firstName} {member.lastName}
                    </strong>
                    <small>{member.id}</small>
                  </span>
                  <StatusBadge status={member.status} />
                  <Icon name="chevron" size={18} />
                </button>
              ))
            ) : (
              <p className="no-members">No members are currently registered at this church.</p>
            )}
          </div>
        </section>
      )}
    </>
  );
}

function AppShell({
  screen,
  navigate,
  role,
  setRole,
  onLogout,
  children,
}: {
  screen: Screen;
  navigate: (screen: Screen) => void;
  role: Role;
  setRole: (role: Role) => void;
  onLogout: () => void;
  children: ReactNode;
}) {
  const nav = [
    { screen: "dashboard" as Screen, label: "Home", icon: "home" },
    { screen: "members" as Screen, label: "Members", icon: "members" },
    { screen: "churches" as Screen, label: "Churches", icon: "church" },
    { screen: "profile" as Screen, label: "Profile", icon: "profile" },
  ];
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Logo />
        <div className="sidebar-label">Workspace</div>
        <nav>
          {nav.map((item) => (
            <button
              key={item.screen}
              className={screen === item.screen ? "active" : ""}
              onClick={() => navigate(item.screen)}
            >
              <Icon name={item.icon} />
              <span>{item.label}</span>
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="role-card">
            <span>Demo access</span>
            <RoleSwitch role={role} setRole={setRole} />
          </div>
          <button className="logout" onClick={onLogout}>
            <Icon name="logout" size={19} /> Sign out
          </button>
        </div>
      </aside>
      <div className="app-area">
        <header className="mobile-topbar">
          <Logo compact />
          <div>
            <RoleSwitch role={role} setRole={setRole} />
            <button className="mini-avatar" onClick={() => navigate("profile")}>
              GA
            </button>
          </div>
        </header>
        <main className="app-content">{children}</main>
        <nav className="bottom-nav">
          {nav.map((item) => (
            <button
              key={item.screen}
              className={screen === item.screen ? "active" : ""}
              onClick={() => navigate(item.screen)}
            >
              <Icon name={item.icon} />
              <span>{item.label}</span>
            </button>
          ))}
        </nav>
      </div>
    </div>
  );
}

export default function App() {
  const [members, setMembers] = useState<Member[]>(() => {
    try {
      const saved = localStorage.getItem("dlc-members");
      return saved ? JSON.parse(saved) : initialMembers;
    } catch {
      return initialMembers;
    }
  });
  const [screen, setScreen] = useState<Screen>("login");
  const [returnScreen, setReturnScreen] = useState<Screen>("dashboard");
  const [role, setRole] = useState<Role>("Admin");
  const [selectedMemberId, setSelectedMemberId] = useState(initialMembers[0].id);
  const [authenticated, setAuthenticated] = useState(false);

  function persist(next: Member[]) {
    setMembers(next);
    try {
      localStorage.setItem("dlc-members", JSON.stringify(next));
    } catch {
      /* State remains functional without storage. */
    }
  }

  function openRegistration() {
    setReturnScreen(authenticated ? screen : "profile");
    setScreen("register");
  }

  function finishRegistration(member: Member) {
    persist([...members, member]);
    setSelectedMemberId(member.id);
    setAuthenticated(true);
    setReturnScreen("profile");
  }

  function closeRegistration() {
    if (!authenticated) setAuthenticated(true);
    setScreen(returnScreen === "register" ? "dashboard" : returnScreen);
  }

  function viewMember(id: string) {
    setSelectedMemberId(id);
    setReturnScreen(screen);
    setScreen("profile");
  }

  function navigate(next: Screen) {
    if (next === "profile")
      setSelectedMemberId(role === "Member" ? members[0].id : selectedMemberId);
    setScreen(next);
  }

  const selectedMember = members.find((member) => member.id === selectedMemberId) ?? members[0];

  if (screen === "login")
    return (
      <LoginScreen
        role={role}
        setRole={setRole}
        onLogin={() => {
          setAuthenticated(true);
          setScreen("dashboard");
        }}
        onRegister={openRegistration}
      />
    );
  if (screen === "register")
    return <RegistrationScreen onCancel={closeRegistration} onComplete={finishRegistration} />;

  return (
    <AppShell
      screen={screen}
      navigate={navigate}
      role={role}
      setRole={setRole}
      onLogout={() => {
        setAuthenticated(false);
        setScreen("login");
      }}
    >
      {screen === "dashboard" && (
        <Dashboard
          members={members}
          role={role}
          onAdd={openRegistration}
          navigate={navigate}
          viewMember={viewMember}
        />
      )}
      {screen === "members" && (
        <MembersDirectory
          members={members}
          role={role}
          onAdd={openRegistration}
          viewMember={viewMember}
        />
      )}
      {screen === "profile" && (
        <MemberProfile
          key={selectedMember.id}
          member={selectedMember}
          role={role}
          onBack={() => setScreen(returnScreen === "profile" ? "members" : returnScreen)}
          onSave={(updated) =>
            persist(members.map((member) => (member.id === updated.id ? updated : member)))
          }
        />
      )}
      {screen === "churches" && <ChurchDirectory members={members} viewMember={viewMember} />}
    </AppShell>
  );
}
