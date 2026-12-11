"use client";
import { useActionState } from "react";
import { savePreferences, updateProfile } from "@/app/actions/auth";
import { ALLERGENS, CATEGORIES, PARISHES, type Preferences, type Profile, type Store } from "@/lib/types";
import { Chip, Field, Input, Status, Submit, inputCls } from "./ui/form";

export function ProfileForm({ profile }: { profile: Profile }) {
  const [state, action] = useActionState(updateProfile, undefined);
  return (
    <form action={action} className="space-y-4">
      <Field label="Full name"><Input name="full_name" defaultValue={profile.full_name ?? ""} required /></Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Phone (for WhatsApp)"><Input name="phone" type="tel" placeholder="876..." defaultValue={profile.phone ?? ""} /></Field>
        <Field label="Parish">
          <select name="parish" className={inputCls} defaultValue={profile.parish ?? ""}>
            {PARISHES.map((p) => <option key={p}>{p}</option>)}
          </select>
        </Field>
      </div>
      <Status state={state} />
      <Submit>Save details</Submit>
    </form>
  );
}

export function PreferencesForm({ prefs, stores }: { prefs: Preferences | null; stores: Store[] }) {
  const [state, action] = useActionState(savePreferences, undefined);
  const has = (list: string[] | undefined, v: string) => !!list?.includes(v);
  return (
    <form action={action} className="space-y-6">
      <fieldset>
        <legend className="font-display font-bold">What do you love?</legend>
        <p className="mb-2 text-sm text-ink/60">We use this to pick your personal deals.</p>
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.filter((c) => c.id !== "extras").map((c) => (
            <Chip key={c.id} name="favourite_categories" value={c.id} label={c.label} defaultChecked={has(prefs?.favourite_categories, c.id)} />
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend className="font-display font-bold">Allergens to avoid</legend>
        <p className="mb-2 text-sm text-ink/60">The menu (and our AI helper) will hide these for you.</p>
        <div className="flex flex-wrap gap-2">
          {ALLERGENS.map((a) => <Chip key={a} name="allergens" value={a} label={a} defaultChecked={has(prefs?.allergens, a)} />)}
        </div>
      </fieldset>
      <Field label="Preferred store">
        <select name="preferred_store_id" className={inputCls} defaultValue={prefs?.preferred_store_id ?? ""}>
          <option value="">No preference</option>
          {stores.map((s) => <option key={s.id} value={s.id}>{s.name} ({s.parish})</option>)}
        </select>
      </Field>
      <label className="flex items-center justify-between rounded-xl bg-cream px-4 py-3">
        <span className="font-bold">Deal alerts</span>
        <input type="checkbox" name="deal_alerts" defaultChecked={prefs?.deal_alerts ?? true} className="size-5 accent-brand" />
      </label>
      <Status state={state} />
      <Submit className="w-full">Save preferences</Submit>
    </form>
  );
}
