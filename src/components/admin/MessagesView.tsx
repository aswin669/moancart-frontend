"use client";

import type { FormEvent } from "react";

import { ListState } from "@/components/admin/ListState";
import { AdminTitle, ConfirmButton, TextAreaField, useAction, useToast } from "@/components/admin/parts";
import { Button, Field, FormError, Panel } from "@/components/ui";
import { adminApi } from "@/lib/adminApi";
import { useLoad } from "@/lib/useLoad";
import { formatDate } from "@/lib/utils";

export function MessagesView() {
  const { data, error, reload } = useLoad(adminApi.notifications);
  const action = useAction();
  const toast = useToast();

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const element = e.currentTarget;
    const form = new FormData(element);
    const text = (name: string) => String(form.get(name) ?? "").trim();
    const sent = await action.run(() =>
      adminApi.createNotification({ title: text("title"), body: text("body"), link: text("link") })
    );
    if (!sent) return;
    element.reset();
    toast("Everyone can see it now");
    reload();
  };

  return (
    <>
      <AdminTitle title="Messages" />
      <div className="grid items-start gap-5 lg:grid-cols-2">
        <Panel>
          <h2 className="mb-1 text-lg font-bold">New message</h2>
          <p className="mb-4 text-sm font-medium text-muted">
            Appears under the bell in the shop for every visitor. No email is sent.
          </p>
          <form onSubmit={submit} className="space-y-4">
            <Field label="Title" name="title" required maxLength={100} />
            <TextAreaField label="Message" name="body" rows={3} required maxLength={500} />
            <Field label="Page it opens (optional)" name="link" placeholder="/shop?onSale=true" maxLength={300} />
            {action.error && <FormError>{action.error}</FormError>}
            <Button type="submit" disabled={action.busy}>
              Show to everyone
            </Button>
          </form>
        </Panel>
        <ListState items={data} error={error} onRetry={reload} empty="No messages right now">
          <ul className="space-y-3">
            {data?.map((message) => (
              <li key={message.id}>
                <Panel className="flex items-start gap-3">
                  <div className="min-w-0 flex-1 text-sm">
                    <p className="font-bold">{message.title}</p>
                    <p className="mt-1 font-medium">{message.body}</p>
                    <p className="mt-1 break-all text-xs font-medium lining-nums text-muted">
                      {formatDate(message.createdAt)}
                      {message.link && ` · ${message.link}`}
                    </p>
                  </div>
                  <ConfirmButton
                    className="px-3 text-danger"
                    aria-label={`Delete ${message.title}`}
                    title="Delete this message?"
                    text="It disappears from the shop for everyone."
                    action="Delete message"
                    onConfirm={async () => {
                      await adminApi.deleteNotification(message.id);
                      toast("Message deleted");
                      reload();
                    }}
                  >
                    Delete
                  </ConfirmButton>
                </Panel>
              </li>
            ))}
          </ul>
        </ListState>
      </div>
    </>
  );
}
