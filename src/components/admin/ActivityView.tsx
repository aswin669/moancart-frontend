"use client";

import { ListState } from "@/components/admin/ListState";
import { AdminTitle, FilterSelect, Pager, SearchField } from "@/components/admin/parts";
import { ORDER_STATUS } from "@/components/orderStatus";
import { RETURN_STATUS } from "@/components/returnStatus";
import { adminApi } from "@/lib/adminApi";
import { ROLES } from "@/lib/adminRoles";
import { useAdminList } from "@/lib/useAdminList";
import { useLoad } from "@/lib/useLoad";
import type { ActivityChange, AdminActivity } from "@/types/admin";

/** Reads as "<name> <text> <target>". */
const ACTIONS: Record<string, string> = {
  "auth.login": "signed in as",
  "auth.failed": "Wrong password for",
  "auth.password": "changed their password:",
  "products.create": "added the product",
  "products.update": "changed the product",
  "products.delete": "deleted the product",
  "categories.create": "added the category",
  "categories.update": "changed the category",
  "categories.delete": "deleted the category",
  "reviews.hide": "hid the review of",
  "reviews.show": "showed the review of",
  "coupons.create": "added the coupon",
  "coupons.update": "changed the coupon",
  "coupons.delete": "deleted the coupon",
  "banners.create": "added the banner",
  "banners.update": "changed the banner",
  "banners.delete": "deleted the banner",
  "orders.status": "updated the order",
  "orders.supplier": "noted the Meesho order for",
  "orders.tracking": "changed the tracking of",
  "returns.update": "updated the return of",
  "store.update": "changed the store details:",
  "customers.block": "blocked the customer",
  "customers.unblock": "unblocked the customer",
  "notifications.create": "showed everyone the message",
  "notifications.delete": "deleted the message",
  "team.create": "added to the team",
  "team.update": "changed the team member",
  "team.password": "made a new password for",
};

const AREAS: Array<[string, string]> = [
  ["", "Everything"],
  ["auth", "Sign-ins"],
  ["orders", "Orders"],
  ["returns", "Returns"],
  ["products", "Products"],
  ["categories", "Categories"],
  ["reviews", "Reviews"],
  ["coupons", "Coupons"],
  ["banners", "Banners"],
  ["customers", "Customers"],
  ["notifications", "Messages"],
  ["store", "Store details"],
  ["team", "Team"],
];

const FIELDS: Record<string, string> = {
  sku: "SKU",
  oldPrice: "Price before offer",
  supplierUrl: "Meesho link",
  costPrice: "Cost of one piece",
  supplierOrderNumber: "Meesho order number",
  trackingNumber: "Tracking number",
  trackingUrl: "Tracking link",
  reply: "Message",
  refundAmount: "Refund",
  costRecovered: "Cost got back",
  businessName: "Business name",
  supportHours: "When you answer",
  grievanceOfficer: "Grievance officer",
  deliveryTime: "Delivery time",
  returnDays: "Days to ask for a return",
  refundDays: "Days to pay a refund",
  categoryName: "Category",
  isDeal: "Deal",
  isFeatured: "Featured",
  isActive: "Active",
  image: "Picture",
  gallery: "More pictures",
  specs: "Details",
  sortOrder: "Position",
  eyebrow: "Small text above",
  subtitle: "Small text below",
  ctaLabel: "Button text",
  ctaLink: "Button opens",
  value: "Discount",
  maxDiscount: "Highest discount",
  minSubtotal: "Smallest order",
  startsAt: "First day",
  expiresAt: "Last day",
  usageLimit: "Uses in all",
  perCustomerLimit: "Uses per customer",
};

const MEDIA = new Set(["image", "gallery", "video", "icon"]);

const timeFormat = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short" });

function readable(value: string): string {
  if (value === "") return "empty";
  if (value === "true") return "yes";
  if (value === "false") return "no";
  if (value === "PERCENT") return "percentage";
  if (value === "FIXED") return "amount";
  if (/^\d{4}-\d\d-\d\dT[\d:.]+Z$/.test(value)) return timeFormat.format(new Date(value));
  if (value in ORDER_STATUS) return ORDER_STATUS[value as keyof typeof ORDER_STATUS].label;
  if (value in RETURN_STATUS) return RETURN_STATUS[value as keyof typeof RETURN_STATUS].label;
  if (value in ROLES) return ROLES[value as keyof typeof ROLES].label;
  return value;
}

function Change({ change }: { change: ActivityChange }) {
  const label = FIELDS[change.field] ?? change.field.charAt(0).toUpperCase() + change.field.slice(1);
  return (
    <li className="break-words">
      <span className="font-semibold">{label}</span>
      {MEDIA.has(change.field) ? (
        // Addresses of files mean nothing to people.
        change.to === "" ? " removed" : change.from === "" ? " added" : " changed"
      ) : (
        <>
          : <span className="text-muted">{readable(change.from)}</span> → {readable(change.to)}
        </>
      )}
    </li>
  );
}

export function ActivityView() {
  const { items, meta, error, reload, params, setParam } = useAdminList<AdminActivity>("/activity");
  const { data: team } = useLoad(adminApi.team);

  return (
    <>
      <AdminTitle title="Activity" />
      <div className="mb-4 flex flex-wrap gap-3">
        <SearchField
          label="Search by product, order number, email…"
          value={params.get("search") ?? ""}
          onSearch={(v) => setParam("search", v)}
        />
        <FilterSelect
          label="Person"
          value={params.get("adminId") ?? ""}
          onChange={(v) => setParam("adminId", v)}
          options={[["", "Everyone"], ...(team ?? []).map((m): [string, string] => [m.id, m.name])]}
        />
        <FilterSelect
          label="What"
          value={params.get("area") ?? ""}
          onChange={(v) => setParam("area", v)}
          options={AREAS}
        />
      </div>
      <ListState items={items} error={error} onRetry={reload} empty="Nothing found">
        <ol className="divide-y divide-line rounded-2xl border border-line bg-white shadow-card">
          {items?.map((entry) => (
            <li key={entry.id} className="px-4 py-3.5 text-sm font-medium lining-nums md:px-6">
              <p className="break-words">
                {entry.action !== "auth.failed" && <span className="font-bold">{entry.adminName} </span>}
                <span className={entry.action === "auth.failed" ? "font-bold text-danger" : undefined}>
                  {ACTIONS[entry.action] ?? entry.action}
                </span>{" "}
                <span className="font-bold">{entry.target}</span>
              </p>
              {entry.changes.length > 0 && (
                <ul className="mt-1.5 space-y-0.5 border-l-2 border-sky pl-3">
                  {entry.changes.map((change) => (
                    <Change key={change.field} change={change} />
                  ))}
                </ul>
              )}
              <p className="mt-1.5 text-xs text-muted">
                <time dateTime={entry.createdAt}>{timeFormat.format(new Date(entry.createdAt))}</time>
                {entry.adminEmail && ` · ${entry.adminEmail}`}
                {entry.ip && ` · ${entry.ip}`}
              </p>
            </li>
          ))}
        </ol>
        <Pager meta={meta} onPage={(page) => setParam("page", page)} />
      </ListState>
    </>
  );
}
