"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { Dropdown } from "@/components/groups/Dropdown";
import { BookmarkIcon, CheckIcon, DotsIcon, PlusIcon } from "@/components/icons";
import type { Collection } from "@/lib/collections";
import { createCollection, deleteCollection, renameCollection, toggleInCollection } from "./collectionActions";
import { Confirm, Dialog } from "./Dialog";

export type CollectionRef = { id: string; name: string };

const blue = "h-9 min-w-[100px] rounded-md px-4 text-[15px] font-semibold";

function NameDialog({ title, action, initial = "", onSubmit, onClose }: { title: string; action: string; initial?: string; onSubmit: (name: string) => void; onClose: () => void }) {
  const [name, setName] = useState(initial);
  const ok = !!name.trim();
  const submit = () => {
    if (!ok) return;
    onSubmit(name.trim());
    onClose();
  };
  return (
    <Dialog title={title} onClose={onClose}>
      <div className="p-4">
        <input
          autoFocus
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && submit()}
          maxLength={60}
          placeholder="Give your collection a name..."
          aria-label="Collection name"
          className="h-12 w-full rounded-md border border-line bg-transparent px-3 text-[17px] outline-none placeholder:text-muted focus:border-blue"
        />
      </div>
      <div className="flex justify-end gap-2 px-4 pb-4">
        <button type="button" onClick={onClose} className="h-9 rounded-md px-3 text-[15px] font-semibold text-link hover:bg-hover">
          Cancel
        </button>
        <button type="button" disabled={!ok} onClick={submit} className={`${blue} ${ok ? "bg-blue text-white hover:bg-blue-hover" : "bg-btn text-disabled"}`}>
          {action}
        </button>
      </div>
    </Dialog>
  );
}

export function CollectionNav({ collections }: { collections: Collection[] }) {
  const pathname = usePathname();
  const router = useRouter();
  const [creating, setCreating] = useState(false);
  const row = (active: boolean) => `flex items-center gap-3 rounded-lg p-2 ${active ? "bg-hover" : "hover:bg-hover"}`;
  return (
    <>
      <div className="px-2">
        <Link href="/saved" className={row(pathname === "/saved")}>
          <span className="grid h-9 w-9 place-items-center rounded-full bg-blue text-white">
            <BookmarkIcon width={18} height={18} />
          </span>
          <span className="text-[15px] font-semibold">Saved items</span>
        </Link>
      </div>
      <div className="mx-4 my-3 border-t border-line" />
      <div className="px-4 text-[17px] font-semibold">My collections</div>
      <div className="px-2 pt-2">
        {collections.map((c) => (
          <Link key={c.id} href={`/saved/list/${c.id}`} className={row(pathname === `/saved/list/${c.id}`)}>
            <span className="relative grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-lg bg-btn text-icon">
              {c.cover ? <Image src={c.cover} alt="" fill sizes="48px" className="object-cover" /> : <BookmarkIcon width={20} height={20} />}
            </span>
            <span className="min-w-0">
              <span className="block truncate text-[15px] font-semibold">{c.name}</span>
              <span className="block text-[13px] text-muted">
                {c.count} {c.count === 1 ? "item" : "items"}
              </span>
            </span>
          </Link>
        ))}
      </div>
      <div className="px-4 pt-3 pb-4">
        <button
          type="button"
          onClick={() => setCreating(true)}
          className="flex h-9 w-full items-center justify-center gap-1.5 rounded-md bg-blue-soft text-[15px] font-semibold text-link hover:opacity-90"
        >
          <PlusIcon width={16} height={16} />
          Create new collection
        </button>
      </div>
      {creating && (
        <NameDialog
          title="Create collection"
          action="Create"
          onSubmit={async (name) => {
            const c = await createCollection(name).catch(() => null);
            if (!c) return;
            router.push(`/saved/list/${c.id}`);
            router.refresh();
          }}
          onClose={() => setCreating(false)}
        />
      )}
    </>
  );
}

export function CollectionHeader({ collection, count }: { collection: CollectionRef; count: number }) {
  const router = useRouter();
  const [name, setName] = useState(collection.name);
  const [dialog, setDialog] = useState<"rename" | "delete" | null>(null);
  return (
    <div className="mb-3 flex items-center justify-between gap-3">
      <div className="min-w-0">
        <h2 className="truncate text-[20px] font-bold">{name}</h2>
        <div className="text-[13px] text-muted">
          Only me · {count} {count === 1 ? "item" : "items"}
        </div>
      </div>
      <Dropdown
        label="Collection options"
        button={<DotsIcon />}
        className="grid h-9 w-9 place-items-center rounded-md bg-btn hover:bg-press"
        items={[
          { label: "Rename collection", onSelect: () => setDialog("rename") },
          { label: "Delete collection", onSelect: () => setDialog("delete") },
        ]}
      />
      {dialog === "rename" && (
        <NameDialog
          title="Rename collection"
          action="Save"
          initial={name}
          onSubmit={async (next) => {
            if (!(await renameCollection(collection.id, next).catch(() => false))) return;
            setName(next);
            router.refresh();
          }}
          onClose={() => setDialog(null)}
        />
      )}
      {dialog === "delete" && (
        <Confirm
          title="Delete collection?"
          body={`Are you sure you want to delete ${name}? Its items will stay in your saved items.`}
          action="Delete"
          onConfirm={async () => {
            if (!(await deleteCollection(collection.id).catch(() => false))) return;
            router.push("/saved");
            router.refresh();
          }}
          onClose={() => setDialog(null)}
        />
      )}
    </div>
  );
}

export function AddToCollection({
  postId,
  collections,
  initial,
  onChange,
  onClose,
}: {
  postId: string;
  collections: CollectionRef[];
  initial: string[];
  onChange: (ids: string[], created?: CollectionRef) => void;
  onClose: () => void;
}) {
  const router = useRouter();
  const [list, setList] = useState(collections);
  const [ids, setIds] = useState(initial);
  const [naming, setNaming] = useState(false);
  const [changed, setChanged] = useState(false);
  const close = () => {
    if (changed) router.refresh();
    onClose();
  };
  const toggle = async (id: string) => {
    const on = !ids.includes(id);
    const next = on ? [...ids, id] : ids.filter((x) => x !== id);
    setIds(next);
    onChange(next);
    setChanged(true);
    if (!(await toggleInCollection(id, postId, on).catch(() => false))) {
      setIds(ids);
      onChange(ids);
    }
  };

  if (naming)
    return (
      <NameDialog
        title="New collection"
        action="Create"
        onSubmit={async (name) => {
          const c = await createCollection(name, postId).catch(() => null);
          if (!c) return;
          setList([c, ...list]);
          setIds([...ids, c.id]);
          onChange([...ids, c.id], c);
          router.refresh();
        }}
        onClose={() => setNaming(false)}
      />
    );

  return (
    <Dialog title="Add to collection" onClose={close}>
      <div className="thin-scrollbar max-h-[400px] overflow-y-auto p-2">
        {list.map((c) => (
          <button key={c.id} type="button" onClick={() => toggle(c.id)} className="flex w-full items-center gap-3 rounded-lg p-2 text-left hover:bg-hover">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-btn text-icon">
              <BookmarkIcon width={18} height={18} />
            </span>
            <span className="min-w-0 flex-1 truncate text-[15px] font-semibold">{c.name}</span>
            {ids.includes(c.id) && <CheckIcon width={20} height={20} aria-label="In this collection" className="shrink-0 text-blue" />}
          </button>
        ))}
        <button type="button" onClick={() => setNaming(true)} className="flex w-full items-center gap-3 rounded-lg p-2 text-left hover:bg-hover">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-btn text-text">
            <PlusIcon width={18} height={18} />
          </span>
          <span className="text-[15px] font-semibold">New collection</span>
        </button>
      </div>
      <div className="flex justify-end px-4 pt-2 pb-4">
        <button type="button" onClick={close} className={`${blue} bg-blue text-white hover:bg-blue-hover`}>
          Done
        </button>
      </div>
    </Dialog>
  );
}
