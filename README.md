# CampRide Advanced Admin Portal

Premium dark/light CampRide admin UI with Supabase authentication and database integration.

## Functional features
- Secure Supabase admin login and sign out
- Dashboard, Drivers, Rides, Complaints, Analytics, Settings routes
- Working Admin User dropdown
- Working notification dropdown
- Working dark/light theme toggle (saved in browser)
- Working topbar search/navigation
- Settings page with admin display-name update
- Password update through Supabase Auth
- Saved portal preferences
- Driver KYC approve/reject controls
- Responsive mobile navigation

## Run in VS Code
1. Open the `campride-advanced-admin` folder (the folder containing `package.json`).
2. In `.env.local`, set:
   - `NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_sb_publishable_key`
3. Run:
   ```bash
   npm install
   npm run dev
   ```
4. Open the Local URL printed in the terminal.

## Supabase
The portal uses: `profiles`, `driver_kyc`, `rides`, `complaints`.
The signed-in admin should have a row in `profiles` with `role = 'admin'` and `status = 'active'`.

---

# Design Patterns & Software Testing

This implementation adds five patterns that naturally match the CampRide Admin Portal: **Singleton, Facade, Strategy, Factory Method, and Observer**. The goal is to separate database access from UI code, make business rules replaceable, and make backend logic easy to unit test.

## Folder Structure

```text
campride-admin/
├── app/
│   ├── api/
│   │   ├── fare/route.ts
│   │   └── reports/route.ts
│   ├── dashboard/page.tsx
│   ├── rides/page.tsx
│   ├── drivers/page.tsx
│   └── complaints/page.tsx
├── lib/
│   ├── supabaseClient.ts
│   └── patterns/
│       ├── fare/
│       │   ├── FareStrategy.ts
│       │   ├── FareCalculator.ts
│       │   ├── StandardFareStrategy.ts
│       │   └── SurgeFareStrategy.ts
│       ├── reports/
│       │   ├── ReportGenerator.ts
│       │   ├── DailyRideReport.ts
│       │   ├── RevenueReport.ts
│       │   ├── DriverPerformanceReport.ts
│       │   └── ReportFactory.ts
│       └── observer/
│           └── DashboardRealtimeObserver.ts
├── services/
│   ├── AuthService.ts
│   ├── RideService.ts
│   ├── DriverService.ts
│   ├── ComplaintService.ts
│   ├── DashboardService.ts
│   └── CampRideAdminFacade.ts
├── tests/
│   ├── mocks/supabaseMock.ts
│   ├── unit/
│   │   ├── fareStrategies.test.ts
│   │   ├── reportFactory.test.ts
│   │   └── observer.test.ts
│   ├── services/
│   │   ├── rideService.test.ts
│   │   ├── driverComplaintDashboard.test.ts
│   │   └── authFacade.test.ts
│   └── api/apiRoutes.test.ts
├── jest.config.js
└── tsconfig.jest.json
```

## 1. Singleton Pattern — Supabase Client

**Problem solved in CampRide:** The portal has many pages and services that need Supabase. Creating separate client objects in every component would duplicate configuration and make connection/session behavior harder to manage. The Singleton keeps one shared Supabase client instance and provides one controlled access point.

**Files/classes/functions:** `lib/supabaseClient.ts` — `SupabaseClientSingleton`, `getInstance()`, `getSupabaseClient()`; used by service classes in `services/`.

```mermaid
classDiagram
    class SupabaseClientSingleton {
      -static instance: SupabaseClient
      -constructor()
      +static getInstance() SupabaseClient
      +static resetForTests() void
    }
    class SupabaseClient
    SupabaseClientSingleton --> SupabaseClient : creates/reuses one
```

**Structure:** `SupabaseClientSingleton` owns the single `SupabaseClient`. Services depend on the shared instance instead of constructing their own database client.

## 2. Facade Pattern — Admin Service Layer

**Problem solved in CampRide:** Previously, UI pages directly contained `.from('rides')`, `.from('profiles')`, authentication, and update queries. This tightly coupled presentation code to Supabase. `CampRideAdminFacade` gives pages a small, readable API such as `getRidesAndProfiles()`, `reviewDriverKyc()`, and `getDashboardStats()`.

**Files/classes/functions:** `services/CampRideAdminFacade.ts`; supporting classes `AuthService.ts`, `RideService.ts`, `DriverService.ts`, `ComplaintService.ts`, `DashboardService.ts`. UI consumers include `app/page.tsx`, `app/dashboard/page.tsx`, `app/rides/page.tsx`, `app/drivers/page.tsx`, `app/complaints/page.tsx`, `app/settings/page.tsx`, and `components/AdminShell.tsx`.

```mermaid
classDiagram
    class CampRideAdminFacade {
      +signInAdmin(email,password)
      +getDashboardStats()
      +getRidesAndProfiles()
      +createRide(ride)
      +reviewDriverKyc(id,status)
      +getComplaintsAndProfiles()
    }
    class AuthService
    class RideService
    class DriverService
    class ComplaintService
    class DashboardService
    CampRideAdminFacade *-- AuthService
    CampRideAdminFacade *-- RideService
    CampRideAdminFacade *-- DriverService
    CampRideAdminFacade *-- ComplaintService
    CampRideAdminFacade *-- DashboardService
```

**Structure:** The facade composes smaller focused services. React components depend on the facade, while the service classes contain database operations and validation.

## 3. Strategy Pattern — Fare Calculation

**Problem solved in CampRide:** Fare rules can change depending on operating conditions. A normal ride uses a base fare, per-kilometre fare, waiting charge, and service charge, while busy periods can add surge pricing. Hard-coding both algorithms inside a page would make future pricing changes difficult.

**Files/classes/functions:** `lib/patterns/fare/FareStrategy.ts`, `StandardFareStrategy.ts`, `SurgeFareStrategy.ts`, `FareCalculator.ts`; demonstrated by `app/api/fare/route.ts`.

```mermaid
classDiagram
    class FareStrategy {
      <<interface>>
      +calculate(input) number
    }
    class StandardFareStrategy {
      +calculate(input) number
    }
    class SurgeFareStrategy {
      +calculate(input) number
    }
    class FareCalculator {
      -strategy: FareStrategy
      +setStrategy(strategy)
      +calculate(input) number
    }
    FareStrategy <|.. StandardFareStrategy
    FareStrategy <|.. SurgeFareStrategy
    FareCalculator --> FareStrategy : delegates calculation
    SurgeFareStrategy --> StandardFareStrategy : composes base calculation
```

**Structure:** `FareCalculator` is the context. It delegates the calculation to any class implementing `FareStrategy`, so the algorithm can be replaced without changing the caller.

## 4. Factory Method Pattern — Report Generation

**Problem solved in CampRide:** The Admin Portal needs different reports, and each report has different aggregation logic. The caller should not need to know which concrete generator class to instantiate. `ReportFactory.create(type)` centralizes that decision.

**Files/classes/functions:** `lib/patterns/reports/ReportGenerator.ts`, `DailyRideReport.ts`, `RevenueReport.ts`, `DriverPerformanceReport.ts`, `ReportFactory.ts`; demonstrated by `app/api/reports/route.ts`.

```mermaid
classDiagram
    class ReportGenerator {
      <<interface>>
      +generate(rides) GeneratedReport
    }
    class DailyRideReport
    class RevenueReport
    class DriverPerformanceReport
    class ReportFactory {
      +static create(type) ReportGenerator
    }
    ReportGenerator <|.. DailyRideReport
    ReportGenerator <|.. RevenueReport
    ReportGenerator <|.. DriverPerformanceReport
    ReportFactory ..> DailyRideReport : creates
    ReportFactory ..> RevenueReport : creates
    ReportFactory ..> DriverPerformanceReport : creates
```

**Structure:** Every concrete generator implements the same `ReportGenerator` contract. The factory returns the correct concrete implementation for `daily_rides`, `revenue`, or `driver_performance`.

## 5. Observer Pattern — Realtime Dashboard Updates

**Problem solved in CampRide:** Dashboard totals can become stale while an admin keeps the page open. The dashboard should react when ride, KYC, or complaint data changes. `DashboardRealtimeObserver` watches Supabase Realtime events and notifies subscribed dashboard listeners without tightly coupling realtime code to the UI.

**Files/classes/functions:** `lib/patterns/observer/DashboardRealtimeObserver.ts` — `subscribe()`, `start()`, `stop()`; consumed by `app/dashboard/page.tsx`.

```mermaid
classDiagram
    class DashboardRealtimeObserver {
      -listeners: Set
      -channel: RealtimeChannel
      +subscribe(listener) unsubscribe
      +start() void
      +stop() void
      -notify() void
    }
    class DashboardPage {
      +loadStats()
    }
    class SupabaseRealtimeChannel
    DashboardRealtimeObserver --> SupabaseRealtimeChannel : listens to DB changes
    DashboardPage --> DashboardRealtimeObserver : subscribes
    DashboardRealtimeObserver ..> DashboardPage : notifies change
```

**Structure:** `DashboardRealtimeObserver` acts as the subject. The Dashboard registers a listener. Realtime database changes trigger `notify()`, and the Dashboard refreshes its metrics.

# Software Testing with Jest

The test suite targets backend/business logic rather than visual React rendering. External database operations are replaced by mocks, so tests do **not** connect to the real Supabase project.

## Test Types Included

- **Unit tests:** fare strategies, fare context switching, report factory/generators, and realtime observer behavior.
- **Mocking/stubbing:** `tests/mocks/supabaseMock.ts` uses `jest.fn()` for fluent Supabase query methods and authentication methods.
- **Parameterized tests:** `tests/unit/fareStrategies.test.ts` and `tests/services/rideService.test.ts` use `test.each()` for multiple inputs and edge cases.
- **Service tests:** ride, KYC, complaint, dashboard, authentication, and facade logic run with mocked dependencies.
- **API route tests:** `/api/fare` and `/api/reports` handlers are invoked with test `Request` objects.

## Jest Configuration

`jest.config.js` collects coverage from:

```text
services/**/*.ts
lib/patterns/**/*.ts
app/api/**/route.ts
```

It requires at least **50% globally for branches, functions, lines, and statements**:

```js
coverageThreshold: {
  global: {
    branches: 50,
    functions: 50,
    lines: 50,
    statements: 50,
  },
}
```

## Install and Run

```bash
npm install
npm test
npm run test:coverage
```

Open the detailed HTML report at:

```text
coverage/lcov-report/index.html
```

## Mocked Supabase Example

```ts
const mock = createMockSupabaseClient([
  { data: [{ id: 1, fare: 120 }], error: null }
]);

const service = new RideService(mock.client);
const rides = await service.getAllRides();

expect(rides).toHaveLength(1);
expect(mock.from).toHaveBeenCalledWith('rides');
```

## Parameterized Test Example

```ts
test.each([
  [0, 0, 60],
  [5, 0, 160],
  [10, 5, 270],
])('standard fare: %s km / %s min = %s', (distanceKm, waitingMinutes, expected) => {
  const calculator = new FareCalculator(new StandardFareStrategy());
  expect(calculator.calculate({ distanceKm, waitingMinutes })).toBe(expected);
});
```

## Example Coverage Console Format

The exact percentages can vary as the project changes. A successful run will show a table in this form and must remain above the configured 50% thresholds:

```text
-------------------------------|---------|----------|---------|---------
File                           | % Stmts | % Branch | % Funcs | % Lines
-------------------------------|---------|----------|---------|---------
All files                      |   > 50  |   > 50   |  > 50   |  > 50
 services                      |   > 50  |   > 50   |  > 50   |  > 50
 lib/patterns                  |   > 50  |   > 50   |  > 50   |  > 50
 app/api                       |   > 50  |   > 50   |  > 50   |  > 50
-------------------------------|---------|----------|---------|---------
```

> The table above is an example of the required successful format, not a fabricated execution result. Run `npm run test:coverage` on a machine with npm registry access to obtain the exact percentages for the current source tree.
