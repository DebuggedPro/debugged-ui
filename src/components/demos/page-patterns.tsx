"use client";
import { useState } from "react";
import { Pair, useOpt, type Variant } from "./shared";
import { Checks, Chips, Otp, Qty, SaveButton, Seg, Select, Sw } from "./page-controls";
import { Field, Pass } from "./page-overlays";

const split = (s: string) => s.split(",").map((x) => x.trim()).filter(Boolean);

/* Blocks made only from the existing controls: fields, password, switch, select,
   chips, segmented control, checkbox and radio, quantity, OTP and the action button. */

function SignInForm({ v }: { v: Variant }) {
  return (
    <div className="p-block">
      <h3 className="p-block__h">{useOpt("Title", "Sign in")}</h3>
      <p className="p-block__p">{useOpt("Subtitle", "Use the email you signed up with.")}</p>
      <Field v={v} label={useOpt("Email label", "Email")} hint={useOpt("Email hint", "We'll send the receipt here.")} kind="email" />
      <Pass v={v} />
      <div className="p-sw-list"><Sw v={v} label={useOpt("Remember", "Remember this device")} init /></div>
      <SaveButton v={v} onReq={() => {}} words={{ idle: useOpt("Button", "Sign in"), saving: "Signing in", saved: "Welcome back" }} />
    </div>
  );
}
export function SignInPage() { return <Pair>{(v) => <SignInForm v={v} />}</Pair>; }

function Contact({ v }: { v: Variant }) {
  return (
    <div className="p-block">
      <h3 className="p-block__h">{useOpt("Title", "Contact")}</h3>
      <p className="p-block__p">{useOpt("Subtitle", "We reply within one working day.")}</p>
      <Field v={v} label={useOpt("Name label", "Name")} hint={useOpt("Name hint", "3 to 16 letters or numbers.")} kind="user" />
      <Field v={v} label={useOpt("Email label", "Email")} hint={useOpt("Email hint", "So we can write back.")} kind="email" />
      <Select v={v} initial={0} label={useOpt("Topic label", "Topic")} options={useOpt("Topics", "A new project|Tell us what you need\nSomething broken|We'll look today\nA press enquiry|For interviews")} />
      <SaveButton v={v} onReq={() => {}} words={{ idle: useOpt("Button", "Send message"), saving: "Sending", saved: "Message sent" }} />
    </div>
  );
}
export function ContactFormPage() { return <Pair>{(v) => <Contact v={v} />}</Pair>; }

function Invite({ v }: { v: Variant }) {
  return (
    <div className="p-block">
      <h3 className="p-block__h">{useOpt("Title", "Invite a teammate")}</h3>
      <p className="p-block__p">{useOpt("Subtitle", "They get a link that expires in seven days.")}</p>
      <Field v={v} label={useOpt("Email label", "Work email")} hint={useOpt("Email hint", "Use their work address.")} kind="email" />
      <Select v={v} initial={1} label={useOpt("Role label", "Role")} options={useOpt("Roles", "Admin|Can change billing\nEditor|Can edit and publish\nViewer|Can look, not change")} />
      <SaveButton v={v} onReq={() => {}} words={{ idle: useOpt("Button", "Send invite"), saving: "Sending", saved: "Invite sent" }} />
    </div>
  );
}
export function TeamInvitePage() { return <Pair>{(v) => <Invite v={v} />}</Pair>; }

function Buy({ v }: { v: Variant }) {
  return (
    <div className="p-block">
      <h3 className="p-block__h">{useOpt("Title", "Everyday tote")}</h3>
      <p className="p-block__p">{useOpt("Subtitle", "Canvas, made in small batches.")}</p>
      <Chips v={v} label={useOpt("Sizes label", "Size")} options={useOpt("Sizes", "Small, Medium, Large")} />
      <div className="p-block__row">
        <span className="p-price">{useOpt("Price", "$48")}</span>
        <Qty v={v} />
      </div>
    </div>
  );
}
export function BuyBoxPage() { return <Pair>{(v) => <Buy v={v} />}</Pair>; }

function CheckoutForm({ v }: { v: Variant }) {
  return (
    <div className="p-block">
      <h3 className="p-block__h">{useOpt("Title", "Checkout")}</h3>
      <p className="p-block__p">{useOpt("Subtitle", "How should we send it?")}</p>
      <Checks v={v} allLabel={useOpt("Select all", "All extras")} />
      <SaveButton v={v} onReq={() => {}} words={{ idle: useOpt("Button", "Place order"), saving: "Placing", saved: "Order placed" }} />
    </div>
  );
}
export function CheckoutPage() { return <Pair>{(v) => <CheckoutForm v={v} />}</Pair>; }

function Verify({ v }: { v: Variant }) {
  return (
    <div className="p-block">
      <h3 className="p-block__h">{useOpt("Title", "Check your email")}</h3>
      <p className="p-block__p">{useOpt("Subtitle", "We sent a code that lasts ten minutes.")}</p>
      <Otp v={v} label={useOpt("Label", "Enter the 6-digit code")} note={useOpt("Note", "Try 123456. Any other code shakes.")} />
      <SaveButton v={v} onReq={() => {}} words={{ idle: useOpt("Button", "Verify"), saving: "Checking", saved: "Verified" }} />
    </div>
  );
}
export function VerifyCodePage() { return <Pair>{(v) => <Verify v={v} />}</Pair>; }

function Filters({ v }: { v: Variant }) {
  return (
    <div className="p-block">
      <h3 className="p-block__h">{useOpt("Title", "Orders")}</h3>
      <Seg v={v} choices={split(useOpt("Views", "List, Board, Calendar"))} />
      <Chips v={v} label={useOpt("Filter label", "Status")} options={useOpt("Filters", "Open, Paid, Refunded, Draft")} />
    </div>
  );
}
export function ListFiltersPage() { return <Pair>{(v) => <Filters v={v} />}</Pair>; }

function Plan({ v }: { v: Variant }) {
  const cycles = split(useOpt("Cycles", "Monthly, Yearly"));
  const prices = split(useOpt("Prices", "$12, $96"));
  const periods = split(useOpt("Periods", "/ month, / year"));
  const [cycle, setCycle] = useState(0);
  return (
    <div className="p-block">
      <h3 className="p-block__h">{useOpt("Title", "Pro")}</h3>
      <p className="p-block__p">{useOpt("Subtitle", "For a team that ships every week.")}</p>
      <Seg v={v} choices={cycles} initial={0} onPick={setCycle} />
      <span className="p-price">{prices[cycle] ?? prices[0]}<small>{periods[cycle] ?? ""}</small></span>
      <SaveButton v={v} onReq={() => {}} words={{ idle: useOpt("Button", "Start plan"), saving: "Starting", saved: "You're in" }} />
    </div>
  );
}
export function PlanPickerPage() { return <Pair>{(v) => <Plan v={v} />}</Pair>; }

function Account({ v }: { v: Variant }) {
  return (
    <div className="p-block">
      <h3 className="p-block__h">{useOpt("Title", "Account")}</h3>
      <p className="p-block__p">{useOpt("Subtitle", "How you appear, and what we send you.")}</p>
      <Field v={v} label={useOpt("Name label", "Display name")} hint={useOpt("Name hint", "This is what teammates see.")} kind="user" />
      <div className="p-sw-list">
        <Sw v={v} label={useOpt("Switch 1", "Email me product updates")} init />
        <Sw v={v} label={useOpt("Switch 2", "Weekly summary")} init={false} />
        <Sw v={v} label={useOpt("Switch 3", "Offers from partners")} init={false} />
      </div>
      <SaveButton v={v} onReq={() => {}} words={{ idle: useOpt("Button", "Save settings"), saving: "Saving", saved: "Saved" }} />
    </div>
  );
}
export function AccountSettingsPage() { return <Pair>{(v) => <Account v={v} />}</Pair>; }

/* Website blocks */

function Newsletter({ v }: { v: Variant }) {
  return (
    <div className="p-block">
      <h3 className="p-block__h">{useOpt("Title", "A short letter")}</h3>
      <p className="p-block__p">{useOpt("Subtitle", "One note a month. No offers, no noise.")}</p>
      <Field v={v} label={useOpt("Email label", "Email")} hint={useOpt("Email hint", "Where should we send it?")} kind="email" />
      <SaveButton v={v} onReq={() => {}} words={{ idle: useOpt("Button", "Join the list"), saving: "Joining", saved: "You're on the list" }} />
    </div>
  );
}
export function NewsletterPage() { return <Pair>{(v) => <Newsletter v={v} />}</Pair>; }

function CookieBar({ v }: { v: Variant }) {
  return (
    <div className="p-block">
      <h3 className="p-block__h">{useOpt("Title", "Cookies")}</h3>
      <p className="p-block__p">{useOpt("Subtitle", "We use a few to keep you signed in, and one to see which pages help.")}</p>
      <div className="p-sw-list">
        <Sw v={v} label={useOpt("Switch 1", "Keep me signed in")} init />
        <Sw v={v} label={useOpt("Switch 2", "Allow analytics")} init={false} />
      </div>
      <SaveButton v={v} onReq={() => {}} words={{ idle: useOpt("Button", "Save choice"), saving: "Saving", saved: "Choice saved" }} />
    </div>
  );
}
export function CookieNoticePage() { return <Pair>{(v) => <CookieBar v={v} />}</Pair>; }

function SiteSearch({ v }: { v: Variant }) {
  return (
    <div className="p-block">
      <h3 className="p-block__h">{useOpt("Title", "Search the site")}</h3>
      <p className="p-block__p">{useOpt("Subtitle", "Look through guides, components and templates.")}</p>
      <Field v={v} label={useOpt("Name label", "Search")} hint={useOpt("Name hint", "3 to 16 letters or numbers.")} kind="user" />
      <Chips v={v} label={useOpt("Filter label", "Look in")} options={useOpt("Filters", "Guides, Components, Templates")} />
      <SaveButton v={v} onReq={() => {}} words={{ idle: useOpt("Button", "Search"), saving: "Searching", saved: "Results ready" }} />
    </div>
  );
}
export function SiteSearchPage() { return <Pair>{(v) => <SiteSearch v={v} />}</Pair>; }

/* Admin blocks */

function Metrics({ v }: { v: Variant }) {
  const stats = [split(useOpt("Stat 1", "12.4k, Sales")), split(useOpt("Stat 2", "86, Orders")), split(useOpt("Stat 3", "14, Waiting"))];
  return (
    <div className="p-block">
      <h3 className="p-block__h">{useOpt("Title", "This week")}</h3>
      <p className="p-block__p">{useOpt("Subtitle", "The numbers a team checks before the day starts.")}</p>
      <Seg v={v} choices={split(useOpt("Views", "Today, Week, Month"))} initial={1} />
      <div className="p-metrics">
        {stats.map((pair, i) => <div key={i}><b>{pair[0] ?? ""}</b><span>{pair[1] ?? ""}</span></div>)}
      </div>
      <SaveButton v={v} onReq={() => {}} words={{ idle: useOpt("Button", "Export"), saving: "Exporting", saved: "File ready" }} />
    </div>
  );
}
export function MetricStripPage() { return <Pair>{(v) => <Metrics v={v} />}</Pair>; }

function Approval({ v }: { v: Variant }) {
  return (
    <div className="p-block">
      <h3 className="p-block__h">{useOpt("Title", "Needs a yes")}</h3>
      <p className="p-block__p">{useOpt("Subtitle", "Tick what you have checked, then approve or send it back.")}</p>
      <Checks v={v} allLabel={useOpt("Select all", "All checks")} />
      <SaveButton v={v} onReq={() => {}} words={{ idle: useOpt("Button", "Approve"), saving: "Approving", saved: "Approved" }} />
    </div>
  );
}
export function ApprovalListPage() { return <Pair>{(v) => <Approval v={v} />}</Pair>; }

function Staff({ v }: { v: Variant }) {
  return (
    <div className="p-block">
      <h3 className="p-block__h">{useOpt("Title", "People")}</h3>
      <p className="p-block__p">{useOpt("Subtitle", "Find someone by team, then by what they are doing.")}</p>
      <Select v={v} initial={0} label={useOpt("Place label", "Team")} options={useOpt("Places", "Design|Product\nEngineering|Platform\nSupport|Inbox")} />
      <Chips v={v} label={useOpt("Filter label", "Status")} options={useOpt("Filters", "Online, Away, Off")} />
      <Field v={v} label={useOpt("Name label", "Name")} hint={useOpt("Name hint", "3 to 16 letters or numbers.")} kind="user" />
      <SaveButton v={v} onReq={() => {}} words={{ idle: useOpt("Button", "Find"), saving: "Looking", saved: "List ready" }} />
    </div>
  );
}
export function StaffFilterPage() { return <Pair>{(v) => <Staff v={v} />}</Pair>; }
