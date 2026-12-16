import { useState } from "react";
import axiosClient from "../../utils/axiosClient";

const MAX_IMAGE_SIZE = 2 * 1024 * 1024; // matches the backend limit

// Uploads the chosen file straight away and reports its stored path via onChange.
// `value` is the current path or URL; kind is "image" or "video".
// `preview` (e.g. "3 / 1") turns an image field into a preview tile with that aspect ratio.
export default function FileField({ label, hint, optional, value, onChange, kind = "image", preview, className = "" }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const pick = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.type.startsWith("image/") && file.size > MAX_IMAGE_SIZE) {
      setError(`${file.name} is larger than 2 MB`);
      e.target.value = "";
      return;
    }
    setBusy(true);
    setError("");
    try {
      const form = new FormData();
      form.append("files", file);
      const { urls: [url] } = await axiosClient.post("/uploads", form);
      onChange(url);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
      e.target.value = "";
    }
  };

  const title = (
    <span>
      {label}
      {optional && <em className="ad-optional"> (optional)</em>}
    </span>
  );

  // preview mode (images with a `preview` ratio): the upload area becomes the picture itself
  if (preview && kind === "image") {
    return (
      <div className={`ad-field ${className}`.trim()}>
        {title}
        <div className={`ad-preview ${value ? "has-image" : ""} ${busy ? "is-busy" : ""}`} style={{ aspectRatio: preview }}>
          {value ? (
            <>
              <img src={value} alt={`${label} preview`} />
              <div className="ad-preview-actions">
                <label className="ad-preview-btn">
                  <input type="file" accept="image/*" onChange={pick} disabled={busy} aria-label={`Replace ${label}`} />
                  {busy ? "Uploading…" : "Replace"}
                </label>
                <button type="button" className="ad-preview-btn is-danger" onClick={() => onChange("")} disabled={busy}>
                  Remove
                </button>
              </div>
            </>
          ) : (
            <label className="ad-preview-empty">
              <input type="file" accept="image/*" onChange={pick} disabled={busy} aria-label={`Upload ${label}`} />
              <span className="ad-upload-icon" aria-hidden="true">↑</span>
              <strong>{busy ? "Uploading…" : "Choose image"}</strong>
              <small>JPG, PNG or WebP, max 2 MB</small>
            </label>
          )}
        </div>
        {hint && <small>{hint}</small>}
        {error && <small className="ad-error-text" role="alert">{error}</small>}
      </div>
    );
  }

  return (
    <div className={`ad-field ${className}`.trim()}>
      {title}
      <label className={`ad-upload ${busy ? 'is-busy' : ''}`}>
        <input type="file" accept={`${kind}/*`} onChange={pick} disabled={busy} aria-label={`Upload ${label}`} />
        <span className="ad-upload-icon" aria-hidden="true">↑</span>
        <span className="ad-upload-copy">
          <strong>{busy ? 'Uploading…' : value ? `Replace ${kind}` : `Choose ${kind}`}</strong>
          <small>{kind === 'image' ? 'JPG, PNG or WebP, max 2 MB' : 'Video file'}</small>
        </span>
      </label>
      {hint && <small>{hint}</small>}
      {error && <small className="ad-error-text" role="alert">{error}</small>}
      {value && (
        <span className="ad-file-current">
          {kind === "image" ? (
            <img src={value} alt="" />
          ) : (
            <a href={value} target="_blank" rel="noreferrer">
              Current video
            </a>
          )}
          <button type="button" onClick={() => onChange("")}>
            Remove
          </button>
        </span>
      )}
    </div>
  );
}
