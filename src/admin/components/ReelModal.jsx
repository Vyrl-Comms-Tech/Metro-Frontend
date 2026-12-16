import { useState } from "react";
import Modal from "./Modal";
import Field from "./Field";
import FileField from "./FileField";
import axiosClient from "../../utils/axiosClient";

// add / edit dialog; `reel` is {} for a new one
export default function ReelModal({ reel, nextOrder, onClose, onSaved }) {
  const [form, setForm] = useState({
    name: reel.name ?? "",
    href: reel.href ?? "",
    video: reel.video ?? "",
    poster: reel.poster ?? "",
    active: reel.active ?? true,
  });
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const href = form.href.trim();
  const m = /^https?:\/\/(www\.)?instagram\.com\/(reel|reels|p|tv)\/([\w-]+)/i.exec(href);
  const embed = m ? `https://www.instagram.com/${m[2].toLowerCase() === "reels" ? "reel" : m[2].toLowerCase()}/${m[3]}/embed` : "";
  const linkError = !href || m
    ? ""
    : /instagram\.com\/share\//i.test(href)
      ? "This is an Instagram share link. Open it in your browser and paste the address that looks like instagram.com/reel/XXXXXXXXXXX instead."
      : "This is not a valid Instagram reel link. It should look like https://www.instagram.com/reel/XXXXXXXXXXX/";

  const save = async () => {
    if (linkError) throw new Error(linkError);
    const data = {
      name: form.name.trim(),
      href: form.href.trim(),
      video: form.video.trim(),
      poster: form.poster,
      active: form.active,
    };
    if (reel.id) await axiosClient.put(`/reels/${reel.id}`, data);
    else await axiosClient.post('/reels', { ...data, order: nextOrder });
    onSaved();
  };

  return (
    <Modal title={reel.id ? "Edit reel" : "Add reel"} onClose={onClose} onSave={save}>
      <Field label="Instagram reel link" optional hint="Paste the reel link to show the Instagram player. Instagram controls playback, so link-only reels may require a tap to play. Leave empty for a reel that only has a video.">
        <input type="url" value={form.href} onChange={set("href")} required={!form.video} aria-invalid={Boolean(linkError)} />
      </Field>
      {linkError && (
        <p className="ad-error" role="alert">{linkError}</p>
      )}
      {embed && (
        <div className="ad-reel-preview">
          <span>Preview</span>
          <iframe key={embed} src={embed} title="Instagram reel preview" loading="lazy" allow="encrypted-media" />
        </div>
      )}
      <Field label="Name (optional)">
        <input value={form.name} onChange={set("name")} />
      </Field>
      <FileField
        label="Video (optional)"
        kind="video"
        hint="Upload the original video for muted autoplay in the carousel. The Instagram link remains the Watch Reel destination."
        value={form.video}
        onChange={(video) => setForm((f) => ({ ...f, video }))}
      />
      <FileField
        label="Poster image (optional)"
        value={form.poster}
        onChange={(poster) => setForm((f) => ({ ...f, poster }))}
      />
      <div className="ad-category-settings">
        <label className="ad-category-setting">
          <span><strong>Active</strong><small>Show this reel on the website.</small></span>
          <input type="checkbox" checked={form.active} onChange={(e) => setForm((f) => ({ ...f, active: e.target.checked }))} />
        </label>
      </div>
    </Modal>
  );
}
