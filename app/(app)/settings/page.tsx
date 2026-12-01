import { Suspense } from "react";
import { saveEmail, saveName, saveUsername } from "./actions";
import { EditRow } from "@/components/settings/EditRow";
import { SettingsCard } from "@/components/settings/SettingsCard";
import { getAccount } from "@/lib/account";
import { currentUser } from "@/lib/session";

async function Details() {
  const user = await currentUser();
  const a = await getAccount(user.id);
  return (
    <SettingsCard title="Personal details" text="Your name, profile username and contact info.">
      <EditRow
        label="Name"
        value={`${a.firstName} ${a.lastName}`}
        action={saveName}
        fields={[
          { name: "first", label: "First name", value: a.firstName },
          { name: "last", label: "Last name", value: a.lastName },
        ]}
      />
      <EditRow
        label="Username"
        value={a.username}
        action={saveUsername}
        note="Your username is also your profile link. Your old link will stop working."
        fields={[{ name: "username", label: "Username", value: a.username, prefix: "facebook.com/" }]}
      />
      <EditRow label="Contact info" value={a.email} action={saveEmail} fields={[{ name: "email", label: "Email", value: a.email, type: "email" }]} />
    </SettingsCard>
  );
}

export default function PersonalDetails() {
  return (
    <Suspense fallback={<SettingsCard title="Personal details" text="Your name, profile username and contact info." />}>
      <Details />
    </Suspense>
  );
}
