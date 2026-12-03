"use client";

import { useState } from "react";
import { RELATIONSHIPS, relationshipLabel } from "@/lib/relationship-labels";

export type Friend = { id: string; name: string };
export type Relationship = { relationship: string | null; partner: Friend | null; pendingPartner: Friend | null; relationshipSince: string | null };

const box = "mt-1 h-10 w-full rounded-md border border-divider bg-card px-3 text-[15px] outline-none focus:border-blue";

export function RelationshipFields({ current, friends }: { current: Relationship; friends: Friend[] }) {
  const [status, setStatus] = useState(current.relationship ?? "");
  const named = current.partner ?? current.pendingPartner;
  const choices = named && !friends.some((f) => f.id === named.id) ? [named, ...friends] : friends;
  const joiner = status ? relationshipLabel(status)[2] : "";
  return (
    <div>
      <span className="text-[20px] font-bold">Relationship</span>
      <div className="mt-2 grid gap-3 sm:grid-cols-3">
        <label className="block">
          <span className="text-[13px] text-muted">Status</span>
          <select name="relationship" value={status} onChange={(e) => setStatus(e.target.value)} className={box}>
            <option value="">No relationship info to show</option>
            {RELATIONSHIPS.map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
        </label>
        {joiner && (
          <>
            <label className="block">
              <span className="text-[13px] text-muted">Partner</span>
              <select name="partner" defaultValue={named?.id ?? ""} className={box}>
                <option value="">Nobody</option>
                {choices.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="text-[13px] text-muted">Since</span>
              <input name="since" type="date" defaultValue={current.relationshipSince ?? ""} className={box} />
            </label>
          </>
        )}
      </div>
      {joiner && (
        <p className="mt-2 text-[13px] text-muted">
          {current.pendingPartner ? `Waiting for ${current.pendingPartner.name} to confirm.` : "We'll ask your partner to confirm before their name shows on your profile."}
        </p>
      )}
    </div>
  );
}
