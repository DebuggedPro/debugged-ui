"use client";
import "./demos.css";
import "./page.css";
import type { DemoProps } from "./shared";
import { ActionButton, Segmented, Switch, HoldConfirm, Quantity, Tabs, Accordion, RangeSlider, CheckboxRadio, DropdownSelect, OtpInput, MergingChips, Tooltip, Popover } from "./controls";
import { Dialog, Toast, CommandMenu, SmartField, PasswordField, CarouselDemo } from "./overlays";
import { LiquidGallery, WavePreloader, MagneticSmear, FireCursor, WaterCursor, IceCursor, WebLoader, GlassTabBar, SiteLoader } from "./media";
import { LiquidCarousel } from "./liquid-carousel";
import { SolidGallery, GaseousGallery, VaporGallery, TextureGallery, MoistureGallery, SolidGalleryPage, GaseousGalleryPage, VaporGalleryPage, TextureGalleryPage, MoistureGalleryPage } from "./matter-gallery";
import { SolidCarousel, GaseousCarousel, VaporCarousel, TextureCarousel, MoistureCarousel, SolidCarouselPage, GaseousCarouselPage, VaporCarouselPage, TextureCarouselPage, MoistureCarouselPage } from "./matter-carousel";
import { SignIn, ContactForm, TeamInvite, BuyBox, Checkout, VerifyCode, ListFilters, PlanPicker, AccountSettings, Newsletter, CookieNotice, SiteSearch, MetricStrip, ApprovalList, StaffFilter } from "./patterns";
import { ActionButtonPage, SegmentedPage, SwitchPage, HoldConfirmPage, QuantityPage, TabsPage, AccordionPage, RangeSliderPage, CheckboxRadioPage, DropdownSelectPage, OtpPage, MergingChipsPage, TooltipPage, PopoverPage } from "./page-controls";
import { DialogPage, ToastPage, CommandMenuPage, SmartFieldPage, PasswordFieldPage, CarouselPage } from "./page-overlays";
import { LiquidGalleryPage, WavePreloaderPage, MagneticSmearPage, FireCursorPage, WaterCursorPage, IceCursorPage, WebLoaderPage, GlassTabBarPage, SiteLoaderPage } from "./page-media";
import { LiquidCarouselPage } from "./liquid-carousel";
import { SignInPage, ContactFormPage, TeamInvitePage, BuyBoxPage, CheckoutPage, VerifyCodePage, ListFiltersPage, PlanPickerPage, AccountSettingsPage, NewsletterPage, CookieNoticePage, SiteSearchPage, MetricStripPage, ApprovalListPage, StaffFilterPage } from "./page-patterns";

/** Small previews on the home grid. */
const CARD: Record<string, React.ComponentType<DemoProps>> = {
  "action-button": ActionButton, "segmented-control": Segmented, "smart-field": SmartField, "password-field": PasswordField, tabs: Tabs, carousel: CarouselDemo,
  switch: Switch, accordion: Accordion, "range-slider": RangeSlider, "hold-to-confirm": HoldConfirm, "quantity-stepper": Quantity, "merging-chips": MergingChips,
  dialog: Dialog, toast: Toast, popover: Popover, "web-loader": WebLoader, "site-loader": SiteLoader, "magnetic-smear": MagneticSmear, "fire-cursor": FireCursor, "water-cursor": WaterCursor, "ice-cursor": IceCursor, "glass-tab-bar": GlassTabBar,
  "wave-preloader": WavePreloader, select: DropdownSelect, otp: OtpInput, "checkbox-radio": CheckboxRadio, "command-menu": CommandMenu, tooltip: Tooltip, "liquid-gallery": LiquidGallery, "solid-gallery": SolidGallery, "gaseous-gallery": GaseousGallery, "vapor-gallery": VaporGallery, "texture-gallery": TextureGallery, "moisture-gallery": MoistureGallery, "liquid-carousel": LiquidCarousel, "solid-carousel": SolidCarousel, "gaseous-carousel": GaseousCarousel, "vapor-carousel": VaporCarousel, "texture-carousel": TextureCarousel, "moisture-carousel": MoistureCarousel,
  "sign-in": SignIn, "contact-form": ContactForm, "team-invite": TeamInvite, "buy-box": BuyBox, checkout: Checkout, "verify-code": VerifyCode, "list-filters": ListFilters, "plan-picker": PlanPicker, "account-settings": AccountSettings,
  newsletter: Newsletter, "cookie-notice": CookieNotice, "site-search": SiteSearch, "metric-strip": MetricStrip, "approval-list": ApprovalList, "staff-filter": StaffFilter,
};
/** Full-size components on each component page (these are what Copy code gives you). */
export const PAGE: Record<string, React.ComponentType> = {
  "action-button": ActionButtonPage, "segmented-control": SegmentedPage, "smart-field": SmartFieldPage, "password-field": PasswordFieldPage, tabs: TabsPage, carousel: CarouselPage,
  switch: SwitchPage, accordion: AccordionPage, "range-slider": RangeSliderPage, "hold-to-confirm": HoldConfirmPage, "quantity-stepper": QuantityPage, "merging-chips": MergingChipsPage,
  dialog: DialogPage, toast: ToastPage, popover: PopoverPage, "web-loader": WebLoaderPage, "site-loader": SiteLoaderPage, "magnetic-smear": MagneticSmearPage, "fire-cursor": FireCursorPage, "water-cursor": WaterCursorPage, "ice-cursor": IceCursorPage, "glass-tab-bar": GlassTabBarPage,
  "wave-preloader": WavePreloaderPage, select: DropdownSelectPage, otp: OtpPage, "checkbox-radio": CheckboxRadioPage, "command-menu": CommandMenuPage, tooltip: TooltipPage, "liquid-gallery": LiquidGalleryPage, "solid-gallery": SolidGalleryPage, "gaseous-gallery": GaseousGalleryPage, "vapor-gallery": VaporGalleryPage, "texture-gallery": TextureGalleryPage, "moisture-gallery": MoistureGalleryPage, "liquid-carousel": LiquidCarouselPage, "solid-carousel": SolidCarouselPage, "gaseous-carousel": GaseousCarouselPage, "vapor-carousel": VaporCarouselPage, "texture-carousel": TextureCarouselPage, "moisture-carousel": MoistureCarouselPage,
  "sign-in": SignInPage, "contact-form": ContactFormPage, "team-invite": TeamInvitePage, "buy-box": BuyBoxPage, checkout: CheckoutPage, "verify-code": VerifyCodePage, "list-filters": ListFiltersPage, "plan-picker": PlanPickerPage, "account-settings": AccountSettingsPage,
  newsletter: NewsletterPage, "cookie-notice": CookieNoticePage, "site-search": SiteSearchPage, "metric-strip": MetricStripPage, "approval-list": ApprovalListPage, "staff-filter": StaffFilterPage,
};

export function Demo({ id, ...props }: DemoProps & { id: string }) {
  if (props.mode === "page") { const P = PAGE[id]; return P ? <P /> : null; }
  const C = CARD[id];
  return C ? <C {...props} /> : null;
}
