"use client";

import { Copy, Plus } from "lucide-react";
import { useState, type FormEvent } from "react";

import { useAdmin } from "@/components/admin/AdminContext";
import { ListState } from "@/components/admin/ListState";
import {
  AdminTitle,
  Badge,
  CheckField,
  ConfirmButton,
  DataTable,
  Modal,
  useAction,
  useToast,
} from "@/components/admin/parts";
import { Button, Field, FormError } from "@/components/ui";
import { adminApi } from "@/lib/adminApi";
import { ROLE_LIST, ROLES } from "@/lib/adminRoles";
import { useLoad } from "@/lib/useLoad";
import type { AdminRole, TeamMember } from "@/types/admin";

interface NewPassword {
  email: string;
  password: string;
}

export function TeamView() {
  const { user } = useAdmin();
  const { data, error, reload } = useLoad(adminApi.team);
  const [editing, setEditing] = useState<TeamMember | "new" | null>(null);
  const [created, setCreated] = useState<NewPassword | null>(null);
  const toast = useToast();

  return (
    <>
      <AdminTitle title="Team">
        <Button onClick={() => setEditing("new")}>
          <Plus aria-hidden className="size-5" />
          Add person
        </Button>
      </AdminTitle>
      <ListState items={data} error={error} onRetry={reload} empty="Nobody yet">
        <DataTable
          label="Team"
          rows={data ?? []}
          rowKey={(m) => m.id}
          columns={[
            {
              header: "Person",
              cell: (m) => (
                <>
                  <span className="block font-bold">
                    {m.name}
                    {m.id === user?.id && " (you)"}
                  </span>
                  <span className="block break-all text-xs text-muted">{m.email}</span>
                  <span className="block text-xs text-muted sm:hidden">
                    {ROLES[m.role].label}
                    {!m.isActive && ", switched off"}
                  </span>
                </>
              ),
            },
            { header: "Role", cell: (m) => ROLES[m.role].label, className: "hidden whitespace-nowrap sm:table-cell" },
            {
              header: "Status",
              className: "hidden sm:table-cell",
              cell: (m) =>
                m.isActive ? <Badge tone="good">Active</Badge> : <Badge tone="plain">Switched off</Badge>,
            },
            {
              header: "Actions",
              cell: (m) =>
                m.id === user?.id ? null : (
                  <span className="flex flex-wrap gap-2">
                    <Button
                      variant="outline"
                      className="px-3"
                      aria-label={`Edit ${m.name}`}
                      onClick={() => setEditing(m)}
                    >
                      Edit
                    </Button>
                    <ConfirmButton
                      className="px-3"
                      aria-label={`New password for ${m.name}`}
                      title={`New password for ${m.name}?`}
                      text="The old password stops working and they are signed out everywhere. You will see the new password once."
                      action="Make new password"
                      onConfirm={async () => {
                        const { password } = await adminApi.resetMemberPassword(m.id);
                        setCreated({ email: m.email, password });
                      }}
                    >
                      New password
                    </ConfirmButton>
                  </span>
                ),
            },
          ]}
        />
      </ListState>
      {editing && (
        <MemberDialog
          member={editing === "new" ? null : editing}
          onClose={() => setEditing(null)}
          onSaved={(password) => {
            setEditing(null);
            if (password) setCreated(password);
            else toast("Saved");
            reload();
          }}
        />
      )}
      {created && <PasswordDialog created={created} onClose={() => setCreated(null)} />}
    </>
  );
}

function MemberDialog({
  member,
  onClose,
  onSaved,
}: {
  member: TeamMember | null;
  onClose: () => void;
  onSaved: (password?: NewPassword) => void;
}) {
  const { busy, error, run } = useAction();

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const name = String(form.get("name"));
    const role = String(form.get("role")) as AdminRole;
    void run(async () => {
      if (member) {
        await adminApi.updateMember(member.id, { name, role, isActive: form.has("isActive") });
        onSaved();
      } else {
        const result = await adminApi.createMember({ name, role, email: String(form.get("email")).trim() });
        onSaved({ email: result.member.email, password: result.password });
      }
    });
  };

  return (
    <Modal title={member ? member.name : "Add person"} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <Field label="Name" name="name" defaultValue={member?.name} required maxLength={120} />
        {!member && <Field label="Email" name="email" type="email" autoComplete="off" required />}
        <fieldset>
          <legend className="mb-2 text-sm font-semibold">Role</legend>
          <div className="space-y-2">
            {ROLE_LIST.map((role) => (
              <label
                key={role}
                className="flex cursor-pointer items-start gap-3 rounded-xl border border-line p-3 text-sm font-semibold has-checked:border-brand has-checked:bg-sky/40"
              >
                <input
                  type="radio"
                  name="role"
                  value={role}
                  defaultChecked={role === member?.role}
                  required
                  className="mt-0.5 size-5 shrink-0 accent-brand"
                />
                <span>
                  {ROLES[role].label}
                  <span className="block font-medium text-muted">{ROLES[role].description}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>
        {member && (
          <CheckField
            label="Can sign in"
            hint="Turning this off signs them out at once"
            name="isActive"
            defaultChecked={member.isActive}
          />
        )}
        {error && <FormError>{error}</FormError>}
        <Button type="submit" disabled={busy} className="w-full">
          {member ? "Save" : "Add person"}
        </Button>
      </form>
    </Modal>
  );
}

function PasswordDialog({ created, onClose }: { created: NewPassword; onClose: () => void }) {
  const [copied, setCopied] = useState(false);
  return (
    <Modal title="Password" onClose={onClose}>
      <p className="text-sm font-medium text-muted">
        Give this to {created.email}. It is shown only now. They can change it on the Password page.
      </p>
      <p className="mt-4 select-all break-all rounded-xl bg-field px-4 py-3 text-center font-mono text-lg font-bold">
        {created.password}
      </p>
      <div className="mt-5 flex justify-end gap-3">
        <Button
          variant="outline"
          onClick={() => navigator.clipboard?.writeText(created.password).then(() => setCopied(true), () => {})}
        >
          <Copy aria-hidden className="size-4" />
          {copied ? "Copied" : "Copy"}
        </Button>
        <Button onClick={onClose}>Done</Button>
      </div>
    </Modal>
  );
}
