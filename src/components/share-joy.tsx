import { useState } from "react";
import {
  Check,
  Copy,
  Download,
  Link as LinkIcon,
  Mail,
  Share2,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import type { View } from "@/lib/i18n";
import { emailShareLink, shareLinks, sharePayload } from "@/lib/sharing";
import { imageFormats, shareImages } from "@/lib/share-images";
import { useCopy } from "./ritual-provider";
import { ShareLogo } from "./share-logos";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "./ui/dialog";

export function ShareJoy({ view }: { view: View }) {
  const { t, lang } = useCopy();
  const copy = t.share;
  const [imagesOpen, setImagesOpen] = useState(false);
  const [status, setStatus] = useState("");
  const [manual, setManual] = useState(false);
  const payload = sharePayload(lang, view);
  const invitation = `${payload.text}\n${payload.url}`;
  async function copyValue(value: string, message: string) {
    try {
      if (!navigator.clipboard?.writeText) throw new Error("Clipboard unavailable");
      await navigator.clipboard.writeText(value);
      setManual(false);
      setStatus(message);
    } catch {
      setManual(true);
      setStatus(copy.manual);
    }
  }
  async function nativeShare() {
    if (!navigator.share) {
      await copyValue(invitation, copy.textCopied);
      return;
    }
    try {
      await navigator.share(payload);
      setStatus("");
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") return;
      setStatus(copy.error);
    }
  }
  return (
    <section className="share-joy" aria-labelledby="share-title">
      <div className="share-heading">
        <span className="share-emblem">
          <Sparkles size={26} strokeWidth={1.4} />
        </span>
        <div>
          <h2 id="share-title">{copy.title}</h2>
          <p>{copy.description}</p>
        </div>
      </div>
      <div className="share-platforms" aria-label={copy.shareVia}>
        {shareLinks(lang, view).map(({ brand, name, href }) => (
          <a
            key={brand}
            className="share-platform"
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${copy.shareVia} ${name}`}
          >
            <ShareLogo brand={brand} />
            {name}
          </a>
        ))}
        <a
          className="share-platform"
          href={emailShareLink(lang, view)}
          aria-label={`${copy.shareVia} ${copy.email}`}
        >
          <Mail size={21} />
          {copy.email}
        </a>
        <button
          className="share-platform"
          onClick={() => setImagesOpen(true)}
          aria-label={`${copy.formats}: Instagram / Stories`}
        >
          <ShareLogo brand="instagram" />
          Instagram / Stories
        </button>
      </div>
      <div className="share-tools">
        <button className="primary-button" onClick={() => void nativeShare()}>
          <Share2 size={19} />
          {copy.native}
        </button>
        <button className="share-tool" onClick={() => void copyValue(payload.url, copy.copied)}>
          {status === copy.copied ? <Check size={19} /> : <LinkIcon size={19} />}
          {copy.copy}
        </button>
        <button className="share-tool" onClick={() => void copyValue(invitation, copy.textCopied)}>
          <Copy size={19} />
          {copy.copyText}
        </button>
      </div>
      <p className="share-status" role="status">
        {status}
      </p>
      {manual && (
        <textarea
          className="share-manual"
          aria-label={copy.manual}
          readOnly
          value={invitation}
          onFocus={(event) => event.currentTarget.select()}
        />
      )}
      <p className="share-privacy">
        <ShieldCheck size={17} />
        {copy.privacy}
      </p>
      <Dialog open={imagesOpen} onOpenChange={setImagesOpen}>
        <DialogContent className="share-dialog" closeLabel={copy.close}>
          <DialogTitle>{copy.formats}</DialogTitle>
          <DialogDescription>{copy.formatNote}</DialogDescription>
          <div className="share-image-grid">
            {(["wide", "square", "story"] as const).map((format) => (
              <article className="share-image-card" key={format}>
                <div className="share-image-frame">
                  <img
                    src={shareImages[lang][format]}
                    width={imageFormats[format].width}
                    height={imageFormats[format].height}
                    loading="lazy"
                    alt={copy.alt}
                  />
                </div>
                <h3>{copy[format]}</h3>
                <p>
                  {imageFormats[format].width} × {imageFormats[format].height}
                </p>
                <a
                  className="share-platform"
                  href={shareImages[lang][format]}
                  download={`myneuroage-${lang}-${format}.jpg`}
                  aria-label={`${copy.save}: ${copy[format]}`}
                >
                  <Download size={18} />
                  {copy.save}
                </a>
              </article>
            ))}
          </div>
          <label className="share-invitation-label">
            {copy.copyText}
            <textarea
              className="share-manual"
              readOnly
              value={invitation}
              onFocus={(event) => event.currentTarget.select()}
            />
          </label>
          <button
            className="primary-button"
            onClick={() => void copyValue(invitation, copy.textCopied)}
          >
            <Copy size={18} />
            {copy.copyText}
          </button>
          <p className="share-dialog-status" role="status">
            {status}
          </p>
        </DialogContent>
      </Dialog>
    </section>
  );
}
