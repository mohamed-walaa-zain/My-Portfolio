import React, { useRef, useState } from 'react';
import { config } from './config.js';

const mail = ([subject, body]) => `mailto:${config.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body.replaceAll('\n', '\r\n'))}`;

export default function Contact({ t }) {
  const c = t.contact;
  const [copied, setCopied] = useState(false);
  const address = useRef(null);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(config.email);
      setCopied(true); setTimeout(() => setCopied(false), 2500);
    } catch { getSelection().selectAllChildren(address.current); } // copying refused: leave it selected instead
  };
  return <>
    <section className="contact wrap" id="contact" aria-labelledby="contact-title">
      <h2 id="contact-title">{c.title}</h2><p>{c.text}</p>
      <div className="actions">
        <a className="button" href={mail(c.jobMail)}>{c.job}</a>
        <a className="button" href={mail(c.projectMail)}>{c.project}</a>
        {config.cvFile && <a className="button secondary" href={config.cvFile} download>{t.cv}</a>}
        {config.whatsapp && <a className="button secondary" href={config.whatsapp}>{t.whatsapp}</a>}
        {config.github && <a className="button secondary" href={config.github} target="_blank" rel="noreferrer">{t.github}</a>}
        {config.linkedin && <a className="button secondary" href={config.linkedin} target="_blank" rel="noreferrer">{t.linkedin}</a>}
      </div>
      <p className="copy-email"><bdi ref={address}>{config.email}</bdi> <button className="text-button" type="button" onClick={copy}>{copied ? c.copied : c.copy}</button><span className="sr-only" role="status">{copied ? c.copied : ''}</span></p>
    </section>
    <footer className="wrap footer"><p>{c.name}, {t.footer}</p><div className="footer-links">{config.portfolioFile && <a href={config.portfolioFile} download>{t.portfolio}</a>}<a href="#top">{t.back}</a></div></footer>
  </>;
}
