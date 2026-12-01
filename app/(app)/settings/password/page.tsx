import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { changePassword } from "../actions";
import { EditRow } from "@/components/settings/EditRow";
import { SessionButtons } from "@/components/settings/SessionButtons";
import { SettingsCard } from "@/components/settings/SettingsCard";
import { listSessions } from "@/lib/account";
import { currentUser } from "@/lib/session";
import { fbFull } from "@/lib/time";

export const metadata: Metadata = { title: "Password and security" };

async function Sessions() {
  await connection();
  const user = await currentUser();
  const sessions = await listSessions(user.id);
  const others = sessions.filter((s) => !s.current);
  return (
    <SettingsCard title="Where you're logged in" text="Sessions on this account. Log out of any you don't recognize.">
      {sessions.map((s) => (
        <div key={s.id} className="flex items-center gap-3 px-4 py-3">
          <span className="grid h-10 w-10 place-items-center rounded-full bg-btn text-[18px]" aria-hidden>
            💻
          </span>
          <span className="flex-1">
            <span className="block text-[15px] font-semibold">{s.current ? "This device" : "Browser session"}</span>
            <span className="block text-[13px] text-muted">
              {s.current ? <span className="font-semibold text-green">Active now · </span> : null}
              Logged in {fbFull(s.createdAt)}
            </span>
          </span>
          {!s.current && <SessionButtons id={s.id} />}
        </div>
      ))}
      {others.length > 0 && (
        <div className="px-4 py-3">
          <SessionButtons all />
        </div>
      )}
    </SettingsCard>
  );
}

async function ChangePassword() {
  await currentUser();
  return (
    <SettingsCard title="Password and security" text="Manage your password and the devices that are logged in.">
      <EditRow
          label="Change password"
          value="Use a password you don't use anywhere else."
          action={changePassword}
          note="Changing your password logs you out of every other device."
          fields={[
            { name: "current", label: "Current password", value: "", type: "password" },
            { name: "next", label: "New password", value: "", type: "password" },
            { name: "again", label: "Re-type new password", value: "", type: "password" },
        ]}
      />
    </SettingsCard>
  );
}

export default function PasswordPage() {
  return (
    <div className="space-y-4">
      <Suspense fallback={<SettingsCard title="Password and security" text="Manage your password and the devices that are logged in." />}>
        <ChangePassword />
      </Suspense>
      <Suspense fallback={<SettingsCard title="Where you're logged in" />}>
        <Sessions />
      </Suspense>
    </div>
  );
}
