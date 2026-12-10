"use client";
import type { DemoProps } from "./shared";
import { Chips, Otp, Qty, Seg, Select, Sw } from "./controls";
import { Field, Pwd } from "./overlays";

/** Home-grid previews. The page stages use the full controls. */
export function SignIn(_: DemoProps) {
  return (
    <div className="d-form">
      <Field v="filled" label="Email" value="maya@studio.com" />
      <Pwd v="filled" value="sunrise" />
      <button type="button" className="d-btn filled sm">Sign in</button>
    </div>
  );
}
export function ContactForm(_: DemoProps) {
  return (
    <div className="d-form">
      <Field v="filled" label="Name" value="Maya Chen" />
      <Field v="filled" label="Email" value="maya@studio.com" />
      <Select v="filled" label="Topic" opts={["A new project", "Something broken"]} />
      <button type="button" className="d-btn filled sm">Send message</button>
    </div>
  );
}
export function TeamInvite(_: DemoProps) {
  return (
    <div className="d-form">
      <Field v="filled" label="Work email" value="sam@studio.com" />
      <Select v="filled" label="Role" opts={["Admin", "Editor", "Viewer"]} initial={1} />
      <button type="button" className="d-btn filled sm">Send invite</button>
    </div>
  );
}
export function BuyBox(_: DemoProps) {
  return (
    <div className="d-form">
      <Chips v="filled" label="Size" opts={["S", "M", "L"]} init={[false, true, false]} />
      <div className="d-form__row"><span className="d-price">$48</span><Qty v="filled" start={1} /></div>
    </div>
  );
}
export function Checkout(_: DemoProps) {
  return (
    <div className="d-form">
      <Select v="filled" label="Delivery" opts={["Standard", "Express", "Pick up"]} />
      <Sw v="filled" label="Gift wrap" on block />
      <button type="button" className="d-btn filled sm">Place order</button>
    </div>
  );
}
export function VerifyCode(_: DemoProps) {
  return (
    <div className="d-form">
      <Otp v="filled" auto />
      <button type="button" className="d-btn filled sm">Verify</button>
    </div>
  );
}
export function ListFilters(_: DemoProps) {
  return (
    <div className="d-form">
      <Seg v="filled" opts={["List", "Board"]} />
      <Chips v="filled" label="Status" opts={["Open", "Paid", "Draft"]} init={[true, false, true]} />
    </div>
  );
}
export function PlanPicker(_: DemoProps) {
  return (
    <div className="d-form">
      <Seg v="filled" opts={["Monthly", "Yearly"]} initial={1} />
      <span className="d-price">$96<small>/ year</small></span>
      <button type="button" className="d-btn filled sm">Start plan</button>
    </div>
  );
}
export function AccountSettings(_: DemoProps) {
  return (
    <div className="d-form">
      <Field v="filled" label="Display name" value="Maya Chen" />
      <div className="d-list">
        <Sw v="filled" label="Product updates" on block />
        <Sw v="filled" label="Weekly summary" block />
      </div>
      <button type="button" className="d-btn filled sm">Save settings</button>
    </div>
  );
}
export function Newsletter(_: DemoProps) {
  return (
    <div className="d-form">
      <Field v="filled" label="Email" value="maya@studio.com" />
      <button type="button" className="d-btn filled sm">Join the list</button>
    </div>
  );
}
export function CookieNotice(_: DemoProps) {
  return (
    <div className="d-form">
      <Sw v="filled" label="Keep me signed in" on block />
      <Sw v="filled" label="Allow analytics" block />
      <button type="button" className="d-btn filled sm">Save choice</button>
    </div>
  );
}
export function SiteSearch(_: DemoProps) {
  return (
    <div className="d-form">
      <Field v="filled" label="Search" value="gallery" />
      <Chips v="filled" label="Look in" opts={["Guides", "Parts", "Templates"]} init={[true, false, true]} />
    </div>
  );
}
export function MetricStrip(_: DemoProps) {
  return (
    <div className="d-form">
      <span className="d-price">12.4k<small> sales</small></span>
      <Seg v="filled" opts={["Today", "Week"]} initial={1} />
    </div>
  );
}
export function ApprovalList(_: DemoProps) {
  return (
    <div className="d-form">
      <Sw v="filled" label="Budget checked" on block />
      <Sw v="filled" label="Owner assigned" block />
      <button type="button" className="d-btn filled sm">Approve</button>
    </div>
  );
}
export function StaffFilter(_: DemoProps) {
  return (
    <div className="d-form">
      <Select v="filled" label="Team" opts={["Design", "Engineering"]} />
      <Chips v="filled" label="Status" opts={["Online", "Away", "Off"]} init={[true, false, false]} />
    </div>
  );
}
