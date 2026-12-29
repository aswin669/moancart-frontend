"use client";

import Link from "next/link";

import { useAdmin } from "@/components/admin/AdminContext";
import { ListState } from "@/components/admin/ListState";
import {
  AdminTitle,
  Badge,
  ConfirmButton,
  DataTable,
  FilterSelect,
  Pager,
  SearchField,
  useAction,
  useToast,
} from "@/components/admin/parts";
import { Button, FormError } from "@/components/ui";
import { adminApi } from "@/lib/adminApi";
import { useAdminList } from "@/lib/useAdminList";
import { formatDate, formatMoney } from "@/lib/utils";
import type { AdminCustomer } from "@/types/admin";

export function CustomersView() {
  const { items, meta, error, reload, params, setParam } = useAdminList<AdminCustomer>("/customers");
  const action = useAction();
  const toast = useToast();
  const { can } = useAdmin();

  const setStatus = async (customer: AdminCustomer, status: AdminCustomer["status"]) => {
    await adminApi.changeCustomerStatus(customer.id, status);
    toast(status === "BLOCKED" ? `${customer.name} is blocked` : `${customer.name} can sign in again`);
    await reload();
  };

  return (
    <>
      <AdminTitle title="Customers" />
      <div className="mb-4 flex flex-wrap gap-3">
        <SearchField
          label="Search by name, email or phone"
          value={params.get("search") ?? ""}
          onSearch={(v) => setParam("search", v)}
        />
        <FilterSelect
          label="Status"
          value={params.get("status") ?? ""}
          onChange={(v) => setParam("status", v)}
          options={[
            ["", "All customers"],
            ["ACTIVE", "Active"],
            ["BLOCKED", "Blocked"],
          ]}
        />
      </div>
      {action.error && (
        <div className="mb-4">
          <FormError>{action.error}</FormError>
        </div>
      )}
      <ListState items={items} error={error} onRetry={reload} empty="No customers found">
        <DataTable
          label="Customers"
          rows={items ?? []}
          rowKey={(c) => c.id}
          columns={[
            {
              header: "Customer",
              cell: (c) => (
                <>
                  <span className="block font-bold">{c.name}</span>
                  <span className="block break-all text-xs text-muted">{c.email}</span>
                  {c.phone && <span className="block text-xs text-muted">{c.phone}</span>}
                </>
              ),
            },
            {
              header: "Joined",
              cell: (c) => formatDate(c.createdAt),
              className: "hidden whitespace-nowrap lg:table-cell",
            },
            {
              header: "Orders",
              cell: (c) =>
                c.orderCount ? (
                  <Link
                    href={`/admin/orders?search=${encodeURIComponent(c.email)}`}
                    aria-label={`${c.orderCount} orders of ${c.name}`}
                    className="font-bold text-link underline underline-offset-4"
                  >
                    {c.orderCount}
                  </Link>
                ) : (
                  0
                ),
            },
            { header: "Spent", cell: (c) => formatMoney(c.totalSpent), className: "hidden sm:table-cell" },
            {
              header: "Status",
              className: "hidden md:table-cell",
              cell: (c) =>
                c.status === "ACTIVE" ? <Badge tone="good">Active</Badge> : <Badge tone="bad">Blocked</Badge>,
            },
            ...(can("customers.write")
              ? [
                  {
                    header: "Actions",
                    cell: (c: AdminCustomer) =>
                      c.status === "ACTIVE" ? (
                        <ConfirmButton
                          className="px-3 text-danger"
                          aria-label={`Block ${c.name}`}
                          title={`Block ${c.name}?`}
                          text="They are signed out at once and cannot sign in or order until you unblock them. Orders already placed stay."
                          action="Block customer"
                          onConfirm={() => setStatus(c, "BLOCKED")}
                        >
                          Block
                        </ConfirmButton>
                      ) : (
                        <Button
                          variant="outline"
                          className="px-3"
                          aria-label={`Unblock ${c.name}`}
                          disabled={action.busy}
                          onClick={() => action.run(() => setStatus(c, "ACTIVE"))}
                        >
                          Unblock
                        </Button>
                      ),
                  },
                ]
              : []),
          ]}
        />
        <Pager meta={meta} onPage={(page) => setParam("page", page)} />
      </ListState>
    </>
  );
}
