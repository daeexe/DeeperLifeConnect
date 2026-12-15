import { FormEvent, ReactNode, useMemo, useState } from "react";

type Screen =
  | "login"
  | "register"
  | "dashboard"
  | "members"
  | "profile"
  | "churches"
  | "reports"
  | "regions"
  | "transfers"
  | "settings"
  | "restricted";
type Role = "Admin" | "Member";
type AdminScope =
  | "National Administrator"
  | "Regional Administrator"
  | "Local Church Administrator";
type Status = "Active" | "Pending" | "Inactive";
type TransferStatus = "Pending" | "Approved" | "Rejected" | "Completed";

type TransferRecord = {
  id: string;
  memberId: string;
  fromChurch: string;
  toChurch: string;
  fromChurchId?: string;
  toChurchId?: string;
  reason: string;
  status: TransferStatus;
  requestedAt: string;
};

type TransferHistory = {
  fromChurch: string;
  toChurch: string;
  date: string;
};

type VerificationStatus = "Verified" | "Pending Verification";

type Region = {
  id: string;
  name: string;
  headquarters?: string;
  verification: VerificationStatus;
  note?: string;
};

type Church = {
  id: string;
  name: string;
  location: string;
  regionId: string;
  region: string;
  verification: VerificationStatus;
  note?: string;
};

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
  regionId?: string;
  churchId?: string;
  status: Status;
  joined: string;
  transferHistory?: TransferHistory[];
};

type RegistrationData = Omit<Member, "id" | "status" | "joined">;

const demoCredentials = {
  Member: { email: "grace@deeperlife.uk", password: "Member123!" },
  "Local Church Administrator": {
    email: "local.admin@deeperlife.uk",
    password: "Local123!",
  },
  "Regional Administrator": {
    email: "regional.admin@deeperlife.uk",
    password: "Regional123!",
  },
  "National Administrator": {
    email: "national.admin@deeperlife.uk",
    password: "National123!",
  },
} satisfies Record<"Member" | AdminScope, { email: string; password: string }>;

const regions: Region[] = [
  {
    id: "REG-BOROUGH",
    name: "Borough Region",
    headquarters: "Clapham, London",
    verification: "Verified",
    note: "Borough and Clapham may refer to the same headquarters congregation.",
  },
  {
    id: "REG-PLAISTOW",
    name: "Plaistow Region",
    headquarters: "Plaistow, London",
    verification: "Verified",
  },
  {
    id: "REG-WEST-MIDLANDS",
    name: "West Midlands Region",
    headquarters: "Birmingham",
    verification: "Verified",
  },
  {
    id: "REG-EAST-MIDLANDS",
    name: "East Midlands Region",
    verification: "Pending Verification",
    note: "Regional grouping is provisional.",
  },
  {
    id: "REG-GREATER-MANCHESTER",
    name: "Greater Manchester Region",
    headquarters: "Reddish, Stockport",
    verification: "Verified",
  },
  {
    id: "REG-YORKSHIRE-HUMBER",
    name: "Yorkshire and Humber Region",
    verification: "Verified",
  },
  {
    id: "REG-NORTH-EAST-CUMBRIA",
    name: "North East and Cumbria Region",
    verification: "Verified",
  },
  {
    id: "REG-MERSEYSIDE-WALES",
    name: "Merseyside and Wales Region",
    verification: "Pending Verification",
    note: "Regional administrative grouping requires confirmation.",
  },
  {
    id: "REG-SCOTLAND",
    name: "Scotland Region",
    verification: "Pending Verification",
    note: "Locations require current-status verification.",
  },
  {
    id: "REG-UNASSIGNED",
    name: "Unassigned / Pending Regional Confirmation",
    verification: "Pending Verification",
    note: "London and South East administrative assignments are unconfirmed.",
  },
  {
    id: "REG-SOUTH-WEST",
    name: "South West Region",
    verification: "Verified",
  },
];

const churchLocations: Record<string, string[]> = {
  "REG-BOROUGH": [
    "Clapham",
    "Hackney",
    "Harlesden",
    "Bournemouth",
    "Portsmouth",
    "Southampton",
    "Salisbury",
    "Isle of Wight",
  ],
  "REG-PLAISTOW": [
    "Plaistow",
    "Tottenham",
    "Chingford",
    "Harlow",
    "Cambridge",
    "Norwich",
    "Romford",
    "Great Yarmouth",
  ],
  "REG-WEST-MIDLANDS": [
    "Birmingham",
    "Dudley",
    "Edgbaston",
    "Telford",
    "Wolverhampton",
    "Walsall",
    "Stoke-on-Trent",
    "Worcester",
    "Crewe",
    "Redditch",
    "Warwick",
  ],
  "REG-EAST-MIDLANDS": [
    "Coventry",
    "Leicester",
    "Derby",
    "Rugby",
    "Peterborough",
    "Nottingham",
    "Lincoln",
  ],
  "REG-GREATER-MANCHESTER": ["Reddish", "Moston", "Oldham", "Wythenshawe", "Bolton", "Rochdale"],
  "REG-YORKSHIRE-HUMBER": ["Leeds", "Sheffield", "Bradford", "Huddersfield", "Hull", "Grimsby"],
  "REG-NORTH-EAST-CUMBRIA": [
    "Newcastle upon Tyne",
    "Sunderland",
    "Middlesbrough",
    "Hartlepool",
    "Carlisle",
    "Workington",
    "Scarborough",
  ],
  "REG-MERSEYSIDE-WALES": ["Liverpool", "Cardiff", "Swansea", "Newport", "Pontypridd"],
  "REG-SCOTLAND": [
    "Glasgow",
    "Aberdeen",
    "Dundee",
    "Edinburgh, Granton",
    "Edinburgh, Sighthill",
    "Inverness",
    "Motherwell",
  ],
  "REG-UNASSIGNED": ["Dulwich", "Woolwich", "Hounslow", "Milton Keynes", "Watford", "Basildon"],
  "REG-SOUTH-WEST": ["Bristol"],
};

const churches: Church[] = regions.flatMap((region) =>
  churchLocations[region.id].map((location, index) => ({
    id: `CH-${region.id.replace("REG-", "")}-${String(index + 1).padStart(2, "0")}`,
    name: `Deeper Life Bible Church ${location}`,
    location,
    regionId: region.id,
    region: region.name,
    verification:
      region.verification === "Pending Verification" ||
      (region.id === "REG-WEST-MIDLANDS" && location === "Edgbaston")
        ? "Pending Verification"
        : "Verified",
    note:
      region.id === "REG-WEST-MIDLANDS" && location === "Edgbaston"
        ? "Birmingham and Edgbaston may overlap; verify as separate congregations."
        : undefined,
  })),
);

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
  regionId: "",
  churchId: "",
};

const initialTransfers: TransferRecord[] = [
  {
    id: "TR-1001",
    memberId: "DLUK-2024-004",
    fromChurch: "Deeper Life Bible Church Leeds",
    toChurch: "Deeper Life Bible Church Reddish",
    reason: "Relocated for work",
    status: "Pending",
    requestedAt: "2024-10-04",
  },
  {
    id: "TR-1002",
    memberId: "DLUK-2024-001",
    fromChurch: "Deeper Life Bible Church Plaistow",
    toChurch: "Deeper Life Bible Church Clapham",
    reason: "Now worshipping closer to home",
    status: "Completed",
    requestedAt: "2024-09-18",
  },
  {
    id: "TR-1003",
    memberId: "DLUK-2024-012",
    fromChurch: "Deeper Life Bible Church Edinburgh, Granton",
    toChurch: "Deeper Life Bible Church Glasgow",
    reason: "",
    status: "Rejected",
    requestedAt: "2024-09-25",
  },
];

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
  reports: (
    <>
      <path d="M4 19V9M10 19V5M16 19v-7M22 19V3" />
      <path d="M2 21h22" />
    </>
  ),
  regions: (
    <>
      <path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3Z" />
      <path d="M9 3v15M15 6v15" />
    </>
  ),
  transfer: (
    <>
      <path d="m7 7 3-3 3 3M10 4v12" />
      <path d="m17 17-3 3-3-3M14 20V8" />
    </>
  ),
  more: (
    <>
      <circle cx="5" cy="12" r="1" fill="currentColor" />
      <circle cx="12" cy="12" r="1" fill="currentColor" />
      <circle cx="19" cy="12" r="1" fill="currentColor" />
    </>
  ),
  download: (
    <>
      <path d="M12 3v12M7 10l5 5 5-5" />
      <path d="M5 21h14" />
    </>
  ),
  settings: (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-2.8 2.8-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.6v.2h-4V21a1.7 1.7 0 0 0-1-1.6 1.7 1.7 0 0 0-1.9.3l-.1.1L4.2 17l.1-.1a1.7 1.7 0 0 0 .3-1.9A1.7 1.7 0 0 0 3 14H2.8v-4H3a1.7 1.7 0 0 0 1.6-1 1.7 1.7 0 0 0-.3-1.9L4.2 7 7 4.2l.1.1A1.7 1.7 0 0 0 9 4a1.7 1.7 0 0 0 1-1.6v-.2h4v.2A1.7 1.7 0 0 0 15 4a1.7 1.7 0 0 0 1.9.3l.1-.1L19.8 7l-.1.1a1.7 1.7 0 0 0-.3 1.9 1.7 1.7 0 0 0 1.6 1h.2v4H21a1.7 1.7 0 0 0-1.6 1Z" />
    </>
  ),
  lock: (
    <>
      <rect x="4" y="10" width="16" height="11" rx="2" />
      <path d="M8 10V7a4 4 0 0 1 8 0v3" />
    </>
  ),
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
      <img className="official-logo" src="/deeper-life-logo.png" alt="Deeper Life Bible Church" />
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
    <div className="demo-role-control">
      <span className="demo-mode-label">Demo Mode Only</span>
      <div className="role-switch" aria-label="Demo mode role switch">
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
    </div>
  );
}

function AdminScopeSelect({
  value,
  onChange,
}: {
  value: AdminScope;
  onChange: (scope: AdminScope) => void;
}) {
  return (
    <label className="admin-scope-select">
      <span>Administrator role</span>
      <select value={value} onChange={(event) => onChange(event.target.value as AdminScope)}>
        <option>National Administrator</option>
        <option>Regional Administrator</option>
        <option>Local Church Administrator</option>
      </select>
    </label>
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
  adminScope,
  setAdminScope,
}: {
  onLogin: () => void;
  onRegister: () => void;
  role: Role;
  setRole: (role: Role) => void;
  adminScope: AdminScope;
  setAdminScope: (scope: AdminScope) => void;
}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const credential = demoCredentials[role === "Member" ? "Member" : adminScope];
  const accountLabel = role === "Member" ? "Demo Member" : `Demo ${adminScope}`;

  function submit(event: FormEvent) {
    event.preventDefault();
    const next: typeof errors = {};
    if (!/^\S+@\S+\.\S+$/.test(email)) next.email = "Enter a valid email address";
    if (password.length < 6) next.password = "Password must be at least 6 characters";
    if (
      !Object.keys(next).length &&
      (email.toLowerCase() !== credential.email || password !== credential.password)
    ) {
      next.password = `These details do not match the ${role.toLowerCase()} demo account`;
    }
    setErrors(next);
    if (!Object.keys(next).length) onLogin();
  }

  function useDemoLogin() {
    setEmail(credential.email);
    setPassword(credential.password);
    setErrors({});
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
            <RoleSwitch role={role} setRole={setRole} />
          </div>
          {role === "Admin" && (
            <div className="login-admin-scope">
              <AdminScopeSelect value={adminScope} onChange={setAdminScope} />
            </div>
          )}
          <p className="eyebrow">Welcome back</p>
          <h2>Sign in to your account</h2>
          <p className="subtle">Enter your details to continue to Deeper Life Connect.</p>
          <div className="demo-credentials">
            <div>
              <span>{accountLabel}</span>
              <strong>{credential.email}</strong>
              <code>{credential.password}</code>
            </div>
            <button type="button" onClick={useDemoLogin}>
              Use details
            </button>
          </div>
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
  permittedChurches = churches,
}: {
  onCancel: () => void;
  onComplete: (member: Member) => void;
  initialEmail?: string;
  permittedChurches?: typeof churches;
}) {
  const [step, setStep] = useState(1);
  const [data, setData] = useState<RegistrationData>({ ...emptyRegistration, email: initialEmail });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [created, setCreated] = useState<Member | null>(null);
  const availableChurches = permittedChurches.filter((church) => church.regionId === data.regionId);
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
              <Field label="Select Region" required error={errors.region}>
                <select
                  value={data.regionId}
                  onChange={(e) => {
                    const selected = regions.find((region) => region.id === e.target.value);
                    setData((current) => ({
                      ...current,
                      regionId: selected?.id ?? "",
                      region: selected?.name ?? "",
                      churchId: "",
                      church: "",
                    }));
                    setErrors((current) => ({ ...current, region: "", church: "" }));
                  }}
                >
                  <option value="">Select a region</option>
                  {regions
                    .filter((region) =>
                      permittedChurches.some((church) => church.regionId === region.id),
                    )
                    .map((region) => (
                      <option key={region.id} value={region.id}>
                        {region.name}
                      </option>
                    ))}
                </select>
              </Field>
              <Field label="Select Your Church" required error={errors.church}>
                <select
                  value={data.churchId}
                  onChange={(e) => {
                    const selected = permittedChurches.find(
                      (church) => church.id === e.target.value,
                    );
                    setData((current) => ({
                      ...current,
                      churchId: selected?.id ?? "",
                      church: selected?.name ?? "",
                    }));
                    setErrors((current) => ({ ...current, church: "" }));
                  }}
                  disabled={!data.regionId}
                >
                  <option value="">
                    {data.regionId ? "Select your church" : "Choose a region first"}
                  </option>
                  {availableChurches.map((church) => (
                    <option key={church.id} value={church.id}>
                      {church.name}
                    </option>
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
  onApprove,
}: {
  members: Member[];
  role: Role;
  onAdd: () => void;
  navigate: (screen: Screen) => void;
  viewMember: (id: string) => void;
  onApprove: (id: string) => void;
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
      value: new Set(members.map((member) => member.church)).size,
      detail: `Across ${new Set(members.map((member) => member.region)).size} regions`,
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
                {role === "Admin" && member.status === "Pending" ? (
                  <span
                    className="approve-member-button"
                    role="button"
                    tabIndex={0}
                    onClick={(event) => {
                      event.stopPropagation();
                      onApprove(member.id);
                    }}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        event.stopPropagation();
                        onApprove(member.id);
                      }
                    }}
                  >
                    <Icon name="check" size={14} /> Approve
                  </span>
                ) : (
                  <StatusBadge status={member.status} />
                )}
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

function MemberHome({ member, navigate }: { member: Member; navigate: (screen: Screen) => void }) {
  return (
    <>
      <PageHeader
        title={`Welcome back, ${member.firstName}`}
        description="Your private member area. Only your own membership information is shown here."
      />
      <section className="welcome-banner member-welcome-banner">
        <div>
          <p className="eyebrow light">My church community</p>
          <h2>{member.church}</h2>
          <p>
            Your membership information is private and visible only to you and authorised
            administrators.
          </p>
        </div>
        <div className="banner-symbol">
          <span>†</span>
        </div>
      </section>
      <section className="member-home-grid">
        <article className="content-card member-summary-card">
          <div className="section-title">
            <span>
              <Icon name="profile" />
            </span>
            <div>
              <h2>My membership</h2>
              <p>Your personal record</p>
            </div>
          </div>
          <div className="member-private-summary">
            <Avatar member={member} size="lg" />
            <div>
              <strong>
                {member.firstName} {member.lastName}
              </strong>
              <span>{member.id}</span>
              <StatusBadge status={member.status} />
            </div>
          </div>
          <button className="button button-primary button-full" onClick={() => navigate("profile")}>
            View my profile <Icon name="arrow" size={17} />
          </button>
        </article>
        <article className="content-card member-actions-card">
          <div className="card-header">
            <div>
              <h2>What would you like to do?</h2>
              <p>Private member actions</p>
            </div>
          </div>
          <button onClick={() => navigate("churches")}>
            <span>
              <Icon name="church" />
            </span>
            <div>
              <strong>Browse churches</strong>
              <small>View public church locations</small>
            </div>
            <Icon name="chevron" size={17} />
          </button>
          <button onClick={() => navigate("transfers")}>
            <span>
              <Icon name="transfer" />
            </span>
            <div>
              <strong>My transfer requests</strong>
              <small>View only your own request status</small>
            </div>
            <Icon name="chevron" size={17} />
          </button>
          <button onClick={() => navigate("settings")}>
            <span>
              <Icon name="settings" />
            </span>
            <div>
              <strong>Privacy settings</strong>
              <small>Review your demo access</small>
            </div>
            <Icon name="chevron" size={17} />
          </button>
        </article>
      </section>
    </>
  );
}

function AccessRestricted({ onReturn }: { onReturn: () => void }) {
  return (
    <section className="restricted-card">
      <div className="restricted-icon">
        <Icon name="lock" size={30} />
      </div>
      <p className="eyebrow">Private membership data</p>
      <h1>Access Restricted</h1>
      <p>You do not have permission to view this information.</p>
      <button className="button button-primary" onClick={onReturn}>
        Return to Dashboard
      </button>
    </section>
  );
}

function SettingsScreen({
  role,
  adminScope,
  onLogout,
}: {
  role: Role;
  adminScope: AdminScope;
  onLogout: () => void;
}) {
  return (
    <>
      <PageHeader
        title="Settings"
        description="Review your current prototype access and privacy information."
      />
      <section className="settings-grid">
        <article className="content-card settings-card">
          <div className="section-title">
            <span>
              <Icon name="lock" />
            </span>
            <div>
              <h2>Privacy & access</h2>
              <p>Least-privilege demo permissions</p>
            </div>
          </div>
          <dl>
            <div>
              <dt>Current access</dt>
              <dd>{role === "Member" ? "Normal Member" : adminScope}</dd>
            </div>
            <div>
              <dt>Data visibility</dt>
              <dd>
                {role === "Member"
                  ? "Your own personal record only"
                  : adminScope === "National Administrator"
                    ? "All fictional UK membership records"
                    : adminScope === "Regional Administrator"
                      ? "Borough Region fictional records only"
                      : "Clapham church fictional records only"}
              </dd>
            </div>
          </dl>
          <div className="security-callout">
            <strong>Prototype security notice</strong>
            <p>
              This demonstration uses fictional local data and client-side restrictions. A
              production service must enforce authentication, permissions, secure database rules,
              and audit logs on the server.
            </p>
          </div>
          <button className="button button-secondary" onClick={onLogout}>
            <Icon name="logout" size={17} /> Sign out
          </button>
        </article>
      </section>
    </>
  );
}

function MembersDirectory({
  members,
  onAdd,
  viewMember,
  role,
  availableChurches = churches,
}: {
  members: Member[];
  onAdd: () => void;
  viewMember: (id: string) => void;
  role: Role;
  availableChurches?: Church[];
}) {
  const [query, setQuery] = useState("");
  const [church, setChurch] = useState("All churches");
  const filtered = members.filter(
    (member) =>
      `${member.firstName} ${member.lastName}`.toLowerCase().includes(query.toLowerCase()) &&
      (church === "All churches" || member.churchId === church),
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
          {availableChurches.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
            </option>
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
  onTransfer,
  permittedChurches = churches,
  allChurches = churches,
}: {
  member: Member;
  role: Role;
  onSave: (member: Member) => void;
  onBack: () => void;
  onTransfer: (toChurch: string, reason: string) => void;
  permittedChurches?: typeof churches;
  allChurches?: Church[];
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(member);
  const [saved, setSaved] = useState(false);
  const [transferOpen, setTransferOpen] = useState(false);
  const [transferChurch, setTransferChurch] = useState("");
  const [transferReason, setTransferReason] = useState("");
  const [transferSuccess, setTransferSuccess] = useState(false);

  function save() {
    onSave(draft);
    setEditing(false);
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2400);
  }

  return (
    <>
      <button className="back-link" onClick={onBack}>
        <Icon name="back" size={18} /> {role === "Admin" ? "Back to members" : "Back to dashboard"}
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
        {!editing && (
          <div className="profile-actions">
            <button className="button button-secondary" onClick={() => setTransferOpen(true)}>
              <Icon name="transfer" size={17} /> Request Church Transfer
            </button>
            <button className="button button-secondary" onClick={() => setEditing(true)}>
              <Icon name="edit" size={17} /> Edit profile
            </button>
          </div>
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
              {editing && role === "Admin" ? (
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
          {editing && role === "Admin" ? (
            <select
              value={draft.churchId ?? ""}
              onChange={(e) => {
                const selected = permittedChurches.find((item) => item.id === e.target.value)!;
                setDraft({
                  ...draft,
                  churchId: selected.id,
                  church: selected.name,
                  regionId: selected.regionId,
                  region: selected.region,
                });
              }}
            >
              {!draft.churchId && <option value="">Select a listed church</option>}
              {permittedChurches.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
          ) : (
            <div className="assigned-church">
              <div className="church-mini">
                <Icon name="church" />
              </div>
              <div>
                <strong>{draft.church}</strong>
                <span>{draft.region}</span>
              </div>
            </div>
          )}
        </div>
        {draft.transferHistory?.length ? (
          <div className="content-card profile-section profile-history">
            <div className="section-title">
              <span>
                <Icon name="transfer" />
              </span>
              <div>
                <h2>Church transfer history</h2>
                <p>Previous approved membership moves</p>
              </div>
            </div>
            {draft.transferHistory.map((item, index) => (
              <div className="history-row" key={`${item.date}-${index}`}>
                <span>{formatDate(item.date)}</span>
                <strong>
                  {item.fromChurch} <Icon name="arrow" size={14} /> {item.toChurch}
                </strong>
              </div>
            ))}
          </div>
        ) : null}
      </section>
      {transferOpen && (
        <div className="modal-backdrop" role="presentation">
          <section
            className="modal-card"
            role="dialog"
            aria-modal="true"
            aria-labelledby="transfer-title"
          >
            {transferSuccess ? (
              <div className="transfer-success">
                <div className="success-icon">
                  <Icon name="check" size={30} />
                </div>
                <h2 id="transfer-title">Transfer Request Submitted Successfully</h2>
                <p>An authorised administrator will review the request.</p>
                <button
                  className="button button-primary button-full"
                  onClick={() => {
                    setTransferOpen(false);
                    setTransferSuccess(false);
                  }}
                >
                  Done
                </button>
              </div>
            ) : (
              <>
                <div className="modal-heading">
                  <div>
                    <p className="eyebrow">Church transfer</p>
                    <h2 id="transfer-title">Request a new church</h2>
                  </div>
                  <button className="close-modal" onClick={() => setTransferOpen(false)}>
                    ×
                  </button>
                </div>
                <div className="transfer-form">
                  <Field label="Current church">
                    <input value={member.church} disabled />
                  </Field>
                  <Field label="New church" required>
                    <>
                      <input
                        list="church-options"
                        value={transferChurch}
                        onChange={(event) => setTransferChurch(event.target.value)}
                        placeholder="Search for a church..."
                      />
                      <datalist id="church-options">
                        {allChurches
                          .filter((item) => item.name !== member.church)
                          .map((item) => (
                            <option key={item.name} value={item.name}>
                              {item.region}
                            </option>
                          ))}
                      </datalist>
                    </>
                  </Field>
                  <Field label="Reason for transfer (optional)">
                    <textarea
                      value={transferReason}
                      onChange={(event) => setTransferReason(event.target.value)}
                      placeholder="Tell the administrator why you are moving..."
                    />
                  </Field>
                  <div className="modal-actions">
                    <button className="button button-ghost" onClick={() => setTransferOpen(false)}>
                      Cancel
                    </button>
                    <button
                      className="button button-primary"
                      disabled={!allChurches.some((item) => item.name === transferChurch)}
                      onClick={() => {
                        onTransfer(transferChurch, transferReason);
                        setTransferSuccess(true);
                      }}
                    >
                      Submit request
                    </button>
                  </div>
                </div>
              </>
            )}
          </section>
        </div>
      )}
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
  availableChurches = churches,
  role,
  onSaveChurch,
  canManageChurches,
}: {
  members: Member[];
  viewMember: (id: string) => void;
  availableChurches?: typeof churches;
  role: Role;
  onSaveChurch: (church: Church) => string | null;
  canManageChurches: boolean;
}) {
  const [selected, setSelected] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [regionFilter, setRegionFilter] = useState("All regions");
  const [editor, setEditor] = useState<Church | null>(null);
  const [editorError, setEditorError] = useState("");
  const filteredChurches = availableChurches.filter(
    (church) =>
      church.name.toLowerCase().includes(query.toLowerCase()) &&
      (regionFilter === "All regions" || church.regionId === regionFilter),
  );
  const grouped = useMemo(
    () =>
      regions
        .filter((region) => filteredChurches.some((church) => church.regionId === region.id))
        .map((region) => ({
          region,
          churches: filteredChurches.filter((church) => church.regionId === region.id),
        })),
    [filteredChurches],
  );
  const selectedChurch = availableChurches.find((church) => church.id === selected);
  const selectedMembers = selected ? members.filter((member) => member.churchId === selected) : [];

  function openNewChurch() {
    const region = regions[0];
    setEditor({
      id: `CH-CUSTOM-${Date.now()}`,
      name: "Deeper Life Bible Church ",
      location: "",
      regionId: region.id,
      region: region.name,
      verification: "Pending Verification",
    });
    setEditorError("");
  }

  function saveEditor() {
    if (!editor) return;
    const location = editor.location.trim();
    if (!location) {
      setEditorError("Enter a church location");
      return;
    }
    const region = regions.find((item) => item.id === editor.regionId)!;
    const next = {
      ...editor,
      location,
      name: `Deeper Life Bible Church ${location}`,
      region: region.name,
      verification:
        region.verification === "Pending Verification"
          ? "Pending Verification"
          : editor.verification,
    };
    const error = onSaveChurch(next);
    if (error) {
      setEditorError(error);
      return;
    }
    setEditor(null);
  }

  return (
    <>
      <PageHeader
        title="Church directory"
        description="Working UK directory based on currently available church information."
        action={
          canManageChurches ? (
            <button className="button button-primary" onClick={openNewChurch}>
              <Icon name="plus" size={17} /> Add church
            </button>
          ) : undefined
        }
      />
      <section className="church-summary">
        <div>
          <span>
            <Icon name="church" />
          </span>
          <div>
            <strong>{availableChurches.length}</strong>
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
      <section className="directory-tools church-directory-tools">
        <label className="search-box">
          <Icon name="search" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search church locations..."
          />
        </label>
        <select
          value={regionFilter}
          onChange={(event) => setRegionFilter(event.target.value)}
          aria-label="Filter churches by region"
        >
          <option value="All regions">All regions</option>
          {regions
            .filter((region) => availableChurches.some((church) => church.regionId === region.id))
            .map((region) => (
              <option key={region.id} value={region.id}>
                {region.name}
              </option>
            ))}
        </select>
      </section>
      {grouped.map((group) => (
        <section className="region-section" key={group.region.id}>
          <div className="region-heading">
            <h2>{group.region.name}</h2>
            <span>
              {group.churches.length} {group.churches.length === 1 ? "church" : "churches"}
            </span>
            {group.region.verification === "Pending Verification" && (
              <span className="verification-badge">Pending Verification</span>
            )}
          </div>
          <div className="church-grid">
            {group.churches.map((church) => {
              const count = members.filter((member) => member.churchId === church.id).length;
              return (
                <button
                  key={church.id}
                  className={`church-card ${selected === church.id ? "selected" : ""}`}
                  onClick={() => setSelected(selected === church.id ? null : church.id)}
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
                    {role === "Admin" ? (
                      <div>
                        <strong>{count}</strong>
                        <span>registered {count === 1 ? "member" : "members"}</span>
                      </div>
                    ) : (
                      <div className="public-church-label">Public church location</div>
                    )}
                    {church.verification === "Pending Verification" && (
                      <span className="verification-badge">Pending Verification</span>
                    )}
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
      {selectedChurch && (
        <section className="selected-church-panel">
          <div className="card-header">
            <div>
              <p className="eyebrow">Selected church</p>
              <h2>{selectedChurch.name}</h2>
              <p>
                {role === "Admin"
                  ? `${selectedMembers.length} registered ${selectedMembers.length === 1 ? "member" : "members"}`
                  : `${selectedChurch.region} · ${selectedChurch.location}`}
              </p>
            </div>
            <div className="selected-church-actions">
              {canManageChurches && (
                <button
                  className="button button-secondary"
                  onClick={() => {
                    setEditor(selectedChurch);
                    setEditorError("");
                  }}
                >
                  <Icon name="edit" size={16} /> Edit church
                </button>
              )}
              <button className="button button-ghost" onClick={() => setSelected(null)}>
                Close
              </button>
            </div>
          </div>
          {role === "Admin" && (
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
          )}
        </section>
      )}
      {editor && (
        <div className="modal-backdrop" role="presentation">
          <section className="modal-card" role="dialog" aria-modal="true">
            <div className="modal-heading">
              <div>
                <p className="eyebrow">Church administration</p>
                <h2>
                  {availableChurches.some((item) => item.id === editor.id)
                    ? "Edit church"
                    : "Add church"}
                </h2>
              </div>
              <button className="close-modal" onClick={() => setEditor(null)}>
                ×
              </button>
            </div>
            <div className="transfer-form">
              <Field label="Church location" required error={editorError}>
                <input
                  value={editor.location}
                  onChange={(event) => {
                    setEditor({ ...editor, location: event.target.value });
                    setEditorError("");
                  }}
                  placeholder="e.g. Reading"
                />
              </Field>
              <Field label="Assigned region" required>
                <select
                  value={editor.regionId}
                  onChange={(event) => {
                    const region = regions.find((item) => item.id === event.target.value)!;
                    setEditor({ ...editor, regionId: region.id, region: region.name });
                  }}
                >
                  {regions.map((region) => (
                    <option key={region.id} value={region.id}>
                      {region.name}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Verification status">
                <select
                  value={editor.verification}
                  onChange={(event) =>
                    setEditor({
                      ...editor,
                      verification: event.target.value as VerificationStatus,
                    })
                  }
                >
                  <option>Verified</option>
                  <option>Pending Verification</option>
                </select>
              </Field>
              <div className="modal-actions">
                <button className="button button-ghost" onClick={() => setEditor(null)}>
                  Cancel
                </button>
                <button className="button button-primary" onClick={saveEditor}>
                  Save church
                </button>
              </div>
            </div>
          </section>
        </div>
      )}
    </>
  );
}

function ReportsDashboard({
  members,
  scope,
  churchData,
}: {
  members: Member[];
  scope: AdminScope;
  churchData: Church[];
}) {
  const [region, setRegion] = useState("All regions");
  const [church, setChurch] = useState("All churches");
  const [dateRange, setDateRange] = useState("All time");
  const availableRegions = regions.filter((item) =>
    churchData.some((church) => church.regionId === item.id),
  );
  const availableChurches = churchData.filter(
    (item) => region === "All regions" || item.regionId === region,
  );
  const latestDate = members.reduce(
    (latest, member) => (member.joined > latest ? member.joined : latest),
    "",
  );
  const latest = latestDate ? new Date(`${latestDate}T12:00:00`) : new Date();
  const cutoff = new Date(latest);
  if (dateRange === "Last 3 months") cutoff.setMonth(cutoff.getMonth() - 2, 1);
  if (dateRange === "Last 6 months") cutoff.setMonth(cutoff.getMonth() - 5, 1);
  const filtered = members.filter((member) => {
    const inRegion = region === "All regions" || member.regionId === region;
    const inChurch = church === "All churches" || member.churchId === church;
    const inDate = dateRange === "All time" || new Date(`${member.joined}T12:00:00`) >= cutoff;
    return inRegion && inChurch && inDate;
  });
  const active = filtered.filter((member) => member.status === "Active").length;
  const latestMonth = latestDate.slice(0, 7);
  const newThisMonth = filtered.filter((member) => member.joined.startsWith(latestMonth)).length;
  const churchCount = church === "All churches" ? availableChurches.length : 1;
  const monthly = [...new Set(filtered.map((member) => member.joined.slice(0, 7)))]
    .sort()
    .map((month) => ({
      month,
      count: filtered.filter((member) => member.joined.slice(0, 7) <= month).length,
    }));
  const maxGrowth = Math.max(...monthly.map((item) => item.count), 1);
  const linePoints = monthly
    .map((item, index) => {
      const x = monthly.length === 1 ? 20 : 20 + (index / (monthly.length - 1)) * 360;
      const y = 145 - (item.count / maxGrowth) * 115;
      return `${x},${y}`;
    })
    .join(" ");
  const regionData = availableRegions.map((item) => ({
    name: item.name,
    count: filtered.filter((member) => member.regionId === item.id).length,
  }));
  const maxRegion = Math.max(...regionData.map((item) => item.count), 1);
  const statusData = (["Active", "Pending", "Inactive"] as Status[]).map((status) => ({
    status,
    count: filtered.filter((member) => member.status === status).length,
  }));
  const total = Math.max(filtered.length, 1);
  const activeAngle = (statusData[0].count / total) * 360;
  const pendingAngle = activeAngle + (statusData[1].count / total) * 360;

  function downloadCsv() {
    const header = [
      "Membership ID",
      "First Name",
      "Last Name",
      "Region",
      "Church",
      "Status",
      "Joined",
    ];
    const rows = filtered.map((member) => [
      member.id,
      member.firstName,
      member.lastName,
      member.region,
      member.church,
      member.status,
      member.joined,
    ]);
    const csv = [header, ...rows]
      .map((row) => row.map((value) => `"${String(value).replaceAll('"', '""')}"`).join(","))
      .join("\n");
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    link.download = "deeper-life-members-report.csv";
    link.click();
    URL.revokeObjectURL(link.href);
  }

  return (
    <>
      <PageHeader
        title="Analytics & reporting"
        description={`${scope} · Statistics reflect your current access permissions.`}
        action={
          <button className="button button-primary" onClick={downloadCsv}>
            <Icon name="download" size={17} /> Download CSV
          </button>
        }
      />
      <section className="report-filters">
        <Field label="Region">
          <select
            value={region}
            onChange={(event) => {
              setRegion(event.target.value);
              setChurch("All churches");
            }}
          >
            <option>All regions</option>
            {availableRegions.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Church">
          <select value={church} onChange={(event) => setChurch(event.target.value)}>
            <option>All churches</option>
            {availableChurches.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Date range">
          <select value={dateRange} onChange={(event) => setDateRange(event.target.value)}>
            <option>All time</option>
            <option>Last 3 months</option>
            <option>Last 6 months</option>
          </select>
        </Field>
      </section>
      <section className="stats-grid report-stats">
        {[
          {
            label: "Total registered members",
            value: filtered.length,
            icon: "members",
            tone: "blue",
          },
          { label: "Active members", value: active, icon: "check", tone: "green" },
          { label: "New members this month", value: newThisMonth, icon: "plus", tone: "gold" },
          { label: "Total churches", value: churchCount, icon: "church", tone: "purple" },
        ].map((item) => (
          <article className="stat-card" key={item.label}>
            <div className={`stat-icon ${item.tone}`}>
              <Icon name={item.icon} />
            </div>
            <div>
              <span>{item.label}</span>
              <strong>{item.value}</strong>
              <small>Current filtered view</small>
            </div>
          </article>
        ))}
      </section>
      <section className="charts-grid">
        <article className="content-card chart-card growth-chart">
          <div className="card-header">
            <div>
              <h2>Membership growth over time</h2>
              <p>Cumulative registrations</p>
            </div>
          </div>
          {monthly.length ? (
            <div className="line-chart">
              <svg viewBox="0 0 400 170" role="img" aria-label="Membership growth line chart">
                <path d="M20 30H380M20 68H380M20 106H380M20 145H380" className="chart-grid-line" />
                <polyline points={linePoints} className="chart-line" />
                {monthly.map((item, index) => {
                  const x = monthly.length === 1 ? 20 : 20 + (index / (monthly.length - 1)) * 360;
                  const y = 145 - (item.count / maxGrowth) * 115;
                  return <circle key={item.month} cx={x} cy={y} r="4" className="chart-dot" />;
                })}
              </svg>
              <div className="chart-axis">
                <span>{monthly[0]?.month}</span>
                <span>{monthly.at(-1)?.month}</span>
              </div>
            </div>
          ) : (
            <ChartEmpty />
          )}
        </article>
        <article className="content-card chart-card">
          <div className="card-header">
            <div>
              <h2>Members by region</h2>
              <p>Registered members in your scope</p>
            </div>
          </div>
          <div className="bar-chart">
            {regionData.map((item) => (
              <div className="bar-row" key={item.name}>
                <span>{item.name}</span>
                <div>
                  <i style={{ width: `${(item.count / maxRegion) * 100}%` }} />
                </div>
                <strong>{item.count}</strong>
              </div>
            ))}
          </div>
        </article>
        <article className="content-card chart-card">
          <div className="card-header">
            <div>
              <h2>Membership status</h2>
              <p>Current record status</p>
            </div>
          </div>
          <div className="donut-layout">
            <div
              className="donut-chart"
              style={{
                background: `conic-gradient(#2d8260 0 ${activeAngle}deg, #d5a547 ${activeAngle}deg ${pendingAngle}deg, #a8b1ba ${pendingAngle}deg 360deg)`,
              }}
            >
              <div>
                <strong>{filtered.length}</strong>
                <span>Total</span>
              </div>
            </div>
            <div className="chart-legend">
              {statusData.map((item) => (
                <div key={item.status}>
                  <i className={`legend-${item.status.toLowerCase()}`} />
                  <span>{item.status}</span>
                  <strong>{item.count}</strong>
                </div>
              ))}
            </div>
          </div>
        </article>
      </section>
    </>
  );
}

function ChartEmpty() {
  return (
    <div className="chart-empty">
      <Icon name="reports" />
      <span>No data for these filters</span>
    </div>
  );
}

function RegionsManagement({
  members,
  scope,
  viewMember,
  churchData,
}: {
  members: Member[];
  scope: AdminScope;
  viewMember: (id: string) => void;
  churchData: Church[];
}) {
  const allowedRegions = regions.filter((region) =>
    churchData.some((church) => church.regionId === region.id),
  );
  const [selectedRegion, setSelectedRegion] = useState(allowedRegions[0]?.id ?? "");
  const selectedRegionData = regions.find((region) => region.id === selectedRegion);
  const regionChurches = churchData.filter((church) => church.regionId === selectedRegion);
  const regionMembers = members.filter((member) => member.regionId === selectedRegion);

  return (
    <>
      <PageHeader
        title="Regional administration"
        description="Deeper Life UK → Regions → Local Churches → Members"
      />
      <div className="permission-banner">
        <Icon name="regions" />
        <div>
          <strong>{scope}</strong>
          <span>
            {scope === "National Administrator"
              ? "You can view all UK regions, churches and national statistics."
              : scope === "Regional Administrator"
                ? "Prototype assignment: Borough Region."
                : "Prototype assignment: Deeper Life Bible Church Clapham."}
          </span>
        </div>
      </div>
      <section className="regions-grid">
        {allowedRegions.map((region) => {
          const regionMemberCount = members.filter(
            (member) => member.regionId === region.id,
          ).length;
          const regionChurchCount = churchData.filter(
            (church) => church.regionId === region.id,
          ).length;
          return (
            <article
              className={`region-card ${selectedRegion === region.id ? "selected" : ""}`}
              key={region.id}
            >
              <div className="region-card-icon">
                <Icon name="regions" />
              </div>
              <h2>{region.name}</h2>
              {region.verification === "Pending Verification" && (
                <span className="verification-badge">Pending Verification</span>
              )}
              <div className="region-card-stats">
                <span>
                  <strong>{regionChurchCount}</strong> Churches
                </span>
                <span>
                  <strong>{regionMemberCount}</strong> Members
                </span>
              </div>
              <button
                className="button button-secondary button-full"
                onClick={() => setSelectedRegion(region.id)}
              >
                View Churches <Icon name="arrow" size={16} />
              </button>
            </article>
          );
        })}
      </section>
      {selectedRegion && (
        <section className="region-detail">
          <div className="region-detail-header">
            <div>
              <p className="eyebrow">Selected region</p>
              <h2>{selectedRegionData?.name}</h2>
              <p>
                {regionChurches.length} churches · {regionMembers.length} registered members ·{" "}
                {regionMembers.filter((member) => member.status === "Active").length} active
              </p>
              {selectedRegionData?.headquarters && (
                <p className="region-headquarters">
                  Regional Headquarters: {selectedRegionData.headquarters}
                </p>
              )}
              {selectedRegionData?.note && (
                <p className="region-headquarters">{selectedRegionData.note}</p>
              )}
            </div>
          </div>
          <div className="regional-church-list">
            {regionChurches.map((church) => {
              const churchMembers = members.filter((member) => member.churchId === church.id);
              return (
                <article key={church.id}>
                  <div className="regional-church-heading">
                    <span>
                      <Icon name="church" />
                    </span>
                    <div>
                      <h3>{church.name}</h3>
                      <p>{church.location}</p>
                    </div>
                    <strong>{churchMembers.length} members</strong>
                  </div>
                  {church.verification === "Pending Verification" && (
                    <span className="verification-badge regional-verification">
                      Pending Verification
                    </span>
                  )}
                  <div className="regional-member-chips">
                    {churchMembers.map((member) => (
                      <button key={member.id} onClick={() => viewMember(member.id)}>
                        <Avatar member={member} size="sm" />
                        <span>
                          {member.firstName} {member.lastName}
                        </span>
                        <StatusBadge status={member.status} />
                      </button>
                    ))}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}
    </>
  );
}

function TransfersManagement({
  transfers,
  members,
  role,
  onUpdate,
  viewMember,
}: {
  transfers: TransferRecord[];
  members: Member[];
  role: Role;
  onUpdate: (transfer: TransferRecord, status: TransferStatus) => void;
  viewMember: (id: string) => void;
}) {
  const [filter, setFilter] = useState<TransferStatus | "All">("Pending");
  const visible = transfers.filter((transfer) => filter === "All" || transfer.status === filter);

  return (
    <>
      <PageHeader
        title="Church transfers"
        description={
          role === "Admin"
            ? "Review and process member transfer requests within your access scope."
            : "Track your church transfer requests."
        }
      />
      <section className="transfer-summary">
        {(["Pending", "Approved", "Rejected", "Completed"] as TransferStatus[]).map((status) => (
          <button
            key={status}
            className={filter === status ? "active" : ""}
            onClick={() => setFilter(status)}
          >
            <strong>{transfers.filter((transfer) => transfer.status === status).length}</strong>
            <span>{status}</span>
          </button>
        ))}
      </section>
      <div className="transfer-toolbar">
        <p>
          Showing <strong>{visible.length}</strong> {filter.toLowerCase()} request
          {visible.length === 1 ? "" : "s"}
        </p>
        <button className="text-button" onClick={() => setFilter("All")}>
          View all transfers
        </button>
      </div>
      <section className="transfers-list">
        {visible.map((transfer) => {
          const member = members.find((item) => item.id === transfer.memberId);
          if (!member) return null;
          return (
            <article className="transfer-card" key={transfer.id}>
              <div className="transfer-member">
                <Avatar member={member} />
                <div>
                  <button onClick={() => viewMember(member.id)}>
                    {member.firstName} {member.lastName}
                  </button>
                  <span>
                    {member.id} · Requested {formatDate(transfer.requestedAt)}
                  </span>
                </div>
                <span className={`transfer-status transfer-${transfer.status.toLowerCase()}`}>
                  {transfer.status}
                </span>
              </div>
              <div className="transfer-route">
                <div>
                  <span>Current church</span>
                  <strong>{transfer.fromChurch}</strong>
                </div>
                <span className="transfer-arrow">
                  <Icon name="arrow" />
                </span>
                <div>
                  <span>New church</span>
                  <strong>{transfer.toChurch}</strong>
                </div>
              </div>
              {transfer.reason && (
                <p className="transfer-reason">
                  <strong>Reason:</strong> {transfer.reason}
                </p>
              )}
              {role === "Admin" && transfer.status === "Pending" && (
                <div className="transfer-actions">
                  <button
                    className="button button-secondary reject-button"
                    onClick={() => onUpdate(transfer, "Rejected")}
                  >
                    Reject request
                  </button>
                  <button
                    className="button button-primary"
                    onClick={() => onUpdate(transfer, "Approved")}
                  >
                    <Icon name="check" size={17} /> Approve request
                  </button>
                </div>
              )}
              {role === "Admin" && transfer.status === "Approved" && (
                <div className="transfer-actions">
                  <button
                    className="button button-primary"
                    onClick={() => onUpdate(transfer, "Completed")}
                  >
                    Mark transfer completed
                  </button>
                </div>
              )}
            </article>
          );
        })}
        {!visible.length && (
          <div className="empty-state">
            <Icon name="transfer" size={30} />
            <h2>No {filter.toLowerCase()} transfers</h2>
            <p>Transfer requests will appear here when available.</p>
          </div>
        )}
      </section>
    </>
  );
}

function AppShell({
  screen,
  navigate,
  role,
  setRole,
  adminScope,
  setAdminScope,
  onLogout,
  children,
}: {
  screen: Screen;
  navigate: (screen: Screen) => void;
  role: Role;
  setRole: (role: Role) => void;
  adminScope: AdminScope;
  setAdminScope: (scope: AdminScope) => void;
  onLogout: () => void;
  children: ReactNode;
}) {
  const [moreOpen, setMoreOpen] = useState(false);
  const primaryNav =
    role === "Member"
      ? [
          { screen: "dashboard" as Screen, label: "Home", icon: "home" },
          { screen: "profile" as Screen, label: "My Profile", icon: "profile" },
          { screen: "churches" as Screen, label: "Churches", icon: "church" },
          { screen: "settings" as Screen, label: "Settings", icon: "settings" },
        ]
      : [
          { screen: "dashboard" as Screen, label: "Dashboard", icon: "home" },
          { screen: "members" as Screen, label: "Members", icon: "members" },
          { screen: "churches" as Screen, label: "Churches", icon: "church" },
          { screen: "settings" as Screen, label: "Settings", icon: "settings" },
        ];
  const additionalNav =
    role === "Admin"
      ? [
          { screen: "reports" as Screen, label: "Reports", icon: "reports" },
          ...(adminScope !== "Local Church Administrator"
            ? [{ screen: "regions" as Screen, label: "Regions", icon: "regions" }]
            : []),
          { screen: "transfers" as Screen, label: "Transfers", icon: "transfer" },
        ]
      : [];
  const desktopNav =
    role === "Admin" ? [...primaryNav.slice(0, 3), ...additionalNav, primaryNav[3]] : primaryNav;
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Logo />
        <div className="sidebar-label">Workspace</div>
        <nav>
          {desktopNav.map((item) => (
            <button
              key={item.screen}
              className={screen === item.screen ? "active" : ""}
              onClick={() => {
                navigate(item.screen);
                setMoreOpen(false);
              }}
            >
              <Icon name={item.icon} />
              <span>{item.label}</span>
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="role-card">
            <span>Demo Mode Only</span>
            <RoleSwitch role={role} setRole={setRole} />
            {role === "Admin" && <AdminScopeSelect value={adminScope} onChange={setAdminScope} />}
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
            <button className="mini-avatar" onClick={() => navigate("settings")}>
              GA
            </button>
          </div>
        </header>
        <main className="app-content">{children}</main>
        {role === "Admin" && moreOpen && (
          <div className="more-menu">
            <div className="more-menu-heading">
              <strong>More</strong>
              <button onClick={() => setMoreOpen(false)}>×</button>
            </div>
            {role === "Admin" && <AdminScopeSelect value={adminScope} onChange={setAdminScope} />}
            <div className="more-links">
              {additionalNav.map((item) => (
                <button
                  key={item.screen}
                  className={screen === item.screen ? "active" : ""}
                  onClick={() => {
                    navigate(item.screen);
                    setMoreOpen(false);
                  }}
                >
                  <span>
                    <Icon name={item.icon} />
                  </span>
                  <div>
                    <strong>{item.label}</strong>
                    <small>
                      {item.screen === "reports"
                        ? "View analytics and export data"
                        : item.screen === "regions"
                          ? "Manage regions and churches"
                          : "Review church transfer requests"}
                    </small>
                  </div>
                  <Icon name="chevron" size={17} />
                </button>
              ))}
            </div>
            <button
              className="mobile-logout"
              onClick={() => {
                setMoreOpen(false);
                onLogout();
              }}
            >
              <Icon name="logout" size={18} /> Sign out
            </button>
          </div>
        )}
        <nav className={`bottom-nav ${role === "Member" ? "member-nav" : ""}`}>
          {primaryNav.map((item) => (
            <button
              key={item.screen}
              className={screen === item.screen ? "active" : ""}
              onClick={() => navigate(item.screen)}
            >
              <Icon name={item.icon} />
              <span>{item.label}</span>
            </button>
          ))}
          {role === "Admin" && (
            <button
              className={
                additionalNav.some((item) => item.screen === screen) || moreOpen ? "active" : ""
              }
              onClick={() => setMoreOpen(!moreOpen)}
            >
              <Icon name="more" />
              <span>More</span>
            </button>
          )}
        </nav>
      </div>
    </div>
  );
}

function normaliseMemberChurch(member: Member, directory: Church[]): Member {
  const linked = member.churchId
    ? directory.find((church) => church.id === member.churchId)
    : undefined;
  if (linked) {
    return {
      ...member,
      church: linked.name,
      region: linked.region,
      churchId: linked.id,
      regionId: linked.regionId,
    };
  }
  const legacyLocation = member.church
    .replace(/^Deeper Life Bible Church /i, "")
    .replace(/ Church$/i, "")
    .replace(/^London Central$/i, "Clapham")
    .replace(/^Birmingham Central$/i, "Birmingham");
  const match = directory.find(
    (church) => church.location.toLowerCase() === legacyLocation.toLowerCase(),
  );
  return match
    ? {
        ...member,
        church: match.name,
        region: match.region,
        churchId: match.id,
        regionId: match.regionId,
      }
    : member;
}

export default function App() {
  const [churchDirectory, setChurchDirectory] = useState<Church[]>(() => {
    try {
      const saved = localStorage.getItem("dlc-churches-v2");
      return saved ? JSON.parse(saved) : churches;
    } catch {
      return churches;
    }
  });
  const [members, setMembers] = useState<Member[]>(() => {
    try {
      const saved = localStorage.getItem("dlc-members");
      const records: Member[] = saved ? JSON.parse(saved) : initialMembers;
      return records.map((member) => normaliseMemberChurch(member, churchDirectory));
    } catch {
      return initialMembers.map((member) => normaliseMemberChurch(member, churchDirectory));
    }
  });
  const [screen, setScreen] = useState<Screen>("login");
  const [returnScreen, setReturnScreen] = useState<Screen>("dashboard");
  const [role, setRole] = useState<Role>("Admin");
  const [adminScope, setAdminScope] = useState<AdminScope>("National Administrator");
  const [transfers, setTransfers] = useState<TransferRecord[]>(() => {
    try {
      const saved = localStorage.getItem("dlc-transfers");
      return saved ? JSON.parse(saved) : initialTransfers;
    } catch {
      return initialTransfers;
    }
  });
  const [selectedMemberId, setSelectedMemberId] = useState(initialMembers[0].id);
  const [currentMemberId, setCurrentMemberId] = useState(initialMembers[0].id);
  const [authenticated, setAuthenticated] = useState(false);

  function persist(next: Member[]) {
    setMembers(next);
    try {
      localStorage.setItem("dlc-members", JSON.stringify(next));
    } catch {
      /* State remains functional without storage. */
    }
  }

  function persistChurches(next: Church[]) {
    setChurchDirectory(next);
    try {
      localStorage.setItem("dlc-churches-v2", JSON.stringify(next));
    } catch {
      /* State remains functional without storage. */
    }
  }

  function saveChurch(church: Church) {
    if (role !== "Admin" || adminScope !== "National Administrator")
      return "You do not have permission to manage church records";
    const duplicate = churchDirectory.find(
      (item) =>
        item.id !== church.id &&
        item.location.trim().toLowerCase() === church.location.trim().toLowerCase(),
    );
    if (duplicate) return "A church with this location already exists";
    const exists = churchDirectory.some((item) => item.id === church.id);
    const next = exists
      ? churchDirectory.map((item) => (item.id === church.id ? church : item))
      : [...churchDirectory, church];
    persistChurches(next);
    persist(
      members.map((member) =>
        member.churchId === church.id
          ? {
              ...member,
              church: church.name,
              region: church.region,
              regionId: church.regionId,
            }
          : member,
      ),
    );
    return null;
  }

  function persistTransfers(next: TransferRecord[]) {
    setTransfers(next);
    try {
      localStorage.setItem("dlc-transfers", JSON.stringify(next));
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
    setCurrentMemberId(member.id);
    setAuthenticated(true);
    setReturnScreen("profile");
  }

  function closeRegistration() {
    if (!authenticated) setAuthenticated(true);
    setScreen(returnScreen === "register" ? "dashboard" : returnScreen);
  }

  function viewMember(id: string) {
    if (role === "Member" && id !== currentMemberId) {
      setSelectedMemberId(currentMemberId);
      setScreen("restricted");
      return;
    }
    if (role === "Admin" && !scopedMemberIds.has(id)) {
      setScreen("restricted");
      return;
    }
    setSelectedMemberId(id);
    setReturnScreen(screen);
    setScreen("profile");
  }

  function navigate(next: Screen) {
    if (
      (role === "Member" && ["members", "reports", "regions"].includes(next)) ||
      (role === "Admin" && adminScope === "Local Church Administrator" && next === "regions")
    ) {
      setScreen("restricted");
      return;
    }
    if (next === "profile")
      setSelectedMemberId(role === "Member" ? currentMemberId : selectedMemberId);
    setScreen(next);
  }

  function changeRole(next: Role) {
    setRole(next);
    setReturnScreen("dashboard");
    if (next === "Member") {
      setSelectedMemberId(currentMemberId);
      if (authenticated) setScreen("dashboard");
    }
  }

  function changeAdminScope(next: AdminScope) {
    setAdminScope(next);
    setSelectedMemberId(currentMemberId);
    setReturnScreen("dashboard");
    if (authenticated) setScreen("dashboard");
  }

  function requestTransfer(member: Member, toChurch: string, reason: string) {
    const destination = churchDirectory.find((church) => church.name === toChurch);
    const next: TransferRecord = {
      id: `TR-${String(Date.now()).slice(-6)}`,
      memberId: member.id,
      fromChurch: member.church,
      toChurch,
      fromChurchId: member.churchId,
      toChurchId: destination?.id,
      reason,
      status: "Pending",
      requestedAt: new Date().toISOString().slice(0, 10),
    };
    persistTransfers([next, ...transfers]);
  }

  function updateTransfer(transfer: TransferRecord, status: TransferStatus) {
    if (role !== "Admin" || !scopedMemberIds.has(transfer.memberId)) {
      setScreen("restricted");
      return;
    }
    persistTransfers(
      transfers.map((item) => (item.id === transfer.id ? { ...item, status } : item)),
    );
    if (status === "Approved") {
      const destination = churchDirectory.find(
        (church) => church.id === transfer.toChurchId || church.name === transfer.toChurch,
      );
      if (!destination) return;
      persist(
        members.map((member) =>
          member.id === transfer.memberId
            ? {
                ...member,
                church: destination.name,
                region: destination.region,
                churchId: destination.id,
                regionId: destination.regionId,
                city: destination.location.split(",")[0],
                transferHistory: [
                  ...(member.transferHistory ?? []),
                  {
                    fromChurch: transfer.fromChurch,
                    toChurch: transfer.toChurch,
                    date: new Date().toISOString().slice(0, 10),
                  },
                ],
              }
            : member,
        ),
      );
    }
  }

  function approveMember(id: string) {
    if (role !== "Admin" || !scopedMemberIds.has(id)) {
      setScreen("restricted");
      return;
    }
    persist(members.map((member) => (member.id === id ? { ...member, status: "Active" } : member)));
  }

  function saveMemberProfile(updated: Member) {
    const canEdit =
      (role === "Member" && updated.id === currentMemberId) ||
      (role === "Admin" && scopedMemberIds.has(updated.id));
    if (!canEdit) {
      setScreen("restricted");
      return;
    }
    persist(members.map((member) => (member.id === updated.id ? updated : member)));
  }

  const ownMember = members.find((member) => member.id === currentMemberId) ?? members[0];
  const selectedMember = members.find((member) => member.id === selectedMemberId) ?? ownMember;
  const scopedMembers =
    role === "Member"
      ? members.filter((member) => member.id === ownMember.id)
      : adminScope === "National Administrator"
        ? members
        : adminScope === "Regional Administrator"
          ? members.filter((member) => member.regionId === "REG-BOROUGH")
          : members.filter((member) => member.churchId === "CH-BOROUGH-01");
  const scopedMemberIds = new Set(scopedMembers.map((member) => member.id));
  const scopedTransfers = transfers.filter((transfer) => scopedMemberIds.has(transfer.memberId));
  const scopedChurches =
    role === "Member"
      ? churchDirectory
      : adminScope === "National Administrator"
        ? churchDirectory
        : adminScope === "Regional Administrator"
          ? churchDirectory.filter((church) => church.regionId === "REG-BOROUGH")
          : churchDirectory.filter((church) => church.id === "CH-BOROUGH-01");
  const accessDenied =
    screen === "restricted" ||
    (role === "Member" && ["members", "reports", "regions"].includes(screen)) ||
    (role === "Member" && screen === "profile" && selectedMember.id !== ownMember.id) ||
    (role === "Admin" && adminScope === "Local Church Administrator" && screen === "regions") ||
    (role === "Admin" && screen === "profile" && !scopedMemberIds.has(selectedMember.id));

  if (screen === "login")
    return (
      <LoginScreen
        role={role}
        setRole={changeRole}
        adminScope={adminScope}
        setAdminScope={changeAdminScope}
        onLogin={() => {
          if (role === "Member") {
            setCurrentMemberId(initialMembers[0].id);
            setSelectedMemberId(initialMembers[0].id);
          }
          setAuthenticated(true);
          setScreen("dashboard");
        }}
        onRegister={() => {
          changeRole("Member");
          openRegistration();
        }}
      />
    );
  if (screen === "register")
    return (
      <RegistrationScreen
        onCancel={closeRegistration}
        onComplete={finishRegistration}
        permittedChurches={authenticated ? scopedChurches : churchDirectory}
      />
    );

  return (
    <AppShell
      screen={screen}
      navigate={navigate}
      role={role}
      setRole={changeRole}
      adminScope={adminScope}
      setAdminScope={changeAdminScope}
      onLogout={() => {
        setAuthenticated(false);
        setScreen("login");
      }}
    >
      {screen === "dashboard" && role === "Admin" && (
        <Dashboard
          members={scopedMembers}
          role={role}
          onAdd={openRegistration}
          navigate={navigate}
          viewMember={viewMember}
          onApprove={approveMember}
        />
      )}
      {screen === "dashboard" && role === "Member" && (
        <MemberHome member={ownMember} navigate={navigate} />
      )}
      {screen === "members" && role === "Admin" && (
        <MembersDirectory
          members={scopedMembers}
          role={role}
          onAdd={openRegistration}
          viewMember={viewMember}
          availableChurches={scopedChurches}
        />
      )}
      {screen === "profile" && !accessDenied && (
        <MemberProfile
          key={selectedMember.id}
          member={selectedMember}
          role={role}
          onBack={() => setScreen(returnScreen === "profile" ? "members" : returnScreen)}
          onSave={saveMemberProfile}
          onTransfer={(toChurch, reason) => requestTransfer(selectedMember, toChurch, reason)}
          permittedChurches={scopedChurches}
          allChurches={churchDirectory}
        />
      )}
      {screen === "churches" && (
        <ChurchDirectory
          members={scopedMembers}
          viewMember={viewMember}
          availableChurches={scopedChurches}
          role={role}
          onSaveChurch={saveChurch}
          canManageChurches={role === "Admin" && adminScope === "National Administrator"}
        />
      )}
      {screen === "reports" && role === "Admin" && (
        <ReportsDashboard members={scopedMembers} scope={adminScope} churchData={scopedChurches} />
      )}
      {screen === "regions" && role === "Admin" && adminScope !== "Local Church Administrator" && (
        <RegionsManagement
          key={adminScope}
          members={scopedMembers}
          scope={adminScope}
          viewMember={viewMember}
          churchData={scopedChurches}
        />
      )}
      {screen === "transfers" && (
        <TransfersManagement
          transfers={scopedTransfers}
          members={members}
          role={role}
          onUpdate={updateTransfer}
          viewMember={viewMember}
        />
      )}
      {screen === "settings" && (
        <SettingsScreen
          role={role}
          adminScope={adminScope}
          onLogout={() => {
            setAuthenticated(false);
            setScreen("login");
          }}
        />
      )}
      {accessDenied && <AccessRestricted onReturn={() => setScreen("dashboard")} />}
    </AppShell>
  );
}
