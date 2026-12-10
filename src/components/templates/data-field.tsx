import { tChart, tChecks, tAlerts, tFeed, tKpis, tList, tNotes, tSop, tTable, tTasks, type TplIndustry } from "./model";

/* Care, industrial, field and local-business industries. */

export const TPL_CLINIC: TplIndustry = {
  slug: "healthcare-clinic", layout: "queue", name: "Healthcare clinic", blurb: "Patient flow, room readiness, infection control and triage.", accent: "#A9CDF5",
  icon: "M9 3h6v6h6v6h-6v6H9v-6H3V9h6z",
  org: "CareFirst Clinic", site: "Indiranagar", sites: tList("Indiranagar, Whitefield, Tele-consults"), role: "Clinic manager", team: 19, now: "11:10",
  focus: "Flu vaccination drive, 60 slots",
  nav: tList("Dashboard, Appointments, Patients, Pharmacy, Reports"),
  kpis: tKpis(`
    96 | Appointments today | 11 walk-ins | ok | 20,42,60,80,96
    18 min | Avg wait time | +4 min | bad | 12,13,15,16,18
    7% | No-show rate | -2 pts | ok | 10,9,8,8,7
    34 | Flu shots given | of 60 | ok | 4,10,18,26,34`),
  routines: tSop(`
    # Opening | 07:30–09:00
    Rooms cleaned and disinfected | Sunita | 07:30 | ! c x
    Crash cart and oxygen checked | Dr Rao | 07:45 | ! c x
    Vaccine fridge 2–8°C logged | Anil | 08:00 | ! c x
    Reception system and queue live | Farah | 08:30 | x
    # Clinic hours | 09:00–17:00
    Triage walk-ins within 10 min | Nurse Joy | 10:00 | ! a
    Lab samples sent by 12:00 courier | Anil | 12:00 | c
    Call back abnormal results | Dr Rao | 14:00 | ! t
    # Close | 17:00–18:30
    Biomedical waste sealed and logged | Sunita | 17:30 | ! c
    Controlled drug count signed | Nurse Joy | 18:00 | ! c
    Tomorrow's list confirmed by SMS | Farah | 18:15 | a`),
  tasks: tTasks(`
    Restock gloves and syringes | Anil | 12:00 | doing | High
    Fix BP monitor in room 2 | Sunita | 10:30 | late | Medium
    Insurance pre-auth for Mr Iyer | Farah | 15:00 | todo | High
    Update vaccination consent form | Kanes | 16:00 | todo | Low
    Send weekly OPD report | Kanes | 10:00 | done | Medium`),
  checks: tChecks(`
    Vaccine cold chain log | NABH / cold chain | pass | Anil
    Hand hygiene audit | Infection control | pending | Nurse Joy
    Biomedical waste segregation | BMW rules 2016 | pass | Sunita
    Fire extinguisher pressure | Fire safety | fail | Sunita`),
  alerts: tAlerts(`
    bad | 10:55 | Wait time over 25 min | Dr Mehta running behind
    warn | 10:20 | Flu vaccine stock 26 doses left | Drive needs 60
    info | 09:30 | Lab courier at 12:00 sharp | Samples must be labelled`),
  notes: tNotes(`
    Nurse Joy | Yesterday | 18:10 | Two patients need a follow-up call about dressing changes.
    Dr Rao | Today | 08:05 | Oxygen cylinder B is at 30%. Replacement ordered.`),
  feed: tFeed(`
    11:02 | Farah | checked in 8 patients
    10:55 | Queue | wait time above 25 min
    10:20 | Anil | logged vaccine stock
    08:01 | Anil | logged fridge at 4.2°C
    07:32 | Sunita | finished room disinfection`),
  table: tTable("Appointments", "Time, Patient, Doctor, Reason, Status", `
    11:00 | Meena Iyer | Dr Rao | BP review | ok:In room
    11:15 | Kabir Shah | Dr Mehta | Fever | warn:Waiting 22 min
    11:30 | Lata Menon | Dr Rao | Diabetes | ok:Checked in
    11:45 | Arjun Das | Dr Mehta | Flu shot | info:Booked
    12:00 | Ruth Paul | Dr Rao | Follow-up | bad:No show`),
  chart: tChart("Patients by hour", "patients", "08, 09, 10, 11, 12, 13, 14, 15", "6, 14, 18, 9, 0, 0, 0, 0", "5, 12, 15, 16, 10, 8, 13, 12", "last Tuesday", "88, 92, 101, 85, 97, 54, 96"),
};

export const TPL_PHARMACY: TplIndustry = {
  slug: "pharmacy", layout: "ledger", name: "Pharmacy", blurb: "Prescriptions, cold chain, expiry checks and controlled drugs.", accent: "#8FD3C1",
  icon: "M8.5 15.5 15.5 8.5M7 17a4.2 4.2 0 0 1 0-6l4-4a4.2 4.2 0 0 1 6 6l-4 4a4.2 4.2 0 0 1-6 0Z",
  org: "MedPlus Corner", site: "Jayanagar", sites: tList("Jayanagar, JP Nagar, Delivery hub"), role: "Pharmacist in charge", team: 8, now: "10:30",
  focus: "Monthly expiry sweep and insulin restock",
  nav: tList("Dashboard, Prescriptions, Stock, Deliveries, Reports"),
  kpis: tKpis(`
    142 | Prescriptions filled | +10% vs avg | ok | 30,60,90,120,142
    ₹68k | Sales today | 54% of target | ok | 12,25,40,55,68
    9 | Items near expiry | ₹6,200 value | warn | 14,12,11,10,9
    3 | Out of stock | 1 is insulin | bad | 1,1,2,2,3`),
  routines: tSop(`
    # Opening | 08:00–09:00
    Fridge 2–8°C logged for insulin and vaccines | Deepa | 08:00 | ! c x
    Controlled drug register balance | Kanes | 08:15 | ! c x
    Online orders printed for picking | Varun | 08:30 | x
    # Day | 09:00–20:00
    Verify every Rx before dispensing | Kanes | 10:00 | ! c
    Expiry sweep: shelves A to D | Deepa | 11:00 | c a
    Distributor order by 14:00 | Varun | 14:00 | ! t
    Home deliveries out by 16:00 | Varun | 16:00 | t
    # Close | 20:00–21:30
    Cash and UPI reconciliation | Deepa | 20:30 | c
    Schedule H1 register signed | Kanes | 21:00 | ! c
    Fridge temp logged and alarm on | Deepa | 21:15 | !`),
  tasks: tTasks(`
    Return expired stock to distributor | Deepa | 15:00 | todo | Medium
    Order insulin glargine pens | Varun | 10:00 | late | High
    Call 4 patients for refill reminders | Deepa | 12:00 | doing | Medium
    Update price list after GST change | Kanes | 17:00 | todo | Low
    Renew drug licence display copy | Kanes | 09:00 | done | Low`),
  checks: tChecks(`
    Cold chain within 2–8°C | Drugs & Cosmetics Act | pass | Deepa
    Schedule H1 register | D&C Rules 65(9) | pending | Kanes
    Pharmacist on duty displayed | Pharmacy Act | pass | Kanes
    Expired stock quarantined | Store SOP | fail | Deepa`),
  alerts: tAlerts(`
    bad | 10:05 | Insulin glargine out of stock | 6 patients due this week
    warn | 09:40 | 9 items expire within 30 days | Mostly syrups
    info | 09:00 | Distributor delivery 15:00 | Order cut-off 14:00`),
  notes: tNotes(`
    Deepa | Closing | 21:20 | Fridge alarm went off at 20:50 for 5 min while restocking. Back to 4°C.
    Varun | Opening | 08:35 | 14 online orders, 3 need a prescription upload.`),
  feed: tFeed(`
    10:22 | Kanes | verified 18 prescriptions
    10:05 | Stock | insulin glargine hit zero
    09:40 | Deepa | started the expiry sweep
    08:16 | Kanes | balanced the CD register
    08:01 | Deepa | logged fridge at 4.6°C`),
  table: tTable("Stock watch", "Item, Batch, Expiry, Qty, Status", `
    Insulin glargine 100IU | GL2291 | Mar 2027 | 0 | bad:Out of stock
    Amoxicillin 500mg | AM8812 | Jan 2027 | 140 | ok:OK
    Cough syrup 100ml | CS1120 | Dec 2026 | 22 | warn:Expires soon
    Paracetamol 650mg | PC7781 | Aug 2027 | 600 | ok:OK
    Vitamin D3 60k | VD3310 | Dec 2026 | 15 | warn:Expires soon`),
  chart: tChart("Prescriptions by hour", "Rx", "08, 09, 10, 11, 12, 13, 14, 15", "12, 26, 31, 0, 0, 0, 0, 0", "10, 22, 28, 30, 24, 18, 20, 22", "average", "180, 172, 190, 168, 201, 120, 142"),
};

export const TPL_MANUFACTURING: TplIndustry = {
  slug: "manufacturing", layout: "board", name: "Manufacturing", blurb: "Shift start, OEE, quality holds, safety and maintenance.", accent: "#FFB38A",
  icon: "M3 20V10l5 3V10l5 3V6h4l1 14H3Z",
  org: "Precision Forge", site: "Chakan plant", sites: tList("Chakan plant, Line 1, Line 2, Paint shop"), role: "Plant manager", team: 120, now: "10:20",
  focus: "Ship 4,000 brake discs to Tata by 18:00",
  nav: tList("Dashboard, Production, Quality, Maintenance, Reports"),
  kpis: tKpis(`
    78% | OEE, shift A | target 82% | warn | 74,76,79,77,78
    1,860 | Units made | of 4,000 | ok | 300,700,1100,1500,1860
    1.4% | Scrap rate | +0.3 pts | bad | 1.0,1.1,1.2,1.3,1.4
    412 | Days without LTI | safety | ok | 408,409,410,411,412`),
  routines: tSop(`
    # Shift start | 06:00–07:00
    Safety talk and PPE check | Suresh | 06:00 | ! c x
    Machine start-up checklists Line 1–3 | Babu | 06:15 | ! x
    First-off part inspection | Rekha | 06:45 | ! c x
    Tier-1 meeting: plan vs actual | Kanes | 07:00 | t x
    # Production | 07:00–13:30
    Hourly output on the board | Babu | 09:00 | x
    SPC checks on bore diameter | Rekha | 10:00 | c a
    Autonomous maintenance: lube and clean | Suresh | 11:00 | c
    Quality hold review for lot 7712 | Rekha | 12:00 | !
    # Shift end | 13:30–14:00
    5S audit of the cell | Suresh | 13:30 | c
    Shift report and downtime reasons | Babu | 13:45 | ! a
    Handover to shift B lead | Kanes | 14:00 | !`),
  tasks: tTasks(`
    Replace worn insert on CNC-04 | Suresh | 11:00 | late | High
    Root cause for porosity on lot 7712 | Rekha | 13:00 | doing | High
    Order spindle bearings | Babu | 15:00 | todo | Medium
    Train 3 operators on new jig | Suresh | 16:00 | todo | Low
    Submit PPAP pack to customer | Kanes | 09:00 | done | High`),
  checks: tChecks(`
    Lock-out tag-out log | Factories Act / LOTO | pass | Suresh
    Calibration of gauges | IATF 16949 7.1.5 | pending | Rekha
    Fire hydrant pressure | Fire safety | pass | Suresh
    Chemical spill kit stocked | ISO 14001 | fail | Babu`),
  alerts: tAlerts(`
    bad | 10:02 | CNC-04 down, tool breakage | 25 min downtime so far
    warn | 09:30 | Lot 7712 on quality hold | Porosity on 12 parts
    info | 08:15 | Tata truck arrives at 17:00 | Dock 2`),
  notes: tNotes(`
    Babu | Shift C | 05:55 | Line 2 coolant topped up. CNC-04 made a noise near 05:00, watch it.
    Rekha | Shift A | 07:10 | First-off parts all OK. Gauge G-14 calibration due tomorrow.`),
  feed: tFeed(`
    10:12 | Suresh | started repair on CNC-04
    10:02 | MES | CNC-04 stopped: tool break
    09:30 | Rekha | put lot 7712 on hold
    07:05 | Kanes | ran the tier-1 meeting
    06:02 | Suresh | held the safety talk`),
  table: tTable("Lines", "Line, Product, Output, OEE, Status", `
    Line 1 | Brake disc 280mm | 740 | 84% | ok:Running
    Line 2 | Brake disc 300mm | 610 | 79% | ok:Running
    Line 3 | Hub flange | 510 | 68% | warn:Slow
    CNC-04 | Bore finishing | 0 | 0% | bad:Down
    Paint | Coating | 1,420 | 88% | ok:Running`),
  chart: tChart("Units per hour", "units", "06, 07, 08, 09, 10, 11, 12, 13", "180, 420, 460, 470, 330, 0, 0, 0", "200, 450, 460, 460, 450, 440, 430, 300", "plan", "3820, 3950, 4010, 3700, 3990, 2100, 1860"),
};

export const TPL_LOGISTICS: TplIndustry = {
  slug: "logistics-fleet", layout: "focus", name: "Logistics / Fleet", blurb: "Vehicle checks, dispatch, route delays and proof of delivery.", accent: "#9DB7FF",
  icon: "M3 6h11v10H3zM14 10h4l3 3v3h-7M7 18m-2 0a2 2 0 1 0 4 0a2 2 0 1 0-4 0M17 18m-2 0a2 2 0 1 0 4 0a2 2 0 1 0-4 0",
  org: "SwiftRoute", site: "Bhiwandi hub", sites: tList("Bhiwandi hub, Pune hub, Nashik depot"), role: "Fleet manager", team: 64, now: "10:00",
  focus: "312 drops across 28 routes",
  nav: tList("Dashboard, Dispatch, Fleet, Drivers, Reports"),
  kpis: tKpis(`
    94% | On-time deliveries | target 95% | warn | 96,95,95,94,94
    28 | Vehicles out | of 31 | ok | 10,18,24,27,28
    112 | Drops done | of 312 | ok | 10,40,70,95,112
    ₹9.2 | Cost per km | -₹0.3 | ok | 9.8,9.6,9.5,9.3,9.2`),
  routines: tSop(`
    # Pre-trip | 05:30–07:00
    Driver alcohol test and licence check | Prakash | 05:30 | ! c x
    Vehicle walk-around: tyres, lights, brakes | Salim | 05:45 | ! c x
    Load plan matched to routes | Rina | 06:15 | x
    Dispatch 28 routes | Rina | 07:00 | ! x
    # On the road | 07:00–17:00
    Track late routes and call drivers | Rina | 10:00 | ! a
    Reassign drops from broken-down van | Prakash | 11:00 | t
    Fuel card exceptions reviewed | Salim | 13:00 | c
    # Return | 17:00–20:00
    POD photos and signatures uploaded | Rina | 18:00 | c a
    Returns and failed drops checked in | Salim | 19:00 | t
    Vehicle defects logged for workshop | Prakash | 19:30 | ! c`),
  tasks: tTasks(`
    Tow van MH-04-KL-2231 | Prakash | 10:30 | doing | High
    Renew insurance for 3 trucks | Kanes | 09:00 | late | High
    Plan route for new Nashik client | Rina | 15:00 | todo | Medium
    Book tyre change for MH-12-QA-9087 | Salim | 16:00 | todo | Low
    Pay toll recharge | Salim | 08:00 | done | Low`),
  checks: tChecks(`
    Driver hours within limits | Motor Transport Workers Act | pass | Prakash
    PUC valid for all vehicles | Motor Vehicles Act | pending | Salim
    Speed alerts reviewed | Safety SOP | pass | Rina
    First-aid kit in every vehicle | Fleet SOP | fail | Salim`),
  alerts: tAlerts(`
    bad | 09:42 | Van MH-04-KL-2231 broke down | 14 drops at risk, Thane
    warn | 09:15 | Route 12 running 45 min late | Traffic on the Eastern Express Highway
    info | 08:00 | Monsoon warning after 16:00 | Expect delays`),
  notes: tNotes(`
    Salim | Night | 05:20 | Truck 9 brake pads replaced. Truck 14 still waiting for parts.
    Rina | Dispatch | 07:05 | Route 6 has a new loading gate at the client. Driver informed.`),
  feed: tFeed(`
    09:51 | Prakash | sent a tow truck to Thane
    09:42 | Telematics | van 2231 stopped, engine fault
    09:15 | GPS | route 12 behind schedule
    07:01 | Rina | dispatched 28 routes
    05:31 | Prakash | started driver checks`),
  table: tTable("Routes", "Route, Driver, Drops, ETA, Status", `
    R-06 | Mahesh | 14/22 | 15:10 | ok:On time
    R-12 | Javed | 6/18 | 17:40 | warn:45 min late
    R-15 | Sunil | 0/14 | — | bad:Breakdown
    R-19 | Anita | 11/12 | 11:30 | ok:On time
    R-22 | Kiran | 9/20 | 16:20 | info:In transit`),
  chart: tChart("Drops by hour", "drops", "07, 08, 09, 10, 11, 12, 13, 14", "14, 38, 46, 14, 0, 0, 0, 0", "16, 40, 48, 46, 42, 30, 34, 30", "plan", "298, 305, 287, 320, 331, 180, 112"),
};

export const TPL_WAREHOUSE: TplIndustry = {
  slug: "warehouse", layout: "xyroo", name: "Warehouse", blurb: "Inbound, picking waves, cycle counts and dock safety.", accent: "#F4D35E",
  icon: "M3 8l9-5 9 5v8l-9 5-9-5V8Zm0 0 9 5 9-5M12 13v8",
  org: "Nexa Fulfilment", site: "Hoskote DC", sites: tList("Hoskote DC, Inbound dock, Returns cage"), role: "Warehouse manager", team: 85, now: "11:00",
  focus: "Wave 3 must ship before the 16:00 truck",
  nav: tList("Dashboard, Inbound, Picking, Inventory, Reports"),
  kpis: tKpis(`
    6,420 | Units picked | 58% of plan | ok | 900,2100,3600,5100,6420
    99.6% | Pick accuracy | target 99.5% | ok | 99.4,99.5,99.5,99.6,99.6
    7 | Trucks to unload | 2 waiting 1h+ | warn | 3,5,6,8,7
    112 | Units per hour, per picker | +6 | ok | 98,102,106,110,112`),
  routines: tSop(`
    # Shift start | 06:00–07:00
    Safety brief and MHE checks | Mohan | 06:00 | ! c x
    Dock doors and levellers tested | Mohan | 06:20 | c x
    Release pick wave 1 | Lakshmi | 06:30 | ! x
    # Operations | 07:00–14:00
    Unload and GRN inbound trucks | Ramesh | 09:00 | t x
    Release wave 2 and 3 | Lakshmi | 10:30 | ! a
    Cycle count aisle 14–18 | Fatima | 12:00 | c
    Replenish forward pick faces | Ramesh | 13:00 | t
    # Shift end | 14:00–15:00
    Load and seal outbound trucks | Mohan | 14:30 | ! c
    Investigate stock variances | Fatima | 14:45 | c a
    Handover to shift B | Kanes | 15:00 | !`),
  tasks: tTasks(`
    Clear damaged pallets from bay 9 | Ramesh | 11:00 | late | Medium
    Recount SKU 88123 (variance -24) | Fatima | 12:30 | doing | High
    Book 2 temp pickers for Friday | Kanes | 16:00 | todo | Medium
    Fix scanner 17 battery | Mohan | 13:00 | todo | Low
    Send inbound plan to client | Kanes | 09:00 | done | Medium`),
  checks: tChecks(`
    Forklift pre-use checks | MHE safety | pass | Mohan
    Racking inspection | Racking SOP | pending | Mohan
    Fire exits and aisles clear | Fire safety | pass | Ramesh
    Temperature log for pharma zone | GDP | fail | Fatima`),
  alerts: tAlerts(`
    bad | 10:40 | Pharma zone at 26°C | Limit is 25°C
    warn | 10:10 | 2 trucks waiting over 1h | Dock 3 and 4 busy
    info | 09:00 | Client promo starts tomorrow | Expect +30% orders`),
  notes: tNotes(`
    Lakshmi | Night | 05:50 | Wave 1 is big, 2,300 lines. Started early with 4 extra pickers.
    Fatima | Day | 09:30 | SKU 88123 variance again. Possible mis-slot in aisle 16.`),
  feed: tFeed(`
    10:52 | Lakshmi | released wave 3
    10:40 | Sensor | pharma zone above 25°C
    10:10 | Yard | 2 trucks waiting over 1h
    09:05 | Ramesh | finished GRN for 3 trucks
    06:02 | Mohan | held the safety brief`),
  table: tTable("Pick waves", "Wave, Lines, Done, Cut-off, Status", `
    Wave 1 | 2,300 | 2,300 | 10:00 | ok:Shipped
    Wave 2 | 1,840 | 1,610 | 13:00 | ok:On track
    Wave 3 | 2,120 | 410 | 16:00 | warn:Behind
    Returns | 260 | 90 | 18:00 | info:In progress
    Wave 4 | 980 | 0 | 20:00 | info:Not started`),
  chart: tChart("Units picked per hour", "units", "06, 07, 08, 09, 10, 11, 12, 13", "880, 1240, 1450, 1500, 1350, 0, 0, 0", "900, 1200, 1400, 1450, 1450, 1300, 1200, 1100", "plan", "10200, 10800, 11050, 9900, 12400, 7600, 6420"),
};

export const TPL_CONSTRUCTION: TplIndustry = {
  slug: "construction", layout: "book", name: "Construction", blurb: "Toolbox talks, permits, concrete pours and site diary.", accent: "#FFB38A",
  icon: "M4 17h16M5 17a7 7 0 0 1 14 0M10 10V6h4v4",
  org: "Bharat Infra", site: "Tower C, Kharadi", sites: tList("Tower C Kharadi, Metro package 4, Villa site"), role: "Site manager", team: 140, now: "09:50",
  focus: "Slab pour on level 14 at 13:00",
  nav: tList("Dashboard, Programme, Permits, Materials, Reports"),
  kpis: tKpis(`
    186 | Workers on site | 12 subcontractors | ok | 150,170,180,184,186
    62% | Programme complete | 3 days behind | warn | 58,59,60,61,62
    0 | Incidents today | 41 near misses this month | ok | 0,0,0,0,0
    92 m³ | Concrete booked | level 14 slab | ok | 0,0,40,80,92`),
  routines: tSop(`
    # Site open | 07:00–08:30
    Toolbox talk and attendance | Harpreet | 07:00 | ! c x
    Scaffold and edge protection inspection | Vijay | 07:30 | ! c x
    Permits to work issued (hot work, height) | Harpreet | 08:00 | ! c x
    Crane pre-use check | Vijay | 08:15 | ! c
    # Works | 08:30–17:00
    Rebar inspection before pour | Engineer Patil | 11:00 | ! c
    Concrete pour level 14 | Engineer Patil | 13:00 | ! a
    Cube samples taken and labelled | Vijay | 13:30 | c
    Materials delivery: blocks and steel | Mustafa | 15:00 | t
    # Close | 17:00–18:00
    Site diary and progress photos | Engineer Patil | 17:00 | a
    Close permits and secure site | Harpreet | 17:45 | ! c`),
  tasks: tTasks(`
    Fix broken guardrail level 12 | Vijay | 09:00 | late | High
    Confirm pump truck arrival | Engineer Patil | 11:00 | doing | High
    Approve RFI-118 drawings | Kanes | 14:00 | todo | Medium
    Chase steel supplier invoice | Mustafa | 16:00 | todo | Low
    Weekly client progress report | Kanes | 09:00 | done | Medium`),
  checks: tChecks(`
    Workers wearing PPE | BOCW Act | pass | Harpreet
    Scaffold tags green | IS 3696 | pending | Vijay
    Hot work fire watch | Fire safety | pass | Harpreet
    Labour licences valid | Contract Labour Act | fail | Mustafa`),
  alerts: tAlerts(`
    bad | 09:20 | Guardrail missing on level 12 | Area barricaded
    warn | 09:00 | Rain forecast 15:00 | Pour must finish by 15:00
    info | 08:10 | Pump truck confirmed 12:30 | RMC plant Wagholi`),
  notes: tNotes(`
    Engineer Patil | Yesterday | 18:00 | Level 14 shuttering done. Rebar has 4 snags marked in red.
    Harpreet | Today | 07:20 | 2 new workers need induction before going up.`),
  feed: tFeed(`
    09:41 | Vijay | barricaded level 12 east edge
    09:20 | Harpreet | logged a near miss
    08:05 | Harpreet | issued 6 permits
    07:32 | Vijay | passed scaffold inspection, 2 tags red
    07:02 | Harpreet | held the toolbox talk`),
  table: tTable("Permits to work", "Permit, Area, Contractor, Expires, Status", `
    PTW-441 Hot work | Level 13 | Steelcraft | 17:00 | ok:Active
    PTW-442 Work at height | Level 14 | Shuttering Co | 17:00 | ok:Active
    PTW-443 Crane lift | Tower crane 1 | Bharat Infra | 18:00 | warn:Inspection due
    PTW-444 Excavation | Basement ramp | EarthWorks | 12:00 | info:Pending
    PTW-445 Electrical | Level 10 | PowerLine | — | bad:Suspended`),
  chart: tChart("Labour on site", "workers", "07, 08, 09, 10, 11, 12, 13, 14", "120, 176, 186, 0, 0, 0, 0, 0", "130, 170, 180, 182, 182, 150, 178, 176", "average", "172, 180, 176, 168, 190, 140, 186"),
};

export const TPL_SCHOOL: TplIndustry = {
  slug: "school-education", layout: "focus", name: "School / Education", blurb: "Gate duty, attendance, timetable cover and safeguarding.", accent: "#B5D8A6",
  icon: "M2 9l10-5 10 5-10 5L2 9Zm4 2v5c3 2 9 2 12 0v-5",
  org: "Greenfield Public School", site: "Senior wing", sites: tList("Senior wing, Junior wing, Transport"), role: "Vice principal", team: 74, now: "10:15",
  focus: "Class 10 pre-board exams, period 3 and 4",
  nav: tList("Dashboard, Attendance, Timetable, Students, Reports"),
  kpis: tKpis(`
    94.2% | Student attendance | 62 absent | ok | 92,93,94,94,94.2
    5 | Teachers absent | 4 covered | warn | 2,3,4,5,5
    18 | Buses on route | all arrived | ok | 18,18,18,18,18
    3 | Parent requests | 1 urgent | warn | 1,2,2,3,3`),
  routines: tSop(`
    # Before school | 07:00–08:00
    Gate duty and visitor log | Mr Thomas | 07:15 | ! c x
    Buses arrived and headcount matched | Mrs Pillai | 07:45 | ! x
    Arrange cover for absent teachers | Kanes | 07:50 | ! x
    Assembly | Mr Thomas | 08:00 | x
    # School day | 08:00–14:30
    Attendance marked by period 1 | Mrs Pillai | 08:45 | c x
    Call parents of unexplained absences | Office | 10:00 | ! a
    Pre-board exam invigilation | Ms Fernandes | 10:30 | ! c
    Lunch supervision | Mr Thomas | 12:30 | t
    # Dismissal | 14:30–15:30
    Bus dispatch and early pickups | Mrs Pillai | 14:30 | ! c
    Lost property and classroom lock-up | Mr Thomas | 15:15 |
    Safeguarding log reviewed | Kanes | 15:30 | ! c a`),
  tasks: tTasks(`
    Approve field trip consent forms | Kanes | 12:00 | todo | Medium
    Fix projector in room 204 | Mr Thomas | 09:00 | late | Low
    Print exam papers for period 4 | Ms Fernandes | 10:00 | doing | High
    Reply to parent about bullying concern | Kanes | 11:00 | todo | High
    Publish next week's timetable | Mrs Pillai | 09:00 | done | Medium`),
  checks: tChecks(`
    Visitor log and ID badges | Child safety policy | pass | Mr Thomas
    Bus attendants on every bus | Transport policy | pass | Mrs Pillai
    Fire drill this term | Fire safety | pending | Mr Thomas
    Exam papers sealed and logged | Board rules | pass | Ms Fernandes`),
  alerts: tAlerts(`
    bad | 09:50 | Unexplained absence: Class 6B | 2 students, parents not reached
    warn | 08:20 | Period 5 cover missing | Physics, Class 9A
    info | 08:00 | PTA meeting at 16:00 | Auditorium`),
  notes: tNotes(`
    Mrs Pillai | Yesterday | 15:40 | Bus 7 was 20 min late, driver says roadworks on Link Road.
    Mr Thomas | Today | 07:30 | Delivery van parked in the drop-off lane again. Spoke to the vendor.`),
  feed: tFeed(`
    10:08 | Office | called 7 parents
    09:50 | Attendance | flagged 2 unexplained absences in 6B
    08:46 | Mrs Pillai | closed period 1 attendance
    07:52 | Kanes | arranged 4 covers
    07:16 | Mr Thomas | opened the gate`),
  table: tTable("Cover today", "Period, Class, Subject, Covered by, Status", `
    P2 | 8C | Maths | Ms Rao | ok:Covered
    P3 | 10A | Pre-board | Ms Fernandes | ok:Invigilating
    P4 | 7B | English | Mr Singh | ok:Covered
    P5 | 9A | Physics | — | bad:Needs cover
    P6 | 6B | Art | Library period | info:Self study`),
  chart: tChart("Attendance by class", "% present", "6, 7, 8, 9, 10, 11, 12, Staff", "92, 95, 96, 94, 97, 93, 91, 93", "94, 95, 95, 95, 96, 94, 92, 96", "term average", "95, 94, 93, 95, 92, 0, 94"),
};

export const TPL_GYM: TplIndustry = {
  slug: "gym-fitness", layout: "xyroo", name: "Gym / Fitness", blurb: "Open-up checks, classes, PT sessions and member follow-ups.", accent: "#F5B9C4",
  icon: "M6 7v10M3 9v6M18 7v10M21 9v6M6 12h12",
  org: "Pulse Fitness", site: "Koramangala", sites: tList("Koramangala, HSR Layout, Online classes"), role: "Club manager", team: 15, now: "10:30",
  focus: "Membership drive: 20 trials booked",
  nav: tList("Dashboard, Members, Classes, Trainers, Reports"),
  kpis: tKpis(`
    286 | Check-ins | peak at 07:00 | ok | 60,140,210,250,286
    82% | Class fill rate | 9 classes today | ok | 74,78,80,81,82
    20 | Trials booked | 6 converted this week | ok | 8,11,15,18,20
    14 | Renewals due | ₹1.1L at risk | warn | 20,18,16,15,14`),
  routines: tSop(`
    # Open-up | 05:30–06:30
    Lights, AC and music on | Raju | 05:30 | x
    Equipment safety walk | Coach Ana | 05:45 | ! c x
    Pool chemistry logged | Raju | 06:00 | ! c x
    # Day | 06:30–21:00
    Welcome and induct trial members | Sneha | 10:00 | t
    Clean and sanitise high-touch kit | Raju | 11:00 | c
    Call renewals due this week | Sneha | 12:00 | ! a
    HIIT class 18:00 set-up | Coach Ana | 17:45 | t
    # Close | 21:00–22:00
    Towels and lockers cleared | Raju | 21:15 |
    Cash and POS closed | Sneha | 21:30 | c
    Alarm on and lock-up | Raju | 22:00 | !`),
  tasks: tTasks(`
    Repair treadmill 6 | Raju | 10:00 | late | High
    Post this week's class schedule | Sneha | 12:00 | doing | Medium
    Plan trainer rota for December | Kanes | 16:00 | todo | Medium
    Order protein bars for the café | Sneha | 15:00 | todo | Low
    Reply to member complaint about showers | Kanes | 09:00 | done | Medium`),
  checks: tChecks(`
    Defibrillator charged | First aid policy | pass | Coach Ana
    Pool chlorine 1–3 ppm | Pool safety | pass | Raju
    Trainers' CPR certificates valid | Staff policy | pending | Kanes
    Emergency stop on treadmills | Equipment SOP | fail | Raju`),
  alerts: tAlerts(`
    warn | 10:05 | Treadmill 6 out of order | 3 members reported it
    bad | 09:40 | Shower hot water down | Women's changing room
    info | 09:00 | Yoga class full | Waitlist of 6`),
  notes: tNotes(`
    Raju | Opening | 05:50 | Pool pH was low, added buffer. Recheck at 12:00.
    Sneha | Yesterday | 21:20 | Two trial members loved the HIIT class, follow up today.`),
  feed: tFeed(`
    10:22 | Sneha | converted a trial to annual
    10:05 | Raju | tagged treadmill 6 out of order
    09:40 | Member app | reported no hot water
    07:00 | Doors | 92 check-ins in an hour
    05:31 | Raju | opened the club`),
  table: tTable("Classes today", "Time, Class, Coach, Booked, Status", `
    06:00 | Strength | Coach Ana | 18/20 | ok:Done
    07:30 | Spin | Coach Dev | 22/22 | ok:Done
    09:00 | Yoga | Coach Mira | 25/25 | warn:Waitlist 6
    18:00 | HIIT | Coach Ana | 16/24 | info:Open
    19:30 | Boxing | Coach Dev | 9/16 | info:Open`),
  chart: tChart("Check-ins by hour", "members", "05, 06, 07, 08, 09, 10, 11, 12", "24, 88, 92, 46, 28, 8, 0, 0", "20, 80, 95, 50, 30, 22, 18, 20", "last Tuesday", "410, 395, 402, 388, 360, 450, 286"),
};

export const TPL_SALON: TplIndustry = {
  slug: "salon-spa", layout: "book", name: "Salon / Spa", blurb: "Bookings, station hygiene, therapist schedule and retail.", accent: "#CDBEF6",
  icon: "M6 7m-2.5 0a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0M6 17m-2.5 0a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0M8 8l12 9M8 16 20 7",
  org: "Lotus Salon & Spa", site: "Bandra", sites: tList("Bandra, Juhu, Home services"), role: "Salon manager", team: 11, now: "12:20",
  focus: "Bridal party of 5 from 14:00",
  nav: tList("Dashboard, Bookings, Clients, Stock, Reports"),
  kpis: tKpis(`
    38 | Appointments | 92% of chairs booked | ok | 20,26,30,35,38
    ₹54k | Revenue so far | 48% of target | ok | 8,18,30,42,54
    ₹6,800 | Retail sales | +22% | ok | 2,3,4.5,5.6,6.8
    2 | Late cancellations | ₹3,400 lost | bad | 0,1,1,2,2`),
  routines: tSop(`
    # Opening | 09:30–10:30
    Stations cleaned and tools sterilised | Rekha | 09:30 | ! c x
    Towels and robes stocked | Pinky | 09:45 | x
    Confirm today's bookings by WhatsApp | Zoya | 10:00 | t x
    # Day | 10:30–20:00
    Bridal room set-up and trial look | Rekha | 13:30 | ! a
    Patch test for colour clients | Pinky | 12:00 | ! c
    Restock retail shelf | Zoya | 15:00 | t
    Fill gaps with walk-ins and offers | Zoya | 16:00 | a
    # Close | 20:00–21:00
    Sterilise tools, log autoclave cycle | Rekha | 20:15 | ! c
    Day-end cash and tips split | Zoya | 20:45 | c
    Laundry pick-up booked | Pinky | 21:00 |`),
  tasks: tTasks(`
    Order hair colour shades 6.1 and 7.3 | Zoya | 11:00 | late | High
    Fix hood dryer 2 | Pinky | 14:00 | todo | Low
    Share bridal package with 3 leads | Zoya | 17:00 | todo | Medium
    Train new therapist on facial menu | Rekha | 16:00 | doing | Medium
    Update Google listing photos | Kanes | 10:00 | done | Low`),
  checks: tChecks(`
    Autoclave cycle log | Hygiene SOP | pass | Rekha
    Patch tests recorded | Colour safety | pending | Pinky
    Single-use items disposed | Hygiene SOP | pass | Pinky
    Product batch expiry | Stock SOP | fail | Zoya`),
  alerts: tAlerts(`
    warn | 12:05 | Colour 6.1 almost out | 2 bookings need it today
    bad | 11:30 | Late cancel: 15:00 keratin | ₹3,400 slot empty
    info | 10:15 | Bridal party confirmed | 5 looks, 14:00–18:00`),
  notes: tNotes(`
    Rekha | Yesterday | 20:30 | Bride wants a softer look than the trial. Photos are in the group.
    Zoya | Today | 10:10 | 4 clients asked about the winter facial offer.`),
  feed: tFeed(`
    12:12 | Zoya | filled the 13:00 gap with a walk-in
    11:30 | Bookings | 15:00 keratin cancelled
    10:40 | Pinky | did 3 patch tests
    10:01 | Zoya | confirmed 36 bookings
    09:32 | Rekha | ran the autoclave`),
  table: tTable("Bookings", "Time, Client, Service, Stylist, Status", `
    12:30 | Ritika S. | Balayage | Rekha | ok:In chair
    13:00 | Walk-in | Haircut | Pinky | ok:Checked in
    14:00 | Bridal party (5) | Bridal looks | Rekha | warn:Room set-up
    15:00 | — | Keratin | Pinky | bad:Cancelled
    16:30 | Farah N. | Facial | Zoya | info:Confirmed`),
  chart: tChart("Chair use by hour", "chairs in use", "10, 11, 12, 13, 14, 15, 16, 17", "4, 6, 7, 0, 0, 0, 0, 0", "3, 5, 6, 6, 7, 7, 8, 8", "last Tuesday", "32, 30, 35, 36, 41, 48, 38"),
};

export const TPL_AUTO: TplIndustry = {
  slug: "auto-dealership", layout: "queue", name: "Auto dealership", blurb: "Showroom, test drives, service bay and deliveries.", accent: "#9DB7FF",
  icon: "M5 16h14M4 16v-4l2-5h12l2 5v4M7 18m-1.5 0a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0-3 0M17 18m-1.5 0a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0-3 0",
  org: "Explicit Cars", site: "Andheri showroom", sites: tList("Andheri showroom, Service centre, Used cars"), role: "Dealer principal", team: 38, now: "11:30",
  focus: "6 deliveries and a weekend test-drive event",
  nav: tList("Dashboard, Leads, Inventory, Service, Reports"),
  kpis: tKpis(`
    23 | Walk-ins | 9 test drives | ok | 4,9,14,19,23
    6 | Deliveries today | 2 done | ok | 0,1,1,2,2
    41 | Cars in service | 8 ready | ok | 30,34,38,40,41
    3 | Leads not called | over 2h | bad | 0,1,2,3,3`),
  routines: tSop(`
    # Opening | 09:00–10:00
    Showroom cars cleaned and charged | Sandeep | 09:00 | x
    Test-drive cars fuelled, docs in glovebox | Sandeep | 09:15 | ! c x
    Morning huddle: deliveries and targets | Kanes | 09:30 | t x
    # Day | 10:00–19:00
    Call every new lead within 1 hour | Aisha | 11:00 | ! a
    Delivery bay: PDI and paperwork | Mahesh | 12:00 | ! c
    Service: update customers on job status | Neeta | 13:00 | a
    Finance approvals chased | Aisha | 15:00 | t
    # Close | 19:00–20:00
    Keys counted and locked in safe | Sandeep | 19:15 | ! c
    Update DMS with today's sales | Aisha | 19:30 | c
    Tomorrow's delivery list confirmed | Mahesh | 19:45 | t`),
  tasks: tTasks(`
    Fix scratch on SUV before 15:00 delivery | Mahesh | 13:00 | doing | High
    Register 2 cars at RTO | Mahesh | 11:00 | late | High
    Plan weekend test-drive event | Kanes | 17:00 | todo | Medium
    Order floor mats for 4 cars | Neeta | 16:00 | todo | Low
    Approve trade-in valuation | Kanes | 10:00 | done | Medium`),
  checks: tChecks(`
    Test-drive licence copies | Motor Vehicles Act | pass | Sandeep
    Key register balanced | Security SOP | pending | Sandeep
    Pre-delivery inspection signed | OEM PDI | pass | Mahesh
    Waste oil disposal log | Pollution control | fail | Neeta`),
  alerts: tAlerts(`
    bad | 11:10 | 3 web leads waiting 2h+ | From the brand website
    warn | 10:40 | Delivery car has a scratch | 15:00 handover
    info | 10:00 | 4 new cars arriving at 16:00 | Truck from the factory`),
  notes: tNotes(`
    Aisha | Yesterday | 19:30 | Mr Kapoor wants the white variant, check stock at the Thane yard.
    Mahesh | Today | 09:40 | RTO slot moved to 14:00. Two registrations will be late.`),
  feed: tFeed(`
    11:22 | Aisha | booked 2 test drives
    11:10 | CRM | 3 leads waiting over 2h
    10:40 | Mahesh | found a scratch on the delivery SUV
    10:05 | Neeta | sent 12 service updates
    09:31 | Kanes | ran the huddle`),
  table: tTable("Deliveries", "Time, Customer, Model, Advisor, Status", `
    10:30 | R. Menon | Hatchback ZX | Aisha | ok:Delivered
    11:00 | S. Gill | Sedan LX | Aisha | ok:Delivered
    13:00 | P. Rao | SUV Plus | Ravi | info:PDI done
    15:00 | N. Kapoor | SUV Max | Ravi | warn:Paint touch-up
    17:00 | A. Khan | EV One | Aisha | bad:RTO pending`),
  chart: tChart("Walk-ins by hour", "visitors", "10, 11, 12, 13, 14, 15, 16, 17", "8, 11, 4, 0, 0, 0, 0, 0", "6, 9, 7, 5, 6, 8, 10, 9", "last Tuesday", "48, 41, 52, 44, 60, 94, 23"),
};

export const TPL_AGRI: TplIndustry = {
  slug: "agriculture", layout: "ledger", name: "Agriculture", blurb: "Irrigation, crop scouting, harvest logs and pack-house.", accent: "#B5D8A6",
  icon: "M12 21V11M12 11C12 6 8 4 4 4c0 5 3 7 8 7Zm0 0c0-4 3-6 8-6 0 4-3 6-8 6Z",
  org: "Sahyadri Greens", site: "Nashik farms", sites: tList("Nashik farms, Pack-house, Nursery"), role: "Farm manager", team: 52, now: "09:30",
  focus: "Grape harvest, block 4 and 5",
  nav: tList("Dashboard, Fields, Harvest, Inputs, Reports"),
  kpis: tKpis(`
    6.2 t | Harvested today | of 14 t plan | ok | 0.5,1.8,3.4,5.0,6.2
    32% | Soil moisture, block 4 | target 30–40% | ok | 28,29,31,32,32
    17.5° | Brix, block 5 | ready above 17° | ok | 16.4,16.8,17.1,17.3,17.5
    2 | Pest alerts | thrips on block 2 | bad | 0,1,1,2,2`),
  routines: tSop(`
    # Dawn | 05:30–07:00
    Weather and spray window check | Kanes | 05:30 | ! x
    Workers' attendance and gang allocation | Ganpat | 06:00 | x
    Tools, crates and first-aid kits issued | Sakhu | 06:15 | c x
    # Field work | 07:00–15:00
    Drip irrigation run, block 1–3 | Ganpat | 07:00 | ! a x
    Pest scouting: 20 vines per block | Dr Patil | 09:00 | ! c
    Harvest block 4 and 5 into crates | Ganpat | 10:00 | t
    Pre-cool harvested grapes within 2h | Sakhu | 12:00 | ! c
    # Close | 15:00–17:00
    Spray log with PHI recorded | Dr Patil | 15:00 | ! c
    Pack-house dispatch to cold chain | Sakhu | 16:00 | t a
    Equipment washed and stored | Ganpat | 17:00 |`),
  tasks: tTasks(`
    Repair drip line leak in block 3 | Ganpat | 08:00 | late | High
    Book reefer truck for Thursday | Sakhu | 12:00 | doing | High
    Order sulphur and bio-stimulant | Dr Patil | 15:00 | todo | Medium
    Pay casual labour wages | Kanes | 17:00 | todo | Medium
    Upload GlobalGAP records | Kanes | 09:00 | done | Low`),
  checks: tChecks(`
    Pre-harvest interval respected | GlobalGAP CB 7.6 | pass | Dr Patil
    Pesticide store locked | GlobalGAP | pass | Sakhu
    Worker hygiene and toilets | GlobalGAP AF 3 | pending | Sakhu
    Residue test for export lot | APEDA | pending | Dr Patil`),
  alerts: tAlerts(`
    bad | 09:05 | Thrips found on block 2 | 6 of 20 vines
    warn | 08:20 | Drip leak in block 3 | Pressure down 18%
    info | 06:00 | Rain 40% chance after 16:00 | Finish harvest early`),
  notes: tNotes(`
    Ganpat | Yesterday | 17:10 | Block 4 rows 1–12 done. Crates short, borrowed 80 from the nursery.
    Dr Patil | Today | 07:40 | Brix on block 5 is ready. Start there after 10:00.`),
  feed: tFeed(`
    09:22 | Ganpat | started harvest in block 4
    09:05 | Dr Patil | logged a thrips alert
    08:20 | Sensor | drip pressure drop in block 3
    07:02 | Ganpat | started irrigation
    05:32 | Kanes | checked the spray window`),
  table: tTable("Blocks", "Block, Crop, Stage, Next action, Status", `
    Block 1 | Thompson grapes | Fruit set | Irrigate | ok:Healthy
    Block 2 | Sharad grapes | Veraison | Spray for thrips | bad:Pest alert
    Block 3 | Thompson grapes | Fruit set | Fix drip leak | warn:Leak
    Block 4 | Crimson grapes | Harvest | Pick rows 13–30 | ok:Harvesting
    Block 5 | Thompson grapes | Ready | Start harvest | info:Next`),
  chart: tChart("Crates harvested", "crates", "07, 08, 09, 10, 11, 12, 13, 14", "40, 120, 150, 0, 0, 0, 0, 0", "60, 140, 170, 180, 170, 120, 100, 80", "plan", "780, 820, 900, 860, 940, 0, 310"),
};
