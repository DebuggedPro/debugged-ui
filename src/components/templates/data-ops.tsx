import { tChart, tChecks, tAlerts, tFeed, tKpis, tList, tNotes, tSop, tTable, tTasks, type TplIndustry } from "./model";

/* Tech, commerce and service industries. */

export const TPL_SAAS: TplIndustry = {
  slug: "saas-it-ops", layout: "focus", name: "SaaS / IT ops", blurb: "On-call handover, deploy checks and uptime for a cloud product.", accent: "#A9CDF5",
  icon: "M4 5h16v6H4zM4 13h16v6H4zM8 8h.01M8 16h.01",
  org: "Stackwise Cloud", site: "Platform team", sites: tList("Platform team, EU region, US region"), role: "Engineering manager", team: 14, now: "10:40",
  focus: "Release 4.18 goes out at 15:00",
  nav: tList("Dashboard, Runbooks, Incidents, Deploys, Reports"),
  kpis: tKpis(`
    99.98% | Uptime, last 24h | +0.02 pts | ok | 99.91,99.95,99.97,99.96,99.98
    212ms | p95 API latency | +18ms vs yesterday | bad | 180,186,190,201,212
    3 | Open incidents | 1 is SEV-2 | bad | 1,2,2,4,3
    41 | Tickets closed today | +9 vs avg | ok | 22,28,30,35,41`),
  routines: tSop(`
    # Start of day | 08:30–10:00
    Read overnight on-call handover | Arjun | 08:30 | ! x
    Check error budget and SLO dashboard | Mei | 09:00 | c x
    Review failed nightly jobs and backups | Tom | 09:15 | ! x
    Triage new P1/P2 tickets | Sara | 09:45 | t
    # Release window | 13:00–16:00
    Freeze main and cut release branch | Arjun | 13:00 | ! a
    Run smoke tests on staging | Mei | 13:45 | c
    Get change approval from CAB | Kanes | 14:30 | !
    Canary 5% and watch dashboards | Tom | 15:00 | ! a
    # Hand over | 17:30–18:30
    Update incident timelines | Sara | 17:30 | c
    Write on-call handover for night shift | Arjun | 18:00 | ! a
    Rotate pager to APAC on-call | Mei | 18:30 | t`),
  tasks: tTasks(`
    Fix flaky checkout integration test | Tom | 12:00 | doing | High
    Renew TLS certificate for api.stackwise.io | Arjun | 11:00 | late | High
    Postmortem for Monday's DNS outage | Sara | 16:00 | todo | Medium
    Raise RDS storage alarm threshold | Mei | 14:00 | todo | Low
    Onboard new SRE to on-call tooling | Kanes | 17:00 | done | Medium`),
  checks: tChecks(`
    Backups restored in test | SOC 2 CC7.4 | pass | Tom
    Admin access review | ISO 27001 A.9 | pending | Mei
    Vulnerability scan, critical CVEs | SOC 2 CC7.1 | fail | Arjun
    Change tickets linked to deploys | ITIL change | pass | Sara`),
  alerts: tAlerts(`
    bad | 10:12 | SEV-2: payments webhook retries | 4.1% of webhooks retrying in eu-west-1
    warn | 09:58 | Disk at 82% on db-replica-2 | Forecast full in 3 days
    info | 09:30 | Vendor maintenance tonight | Twilio SMS 01:00–02:00 UTC`),
  notes: tNotes(`
    Arjun | Night on-call | 07:55 | Webhook retries started 03:10. Rolled back worker v2.3, retries dropped but not gone.
    Mei | Day shift | 09:20 | SLO burn is fine. Watch latency after 11:00 when EU traffic peaks.`),
  feed: tFeed(`
    10:31 | Tom | merged PR #2214 "Retry webhook with jitter"
    10:12 | PagerDuty | opened SEV-2 for payments webhooks
    09:44 | Sara | closed 12 tickets in the billing queue
    09:15 | Tom | reran the failed nightly export, now green
    08:32 | Arjun | posted the on-call handover`),
  table: tTable("Services", "Service, Owner, Version, Error rate, Status", `
    api-gateway | Platform | 4.17.2 | 0.08% | ok:Healthy
    payments-webhooks | Payments | 2.3.0 | 4.10% | bad:Degraded
    search | Discovery | 1.12.4 | 0.02% | ok:Healthy
    notifications | Growth | 3.0.1 | 0.40% | warn:Watching
    auth | Identity | 5.2.0 | 0.01% | ok:Healthy`),
  chart: tChart("Requests per minute", "thousands", "07, 08, 09, 10, 11, 12, 13, 14", "18, 26, 34, 41, 0, 0, 0, 0", "16, 24, 31, 38, 42, 40, 37, 35", "last Tuesday", "34, 36, 33, 38, 41, 22, 19"),
};

export const TPL_ECOM: TplIndustry = {
  slug: "ecommerce", layout: "ledger", name: "E-commerce", blurb: "Orders, fulfilment cut-offs, returns and storefront checks.", accent: "#F5B9C4",
  icon: "M6 8h12l-1 12H7L6 8Zm3 0a3 3 0 0 1 6 0",
  org: "Kanha Living", site: "Online store", sites: tList("Online store, Amazon store, Wholesale"), role: "E-commerce manager", team: 9, now: "11:15",
  focus: "Diwali sale banner goes live at 18:00",
  nav: tList("Dashboard, Orders, Products, Customers, Reports"),
  kpis: tKpis(`
    ₹3.42L | Revenue today | +14% vs last Tue | ok | 1.2,1.9,2.4,2.9,3.42
    286 | Orders | 31 awaiting dispatch | ok | 90,150,201,250,286
    2.9% | Conversion rate | -0.3 pts | bad | 3.3,3.2,3.1,3.0,2.9
    12 | Return requests | 4 need approval | warn | 6,8,9,11,12`),
  routines: tSop(`
    # Morning checks | 08:00–10:00
    Check overnight orders and payment failures | Neha | 08:00 | ! x
    Sync stock from warehouse to storefront | Rohit | 08:30 | ! x
    Test checkout with a live card and UPI | Neha | 09:00 | c x
    Reply to customer emails older than 12h | Isha | 09:30 | t
    # Fulfilment | 10:00–15:00
    Print pick lists for courier cut-off | Rohit | 11:00 | ! a
    Approve or reject return requests | Isha | 12:00 | t
    Hand parcels to Delhivery at 14:30 | Rohit | 14:30 | !
    # Close | 17:00–19:00
    Schedule sale banner and discount codes | Kanes | 17:30 | ! a
    Check ad spend against ROAS target | Neha | 18:00 | c
    Post end-of-day sales summary | Isha | 18:45 | t`),
  tasks: tTasks(`
    Fix broken image on cushion covers page | Neha | 12:00 | doing | Medium
    Restock alert: brass diya set (8 left) | Rohit | 11:00 | late | High
    Write copy for Diwali gift guide | Isha | 16:00 | todo | Medium
    Refund order #KL-10482 | Isha | 13:00 | todo | High
    Upload 14 new SKUs | Rohit | 17:00 | done | Low`),
  checks: tChecks(`
    GST invoices generated | GST rules | pass | Neha
    Prices match the price list | Pricing SOP | pending | Rohit
    Privacy banner and cookie consent | DPDP Act | pass | Isha
    Payment gateway reconciliation | Finance SOP | pending | Neha`),
  alerts: tAlerts(`
    bad | 10:50 | Razorpay failures up to 6% | Mostly UPI on Android
    warn | 10:20 | 3 SKUs below safety stock | Brass diya, jute rug, lamp shade
    info | 09:40 | Courier pickup moved to 14:30 | Delhivery ops update`),
  notes: tNotes(`
    Isha | Support | 09:10 | Two customers asked about COD for sale items. Need a decision before 18:00.
    Rohit | Warehouse | 08:40 | 31 orders packed, waiting on labels from the courier portal.`),
  feed: tFeed(`
    11:02 | Neha | paused the "Festive cushions" ad set
    10:50 | Razorpay | reported a spike in failed UPI payments
    10:14 | Rohit | updated stock for 48 SKUs
    09:31 | Isha | approved 3 returns
    08:05 | Store | 82 orders came in overnight`),
  table: tTable("Orders to dispatch", "Order, Customer, Items, Total, Status", `
    #KL-10511 | Ananya R. | 3 | ₹4,280 | ok:Packed
    #KL-10512 | Vikram S. | 1 | ₹1,150 | warn:Awaiting stock
    #KL-10513 | Fatima K. | 2 | ₹2,640 | ok:Packed
    #KL-10514 | Joseph D. | 5 | ₹8,920 | bad:Payment check
    #KL-10515 | Meera P. | 1 | ₹990 | info:New`),
  chart: tChart("Orders by hour", "orders", "06, 07, 08, 09, 10, 11, 12, 13", "12, 18, 31, 44, 52, 29, 0, 0", "10, 16, 28, 39, 47, 50, 46, 41", "last Tuesday", "240, 262, 251, 270, 301, 344, 286"),
};

export const TPL_RETAIL: TplIndustry = {
  slug: "retail-store", layout: "board", name: "Retail store", blurb: "Store opening, floor walks, till counts and visual merchandising.", accent: "#F4D35E",
  icon: "M4 9l1.5-5h13L20 9M4 9v11h16V9M4 9h16M10 20v-6h4v6",
  org: "Urban Thread", site: "Phoenix Mall, Pune", sites: tList("Phoenix Mall Pune, Koregaon Park, Viman Nagar"), role: "Store manager", team: 12, now: "12:10",
  focus: "New winter range on the front tables",
  nav: tList("Dashboard, Floor, Stock, Rota, Reports"),
  kpis: tKpis(`
    ₹1.86L | Sales so far | 62% of target | ok | 0.2,0.6,1.1,1.5,1.86
    1,240 | Footfall | +8% vs last Tue | ok | 210,480,760,1010,1240
    24% | Conversion | -2 pts | bad | 27,26,25,25,24
    ₹1,540 | Avg basket | +₹120 | ok | 1380,1420,1460,1500,1540`),
  routines: tSop(`
    # Opening | 09:00–10:30
    Disarm alarm and walk the store | Kavya | 09:00 | ! x
    Count till floats and log them | Sameer | 09:20 | c x
    Check fitting rooms and lights | Kavya | 09:40 | x
    Morning huddle: targets and offers | Kanes | 10:15 | t x
    # Trading | 10:30–20:00
    Floor walk and fix size gaps | Priya | 12:00 | t
    Refill winter range front tables | Sameer | 13:00 | a
    Cash pick-up to safe above ₹50k | Kavya | 15:00 | ! c
    # Closing | 21:00–22:00
    Cash up tills and seal bags | Sameer | 21:15 | ! c
    Recovery: fold, hang, face up | Priya | 21:30 |
    Lock up and set the alarm | Kavya | 22:00 | !`),
  tasks: tTasks(`
    Return damaged stock to DC | Sameer | 16:00 | todo | Medium
    Update shelf prices for 30% off rail | Priya | 11:30 | late | High
    Interview two seasonal staff | Kanes | 15:00 | todo | Medium
    Replace bulb in fitting room 3 | Kavya | 12:00 | doing | Low
    Send weekly shrink report | Kanes | 10:00 | done | Medium`),
  checks: tChecks(`
    Fire exits clear | Fire safety | pass | Kavya
    First-aid kit stocked | Health and safety | pass | Priya
    CCTV recording | Loss prevention | pending | Sameer
    Price labels match the till | Trading standards | fail | Priya`),
  alerts: tAlerts(`
    warn | 11:48 | Size M sold out in Wool Overshirt | 18 on order, due Thu
    bad | 11:05 | Till 2 is ₹420 short | Recount before lunch
    info | 10:30 | Area manager visit at 16:00 | Focus on winter windows`),
  notes: tNotes(`
    Sameer | Closing | 22:05 | Till 2 card machine was slow last night, IT ticket #4471 is open.
    Kavya | Opening | 09:35 | Back door lock is stiff. Facilities coming Thursday.`),
  feed: tFeed(`
    12:02 | Priya | marked 14 size gaps fixed
    11:48 | Stock | flagged Wool Overshirt size M as sold out
    11:05 | Sameer | recounted till 2
    10:15 | Kanes | ran the morning huddle
    09:02 | Kavya | opened the store`),
  table: tTable("Top sellers today", "Product, Category, Units, Sales, Status", `
    Wool Overshirt | Menswear | 22 | ₹43,780 | warn:Low stock
    Relaxed Chinos | Menswear | 18 | ₹26,820 | ok:In stock
    Knit Cardigan | Womenswear | 15 | ₹29,850 | ok:In stock
    Canvas Tote | Accessories | 31 | ₹15,190 | ok:In stock
    Puffer Vest | Outerwear | 9 | ₹26,910 | bad:Last few`),
  chart: tChart("Footfall by hour", "visitors", "10, 11, 12, 13, 14, 15, 16, 17", "120, 210, 260, 0, 0, 0, 0, 0", "100, 190, 240, 280, 230, 210, 260, 300", "last Tuesday", "6400, 5900, 6100, 6800, 8200, 11200, 9800"),
};

export const TPL_RESTAURANT: TplIndustry = {
  slug: "restaurant", layout: "xyroo", name: "Restaurant", blurb: "Kitchen opening, HACCP logs, service and close-down.", accent: "#FFB38A",
  icon: "M7 3v8a2 2 0 0 0 2 2v8M5 3v5M9 3v5M16 3c-2 2-2 6 0 8v10",
  org: "Harbour Bistro", site: "Marine Drive", sites: tList("Marine Drive, Bandra, Lower Parel"), role: "General manager", team: 18, now: "10:40",
  focus: "Private party of 24 at 20:00",
  nav: tList("Dashboard, Reservations, Kitchen, Rota, Reports"),
  kpis: tKpis(`
    184 | Covers booked | +12% vs last Tue | ok | 120,140,150,160,184
    ₹96k | Forecast sales | 82% of target | ok | 60,70,78,88,96
    29% | Food cost | +1.5 pts | bad | 27,27.5,28,28.6,29
    4.7 | Review score | 12 new reviews | ok | 4.5,4.6,4.6,4.7,4.7`),
  routines: tSop(`
    # Opening | 07:00–10:00
    Unlock, disarm alarm, lights and extraction on | Ravi | 07:00 | ! x
    Fridge and freezer temps logged (≤ 5°C / ≤ -18°C) | Asha | 07:30 | c x
    Receive fish and veg delivery, check temps | Ravi | 08:30 | c x
    Prep list and par levels set | Chef Imran | 09:00 | x
    Allergen board updated for today's specials | Asha | 10:00 | ! c
    # Lunch service | 11:30–15:00
    Pre-service briefing and specials tasting | Kanes | 11:30 | t
    Hot-hold checks every 2h (≥ 63°C) | Chef Imran | 13:00 | ! c
    Table turn review at 14:00 | Leo | 14:00 | a
    # Closing | 22:30–23:45
    Deep clean grill and fryers | Ravi | 22:45 | c
    Label and date all prepped food | Asha | 23:00 | ! c
    Cash up and close the POS | Leo | 23:15 | !
    Alarm on and lock up | Ravi | 23:45 | !`),
  tasks: tTasks(`
    Confirm menu for the 20:00 private party | Chef Imran | 12:00 | doing | High
    Fix leaking tap at the bar sink | Ravi | 11:00 | late | Medium
    Order extra prawns for the weekend | Asha | 15:00 | todo | High
    Update rota for Diwali week | Kanes | 17:00 | todo | Medium
    Reply to 3 Google reviews | Leo | 10:00 | done | Low`),
  checks: tChecks(`
    Fridge temps in range | FSSAI / HACCP CCP-2 | pass | Asha
    Pest control log signed | FSSAI Schedule 4 | pass | Ravi
    Allergen matrix for specials | FSSAI labelling | pending | Asha
    Hand-wash stations stocked | Hygiene SOP | fail | Ravi`),
  alerts: tAlerts(`
    bad | 10:22 | Walk-in fridge at 6.4°C | Above the 5°C limit for 20 min
    warn | 09:55 | Leo called in sick | Evening floor is one server short
    info | 09:10 | Party of 24 paid deposit | Set menu B, 2 vegan guests`),
  notes: tNotes(`
    Leo | Closing | 23:40 | Card machine on table 7 dropped twice. Spare is charged in the office.
    Chef Imran | Kitchen | 08:15 | Prawn delivery short by 3kg. Supplier will top up by 12:00.`),
  feed: tFeed(`
    10:31 | Asha | logged fridge temps (walk-in high)
    10:22 | Sensor | walk-in fridge above 5°C
    09:55 | Leo | marked sick for the evening shift
    09:02 | Chef Imran | set prep pars for lunch
    07:04 | Ravi | opened the kitchen`),
  table: tTable("Reservations tonight", "Time, Guest, Covers, Table, Status", `
    19:00 | Mehta family | 6 | T12 | ok:Confirmed
    19:30 | Sarah Collins | 2 | T4 | ok:Confirmed
    20:00 | Infosys team party | 24 | Private room | warn:Menu pending
    20:15 | Arjun Rao | 4 | T8 | info:Requested window
    21:00 | Walk-in hold | 4 | T2 | bad:Unassigned`),
  chart: tChart("Covers by hour", "covers", "12, 13, 14, 15, 19, 20, 21, 22", "18, 34, 26, 8, 30, 52, 38, 12", "16, 30, 24, 6, 28, 46, 36, 10", "last Tuesday", "142, 160, 151, 170, 210, 248, 184"),
};

export const TPL_HOTEL: TplIndustry = {
  slug: "hotel", layout: "book", name: "Hotel", blurb: "Arrivals, housekeeping, night audit and guest requests.", accent: "#CDBEF6",
  icon: "M3 18V7M3 13h18v5M21 18v-5a3 3 0 0 0-3-3h-7v3M7 11.5m-1.5 0a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0-3 0",
  org: "The Coral Bay", site: "Goa", sites: tList("Goa, Udaipur, Kochi"), role: "Duty manager", team: 46, now: "11:30",
  focus: "92% occupancy, wedding group checks in at 14:00",
  nav: tList("Dashboard, Front desk, Housekeeping, Guests, Reports"),
  kpis: tKpis(`
    92% | Occupancy tonight | +6 pts vs last week | ok | 80,84,86,90,92
    ₹11,800 | ADR | +₹600 | ok | 10900,11100,11300,11600,11800
    64 | Arrivals | 38 from the wedding group | ok | 30,40,48,55,64
    7 | Open guest requests | 2 over 30 min | bad | 3,4,6,5,7`),
  routines: tSop(`
    # Morning | 07:00–11:00
    Read night audit and incident log | Kanes | 07:00 | ! x
    Assign rooms to housekeeping | Lina | 07:30 | x
    Pool and gym safety check | Kiran | 08:00 | c x
    VIP arrivals: amenities placed | Lina | 10:30 | a
    # Arrivals | 12:00–18:00
    Wedding group check-in desk set up | Rahul | 13:00 | ! t
    Room inspections before release | Lina | 13:30 | c
    Late check-out requests decided | Rahul | 12:00 | !
    # Night | 22:00–02:00
    Night audit and day close | Ajay | 23:30 | ! c
    Fire panel and CCTV check | Kiran | 00:30 | c
    Wake-up calls and breakfast counts | Ajay | 01:30 | t`),
  tasks: tTasks(`
    Fix AC in room 214 | Kiran | 11:00 | late | High
    Confirm banquet head count | Rahul | 13:00 | doing | High
    Approve OTA rate change for weekend | Kanes | 15:00 | todo | Medium
    Order extra rollaway beds | Lina | 16:00 | todo | Low
    Reply to TripAdvisor complaint | Kanes | 10:00 | done | Medium`),
  checks: tChecks(`
    Pool chlorine and pH | Health dept | pass | Kiran
    Fire extinguishers tagged | Fire NOC | pass | Kiran
    Guest ID scans (Form C) | FRRO | pending | Rahul
    Minibar expiry check | Quality SOP | fail | Lina`),
  alerts: tAlerts(`
    bad | 11:12 | Room 214 AC not cooling | Guest asked to move rooms
    warn | 10:45 | 18 rooms not yet cleaned | Wedding group arrives at 14:00
    info | 09:30 | Airport shuttle delayed 20 min | Flight 6E-512 late`),
  notes: tNotes(`
    Ajay | Night audit | 02:10 | Room 309 guest disputed minibar charge, waived ₹650. Please follow up.
    Lina | Housekeeping | 08:00 | Short two attendants. Asked banquet team for help after 12:00.`),
  feed: tFeed(`
    11:24 | Rahul | checked in 6 early arrivals
    11:12 | Guest app | request from room 214: AC not cooling
    10:30 | Lina | released 22 rooms
    08:05 | Kiran | logged pool readings
    07:02 | Kanes | read the night audit`),
  table: tTable("Arrivals", "Guest, Room, Nights, Source, Status", `
    Sharma wedding (38) | Block B | 3 | Group | warn:Rooms in prep
    Emily Watson | 402 Sea view | 5 | Booking.com | ok:Ready
    Raj Malhotra | 118 | 2 | Direct | ok:Ready
    Chen Wei | 305 | 4 | Expedia | info:Late arrival
    Nadia Ali | 214 | 1 | Direct | bad:Room issue`),
  chart: tChart("Check-ins by hour", "rooms", "08, 10, 12, 14, 16, 18, 20, 22", "3, 6, 0, 0, 0, 0, 0, 0", "4, 7, 12, 28, 18, 14, 9, 5", "last Tuesday", "48, 52, 50, 61, 74, 88, 64"),
};

export const TPL_CRM: TplIndustry = {
  slug: "crm-sales", layout: "queue", name: "CRM / Sales", blurb: "Pipeline review, call blocks, follow-ups and forecast.", accent: "#9DB7FF",
  icon: "M4 19V5M4 19h16M8 15l3-4 3 2 5-6",
  org: "Brightlane", site: "Inside sales", sites: tList("Inside sales, Enterprise, Partners"), role: "Sales manager", team: 11, now: "11:00",
  focus: "Close 3 deals to hit the monthly number",
  nav: tList("Dashboard, Pipeline, Leads, Accounts, Reports"),
  kpis: tKpis(`
    ₹42L | Closed this month | 84% of quota | ok | 18,24,31,38,42
    37 | Calls made | target 60 | warn | 5,12,20,30,37
    9 | Meetings booked | +3 vs avg | ok | 2,4,5,7,9
    18% | Win rate | -2 pts | bad | 21,20,20,19,18`),
  routines: tSop(`
    # Start | 09:00–10:00
    Review yesterday's pipeline changes | Kanes | 09:00 | x
    Stand-up: blockers and big deals | Kanes | 09:30 | t x
    Clean up CRM: stage and next step | Ritu | 09:45 | c x
    # Call blocks | 10:00–16:00
    Power hour 1: new inbound leads | Ritu | 10:00 | ! x
    Follow up on sent proposals | Dev | 11:30 | a
    Power hour 2: stalled deals | Ritu | 14:00 | !
    Demo for Acme Foods | Dev | 15:00 | ! t
    # Wrap | 17:00–18:00
    Log every call and next step | Ritu | 17:00 | c
    Update commit forecast | Kanes | 17:30 | !
    Plan tomorrow's call list | Dev | 18:00 | a`),
  tasks: tTasks(`
    Send revised quote to Acme Foods | Dev | 12:00 | doing | High
    Reply to legal on Zenith MSA | Kanes | 10:00 | late | High
    Book QBR with Nova Retail | Ritu | 16:00 | todo | Medium
    Share case study with 5 prospects | Ritu | 17:00 | todo | Low
    Hand over Orbit account to CS | Dev | 10:30 | done | Medium`),
  checks: tChecks(`
    Consent recorded for new leads | DPDP Act | pass | Ritu
    Discounts above 15% approved | Pricing policy | pending | Kanes
    Call recordings disclosed | Call policy | pass | Dev`),
  alerts: tAlerts(`
    warn | 10:40 | Zenith deal idle for 9 days | ₹8L, stage Negotiation
    bad | 10:05 | Acme Foods asked for a discount | 22% requested, over policy
    info | 09:20 | 14 new inbound leads | From the webinar yesterday`),
  notes: tNotes(`
    Dev | Yesterday | 18:20 | Acme wants SSO in the base plan. Product said maybe next quarter.
    Ritu | Today | 09:50 | Webinar leads are warm, 4 asked for pricing already.`),
  feed: tFeed(`
    10:52 | Dev | moved Acme Foods to Proposal
    10:40 | CRM | flagged Zenith as idle
    10:20 | Ritu | booked a meeting with Kite Labs
    09:45 | Ritu | updated 22 deal stages
    09:30 | Kanes | ran stand-up`),
  table: tTable("Deals closing this month", "Deal, Owner, Value, Stage, Status", `
    Acme Foods | Dev | ₹9.6L | Proposal | warn:Discount ask
    Zenith Logistics | Kanes | ₹8.0L | Negotiation | bad:Idle 9 days
    Kite Labs | Ritu | ₹3.2L | Demo | ok:On track
    Nova Retail | Ritu | ₹5.5L | Verbal yes | ok:On track
    Orbit Health | Dev | ₹2.1L | Closed won | info:Handed over`),
  chart: tChart("Calls by hour", "calls", "09, 10, 11, 12, 13, 14, 15, 16", "4, 22, 11, 0, 0, 0, 0, 0", "5, 18, 14, 8, 4, 16, 12, 9", "team average", "48, 55, 61, 52, 58, 12, 37"),
};

export const TPL_MARKETING: TplIndustry = {
  slug: "marketing-agency", layout: "book", name: "Marketing agency", blurb: "Client deliverables, approvals, campaign pacing and reporting.", accent: "#E8A3F0",
  icon: "M3 10v4h3l7 4V6L6 10H3Zm13-1a4 4 0 0 1 0 6",
  org: "Debugged Pro", site: "Studio", sites: tList("Studio, Performance team, Content team"), role: "Account director", team: 16, now: "11:20",
  focus: "Two campaign launches and a monthly report",
  nav: tList("Dashboard, Clients, Campaigns, Content, Reports"),
  kpis: tKpis(`
    ₹1.8L | Ad spend today | 96% of pacing | ok | 0.4,0.8,1.1,1.5,1.8
    3.4x | Blended ROAS | +0.3 | ok | 3.0,3.1,3.2,3.3,3.4
    6 | Deliverables due | 2 waiting on client | warn | 3,4,5,6,6
    78% | Billable hours | target 75% | ok | 70,72,74,77,78`),
  routines: tSop(`
    # Morning | 09:30–11:00
    Check overnight campaign spend and pacing | Aman | 09:30 | ! x
    Review client Slack and email asks | Kanes | 09:45 | x
    Stand-up: today's deliverables | Kanes | 10:00 | t x
    Approve social posts scheduled today | Divya | 10:30 | c
    # Production | 11:00–17:00
    Launch JetDry video ads | Aman | 12:00 | ! a
    Design review: INF product pages | Divya | 14:00 | t
    Client call: Explicit Cars weekly | Kanes | 15:30 | !
    # Wrap | 17:30–19:00
    Log time against client codes | Divya | 17:30 | c
    Send monthly report to Harbour Bistro | Aman | 18:00 | ! a
    Plan tomorrow's priorities | Kanes | 18:45 | t`),
  tasks: tTasks(`
    Resize hero banners for 4 placements | Divya | 12:00 | doing | Medium
    Get sign-off on Diwali reel | Kanes | 11:00 | late | High
    Fix UTM tags on email campaign | Aman | 13:00 | todo | High
    Draft case study for Kanha Living | Divya | 17:00 | todo | Low
    Renew stock photo licence | Aman | 10:00 | done | Low`),
  checks: tChecks(`
    Ad copy meets platform policy | Meta / Google ads | pass | Aman
    Client approval logged for posts | Agency SOP | pending | Divya
    Brand guidelines followed | QA checklist | pass | Divya
    Tracking pixels firing | Analytics SOP | fail | Aman`),
  alerts: tAlerts(`
    bad | 11:02 | Pixel not firing on checkout | Kanha Living, since 08:00
    warn | 10:30 | Search budget 40% spent by 10:30 | Possible overspend
    info | 09:50 | Client moved review call | Explicit Cars now 15:30`),
  notes: tNotes(`
    Aman | Yesterday | 19:10 | Paused two ad sets with CPA over ₹900. Restart if creative is updated.
    Divya | Today | 10:05 | Waiting on product photos from INF before the page review.`),
  feed: tFeed(`
    11:10 | Aman | lowered the search bid cap
    11:02 | GA4 | checkout events dropped to zero
    10:40 | Divya | uploaded 12 social posts
    10:00 | Kanes | ran stand-up
    09:32 | Aman | checked pacing for 7 clients`),
  table: tTable("Client deliverables", "Client, Deliverable, Owner, Due, Status", `
    Jet Dry | Video ads launch | Aman | Today 12:00 | ok:Ready
    INF Shop | Product page review | Divya | Today 14:00 | warn:Waiting on assets
    Harbour Bistro | Monthly report | Aman | Today 18:00 | ok:On track
    Kanha Living | Pixel fix | Aman | Today | bad:Broken
    Explicit Cars | Weekly call deck | Kanes | Today 15:30 | info:Drafting`),
  chart: tChart("Ad spend by hour", "₹ thousands", "08, 09, 10, 11, 12, 13, 14, 15", "14, 22, 38, 31, 0, 0, 0, 0", "12, 18, 24, 26, 25, 22, 20, 19", "plan", "160, 172, 168, 181, 175, 120, 180"),
};

export const TPL_HR: TplIndustry = {
  slug: "hr", layout: "board", name: "HR / People", blurb: "Joiners, leave, payroll cut-off and employee requests.", accent: "#B5D8A6",
  icon: "M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Zm-6 9a6 6 0 0 1 12 0M16 4a3.5 3.5 0 0 1 0 7M18 14a6 6 0 0 1 3 6",
  org: "Northwind Group", site: "Head office", sites: tList("Head office, Plant 2, Regional offices"), role: "HR manager", team: 7, now: "10:50",
  focus: "4 joiners today, payroll inputs close at 17:00",
  nav: tList("Dashboard, People, Leave, Payroll, Reports"),
  kpis: tKpis(`
    1,284 | Headcount | +4 joiners today | ok | 1270,1274,1278,1280,1284
    3.1% | Absent today | +0.6 pts | bad | 2.4,2.6,2.7,2.9,3.1
    23 | Open requests | 5 over SLA | warn | 15,18,20,22,23
    11 | Open roles | 3 offers out | ok | 14,13,12,12,11`),
  routines: tSop(`
    # Morning | 09:00–11:00
    Check attendance and no-shows | Pooja | 09:00 | ! x
    Welcome 4 new joiners and ID cards | Nikhil | 09:30 | ! x
    Laptop and access ready for joiners | Nikhil | 10:00 | c x
    Approve pending leave requests | Pooja | 10:30 | t
    # Day | 11:00–16:00
    Induction session: policies and POSH | Nikhil | 11:30 | ! c
    Interviews: 2 for finance analyst | Kanes | 14:00 | t
    Resolve tickets older than 48h | Pooja | 15:00 | a
    # Close | 16:00–18:00
    Lock payroll inputs: overtime, LOP | Pooja | 17:00 | ! c
    Send offer letters approved today | Kanes | 17:30 | !
    Update HRIS with today's changes | Nikhil | 18:00 | c`),
  tasks: tTasks(`
    Exit interview with Sanjay M. | Kanes | 12:00 | todo | Medium
    Fix PF number for 3 employees | Pooja | 11:00 | late | High
    Book venue for Diwali party | Nikhil | 16:00 | doing | Low
    Review appraisal calendar | Kanes | 15:00 | todo | Medium
    Upload signed policies | Nikhil | 10:00 | done | Low`),
  checks: tChecks(`
    PF and ESI challans paid | Labour law | pass | Pooja
    POSH committee notice displayed | POSH Act | pass | Nikhil
    Background checks for joiners | Hiring SOP | pending | Nikhil
    Contract staff attendance verified | CLRA | fail | Pooja`),
  alerts: tAlerts(`
    warn | 10:30 | 5 leave requests waiting 3+ days | Managers not responding
    bad | 10:05 | Joiner laptop missing | Ananya K. starts today
    info | 09:15 | Payroll cut-off today 17:00 | Overtime from Plant 2 pending`),
  notes: tNotes(`
    Pooja | Yesterday | 18:10 | Plant 2 overtime sheet has errors, asked the supervisor to resend.
    Nikhil | Today | 09:40 | 3 joiners collected ID cards. Ananya waiting for her laptop.`),
  feed: tFeed(`
    10:41 | Pooja | approved 6 leave requests
    10:05 | IT desk | flagged a missing laptop
    09:31 | Nikhil | started induction for 4 joiners
    09:05 | Attendance | 40 people absent
    08:50 | Kanes | approved 2 offers`),
  table: tTable("Joiners and leavers", "Name, Team, Type, Date, Status", `
    Ananya K. | Finance | Joiner | Today | bad:Laptop missing
    Rohan P. | Sales | Joiner | Today | ok:Ready
    Grace L. | Design | Joiner | Today | ok:Ready
    Imran S. | Plant 2 | Joiner | Today | warn:BGV pending
    Sanjay M. | Support | Leaver | Fri | info:Exit interview`),
  chart: tChart("Requests opened", "tickets", "09, 10, 11, 12, 13, 14, 15, 16", "6, 9, 2, 0, 0, 0, 0, 0", "5, 7, 6, 4, 3, 5, 4, 3", "average", "31, 27, 29, 34, 26, 4, 17"),
};

export const TPL_FINTECH: TplIndustry = {
  slug: "fintech-banking", layout: "ledger", name: "Fintech / Banking", blurb: "Branch opening, cash, KYC, reconciliation and fraud checks.", accent: "#8FD3C1",
  icon: "M3 10h18M5 10v8M9 10v8M15 10v8M19 10v8M3 20h18M12 3l9 5H3z",
  org: "Sahyog Bank", site: "Andheri branch", sites: tList("Andheri branch, Powai branch, Digital ops"), role: "Branch manager", team: 22, now: "11:40",
  focus: "Quarter-end: clear every KYC and recon break",
  nav: tList("Dashboard, Customers, Cash, Loans, Reports"),
  kpis: tKpis(`
    ₹4.6Cr | Deposits today | +9% vs avg | ok | 1.2,2.4,3.1,3.9,4.6
    142 | Transactions | 18 in queue | ok | 30,62,90,120,142
    6 | KYC pending | 2 over 7 days | bad | 9,8,7,7,6
    2 | Recon breaks | ₹38,200 total | bad | 4,3,3,2,2`),
  routines: tSop(`
    # Opening | 09:00–10:00
    Dual-control vault opening | Kanes | 09:00 | ! x
    Cash count and teller float issued | Meera | 09:15 | ! c x
    ATM cash and CCTV check | Rafiq | 09:30 | c x
    Check overnight fraud alerts | Ishaan | 09:45 | ! x
    # Banking hours | 10:00–16:00
    Clear pending KYC files | Ishaan | 12:00 | ! c
    Loan file reviews for sanction | Kanes | 14:00 | t
    Mid-day cash limit check | Meera | 13:00 | c a
    # Closing | 16:00–18:00
    Teller balancing and cash to vault | Meera | 16:30 | ! c
    GL and nostro reconciliation | Rafiq | 17:00 | ! c a
    Vault close under dual control | Kanes | 17:45 | !`),
  tasks: tTasks(`
    Call back on disputed UPI debit | Ishaan | 12:00 | doing | High
    Submit CTR for cash above ₹10L | Rafiq | 11:00 | late | High
    Prepare branch audit file | Kanes | 16:00 | todo | Medium
    Replace card printer ribbon | Meera | 15:00 | todo | Low
    Renew locker agreements (3) | Meera | 10:30 | done | Low`),
  checks: tChecks(`
    Vault opened under dual control | RBI cash rules | pass | Kanes
    AML alerts reviewed | PMLA | pending | Ishaan
    Re-KYC due list worked | RBI KYC MD | fail | Ishaan
    CCTV retention 90 days | Security SOP | pass | Rafiq`),
  alerts: tAlerts(`
    bad | 11:20 | Possible mule account flagged | 14 inbound UPI credits in 1h
    warn | 10:40 | Teller 3 near cash limit | ₹9.4L of ₹10L
    info | 09:50 | Server patch tonight 23:00 | CBS down for 30 min`),
  notes: tNotes(`
    Rafiq | Yesterday | 18:05 | Nostro break of ₹38,200 is a duplicate NEFT. Ops ticket raised.
    Meera | Today | 09:20 | Float issued. ₹2,000 notes low, ordered from currency chest.`),
  feed: tFeed(`
    11:32 | Ishaan | froze the flagged account pending review
    11:20 | Fraud engine | raised a mule-account alert
    10:40 | Meera | moved ₹4L from teller 3 to the vault
    09:46 | Ishaan | cleared 7 overnight alerts
    09:02 | Kanes | opened the vault`),
  table: tTable("Exceptions", "Ref, Type, Amount, Owner, Status", `
    EX-2291 | Nostro break | ₹38,200 | Rafiq | bad:Open
    EX-2292 | KYC expired | — | Ishaan | warn:Customer called
    EX-2293 | Cheque return | ₹1,20,000 | Meera | ok:Resolved
    EX-2294 | Card dispute | ₹4,999 | Ishaan | info:With network
    EX-2295 | Mule alert | ₹6,80,000 | Ishaan | bad:Frozen`),
  chart: tChart("Transactions by hour", "transactions", "10, 11, 12, 13, 14, 15, 16, 17", "38, 46, 0, 0, 0, 0, 0, 0", "34, 41, 37, 25, 33, 30, 22, 6", "average", "212, 198, 230, 241, 260, 0, 142"),
};

export const TPL_REALESTATE: TplIndustry = {
  slug: "real-estate", layout: "queue", name: "Real estate", blurb: "Site visits, leads, bookings and property handovers.", accent: "#F4D35E",
  icon: "M4 11 12 4l8 7v9h-5v-6H9v6H4z",
  org: "Skyline Homes", site: "Hinjewadi project", sites: tList("Hinjewadi project, Baner towers, Resale desk"), role: "Sales head", team: 13, now: "12:00",
  focus: "Weekend site-visit push and 2 handovers",
  nav: tList("Dashboard, Leads, Inventory, Bookings, Reports"),
  kpis: tKpis(`
    14 | Site visits today | 6 done | ok | 2,4,6,9,14
    3 | Bookings | ₹2.7Cr value | ok | 0,1,1,2,3
    41 | New leads | 12 not called yet | warn | 10,18,25,33,41
    68% | Units sold | Tower B | ok | 61,63,65,66,68`),
  routines: tSop(`
    # Morning | 09:00–10:30
    Lead review and allocation to advisors | Kanes | 09:00 | ! x
    Sample flat clean and lights on | Ganesh | 09:30 | x
    Site safety walk for visitor route | Ganesh | 10:00 | c x
    # Visits | 10:30–18:00
    Call every new lead within 15 min | Tanvi | 11:00 | ! a
    Host scheduled site visits | Omkar | 12:00 | t
    Booking forms and token cheques logged | Tanvi | 15:00 | ! c
    Handover: flat B-1204 snag check | Ganesh | 16:00 | c
    # Close | 18:00–19:00
    Update CRM with visit feedback | Omkar | 18:00 | c
    Send brochure to today's visitors | Tanvi | 18:30 | a
    Lock sample flat and site office | Ganesh | 19:00 |`),
  tasks: tTasks(`
    Revise cost sheet for B-1104 | Tanvi | 13:00 | doing | High
    Chase bank loan approval for Mr Desai | Omkar | 11:00 | late | High
    Book photographer for Tower C | Kanes | 17:00 | todo | Low
    Fix leak in sample flat bathroom | Ganesh | 14:00 | todo | Medium
    Send RERA update to buyers | Kanes | 10:00 | done | Medium`),
  checks: tChecks(`
    RERA number on all ads | RERA rules | pass | Tanvi
    Visitor helmets and route signs | Site safety | pass | Ganesh
    Agreement stamp duty verified | Legal SOP | pending | Omkar
    Fire NOC copy at site office | Fire safety | fail | Ganesh`),
  alerts: tAlerts(`
    warn | 11:30 | 12 leads not called in 1h | From the property portal
    bad | 10:50 | Sample flat AC broken | Visits at 12:00 and 14:00
    info | 10:00 | Price revision from Monday | +3% on Tower B`),
  notes: tNotes(`
    Omkar | Yesterday | 19:15 | Desai family is ready to book if the loan clears. Bank wants salary slips.
    Ganesh | Today | 09:40 | Lift in Tower B under maintenance till 13:00. Use Tower A for visits.`),
  feed: tFeed(`
    11:48 | Tanvi | logged a ₹2L token for B-904
    11:30 | Portal | sent 9 new leads
    10:50 | Ganesh | reported AC fault in the sample flat
    10:02 | Ganesh | finished the safety walk
    09:05 | Kanes | allocated 29 leads`),
  table: tTable("Site visits", "Time, Visitor, Interest, Advisor, Status", `
    10:30 | Kulkarni family | 3 BHK, Tower B | Omkar | ok:Visited
    12:00 | Aisha & Imran | 2 BHK | Tanvi | info:On the way
    13:30 | Mr Desai | 3 BHK, B-1104 | Omkar | warn:Loan pending
    15:00 | Neha Joshi | 2 BHK | Tanvi | ok:Confirmed
    16:30 | Walk-in | Any | Omkar | bad:Unassigned`),
  chart: tChart("Leads by source", "leads", "Portal, Ads, Walk-in, Referral, Website, Events, Partners, Calls", "18, 9, 3, 4, 5, 0, 1, 1", "14, 10, 2, 3, 6, 2, 1, 2", "average", "28, 31, 25, 36, 44, 52, 41"),
};
