import fs from 'node:fs';
import path from 'node:path';
import { createClient } from '@supabase/supabase-js';

function loadEnvLocal() {
  const envPath = path.join(process.cwd(), '.env.local');
  if (!fs.existsSync(envPath)) return;

  const content = fs.readFileSync(envPath, 'utf8');

  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();

    if (!line || line.startsWith('#')) continue;

    const eq = line.indexOf('=');

    if (eq === -1) continue;

    const key = line.slice(0, eq).trim();
    let value = line.slice(eq + 1).trim();

    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }

    if (!process.env[key]) {
      process.env[key] = value;
    }
  }
}

loadEnvLocal();

const SUPABASE_URL =
  process.env.NEXT_PUBLIC_SUPABASE_URL;

const SERVICE_ROLE_KEY =
  process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_URL || !SERVICE_ROLE_KEY) {
  console.error('\nMissing .env.local values:');

  console.error(
    'NEXT_PUBLIC_SUPABASE_URL=...'
  );

  console.error(
    'SUPABASE_SERVICE_ROLE_KEY=...\n'
  );

  process.exit(1);
}

const supabase = createClient(
  SUPABASE_URL,
  SERVICE_ROLE_KEY,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  }
);

const DEMO_PASSWORD = 'CampRideDemo@123';

const passengers = [
  'Samiul Islam',
  'Nusrat Jahan',
  'Tanvir Ahmed',
  'Maliha Rahman',
  'Rafi Hasan',
  'Sumaiya Akter',
  'Farhan Hossain',
  'Tanjina Chowdhury',
  'Adnan Karim',
  'Mehjabin Sultana',
  'Sabbir Ahmed',
  'Nabila Islam',
  'Fahim Rahman',
  'Tasnim Jahan',
  'Rakib Hasan',
  'Sharmeen Akter',
  'Abrar Hossain',
  'Muntaha Rahman',
  'Nafis Ahmed',
  'Farzana Islam',
  'Riad Mahmud',
  'Sadia Jahan',
  'Tamim Hasan',
  'Ishrat Nawar',
  'Shafin Ahmed',
  'Mariya Khan',
  'Arafat Rahman',
  'Noshin Tasnim',
  'Mahin Islam',
  'Raisa Ahmed',
];

const drivers = [
  'Arif Mia',
  'Sohel Ahmed',
  'Jamal Uddin',
  'Imran Hossain',
  'Rashed Karim',
  'Mahmud Hasan',
  'Kamal Ahmed',
  'Shahin Mia',
  'Nazmul Islam',
  'Foysal Ahmed',
  'Mizanur Rahman',
  'Babul Mia',
  'Rezaul Karim',
  'Anwar Hossain',
  'Selim Ahmed',
];

function demoEmail(type, index) {
  return `campride.${type}${String(index + 1).padStart(
    2,
    '0'
  )}@example.com`;
}

async function listAllUsers() {
  const all = [];

  let page = 1;

  while (true) {
    const { data, error } =
      await supabase.auth.admin.listUsers({
        page,
        perPage: 1000,
      });

    if (error) throw error;

    all.push(...data.users);

    if (data.users.length < 1000) {
      break;
    }

    page += 1;
  }

  return all;
}

const authUsers = await listAllUsers();

const byEmail = new Map(
  authUsers
    .filter((user) => user.email)
    .map((user) => [
      user.email.toLowerCase(),
      user,
    ])
);

async function ensureAuthUser(
  email,
  name
) {
  const found =
    byEmail.get(email.toLowerCase());

  if (found) {
    return found;
  }

  const { data, error } =
    await supabase.auth.admin.createUser({
      email,
      password: DEMO_PASSWORD,
      email_confirm: true,
      user_metadata: {
        name,
      },
    });

  if (error) throw error;

  byEmail.set(
    email.toLowerCase(),
    data.user
  );

  return data.user;
}

console.log(
  '\nCreating realistic CampRide dashboard data...\n'
);

// ===========================
// PASSENGERS
// ===========================

const passengerProfiles = [];

for (
  let i = 0;
  i < passengers.length;
  i++
) {
  const email =
    demoEmail('rider', i);

  const user =
    await ensureAuthUser(
      email,
      passengers[i]
    );

  passengerProfiles.push({
    id: user.id,
    name: passengers[i],
    email: email,
    role: 'passenger',
    status: 'active',
  });
}

// ===========================
// DRIVERS
// ===========================

const driverProfiles = [];

for (
  let i = 0;
  i < drivers.length;
  i++
) {
  const email =
    demoEmail('driver', i);

  const user =
    await ensureAuthUser(
      email,
      drivers[i]
    );

  driverProfiles.push({
    id: user.id,
    name: drivers[i],
    email: email,
    role: 'driver',

    // IMPORTANT:
    // suspended use korbo na
    status: 'active',
  });
}

// ===========================
// INSERT / UPDATE PROFILES
// ===========================

const { error: profileError } =
  await supabase
    .from('profiles')
    .upsert(
      [
        ...passengerProfiles,
        ...driverProfiles,
      ],
      {
        onConflict: 'id',
      }
    );

if (profileError) {
  throw profileError;
}

console.log(
  `Passengers ready: ${passengerProfiles.length}`
);

console.log(
  `Drivers ready: ${driverProfiles.length}`
);

// ===========================
// DRIVER KYC
// ===========================

const driverIds =
  driverProfiles.map(
    (driver) => driver.id
  );

// Existing demo KYC delete
const { error: deleteKycError } =
  await supabase
    .from('driver_kyc')
    .delete()
    .in(
      'driver_id',
      driverIds
    );

if (deleteKycError) {
  throw deleteKycError;
}

// 6 pending
// 6 approved
// 3 rejected
const statuses = [
  'pending',
  'pending',
  'approved',
  'approved',
  'pending',

  'rejected',
  'approved',
  'pending',
  'approved',
  'rejected',

  'pending',
  'approved',
  'approved',
  'pending',
  'rejected',
];

const kycRows =
  driverProfiles.map(
    (driver, index) => ({
      driver_id: driver.id,

      document_url:
        `https://example.com/campride/kyc/driver-${String(
          index + 1
        ).padStart(
          2,
          '0'
        )}.pdf`,

      status:
        statuses[index],

      updated_at:
        new Date(
          Date.now() -
          index * 86400000
        ).toISOString(),
    })
  );

const { error: kycError } =
  await supabase
    .from('driver_kyc')
    .insert(kycRows);

if (kycError) {
  throw kycError;
}

// ===========================
// RESULT COUNT
// ===========================

const pending =
  kycRows.filter(
    (item) =>
      item.status === 'pending'
  ).length;

const approved =
  kycRows.filter(
    (item) =>
      item.status === 'approved'
  ).length;

const rejected =
  kycRows.filter(
    (item) =>
      item.status === 'rejected'
  ).length;

console.log(
  `KYC records ready: ${kycRows.length}`
);

console.log(
  `Pending : ${pending}`
);

console.log(
  `Approved: ${approved}`
);

console.log(
  `Rejected: ${rejected}`
);

console.log('\nDone.');

console.log(
  'Expected generated demo totals:'
);

console.log(
  `Passengers: ${passengerProfiles.length}`
);

console.log(
  `Drivers   : ${driverProfiles.length}`
);

console.log(
  `KYC       : ${kycRows.length}`
);

console.log(
  `\nDemo account password: ${DEMO_PASSWORD}\n`
);