import React from 'react';
import { renderToString } from 'react-dom/server';
import App from './App.jsx';
import en from './en.json';
import ar from './ar.json';
import signatureEn from './signature-en.json';
import signatureAr from './signature-ar.json';
export function render(lang, page = 'home') {
  return renderToString(<App lang={lang} page={page} t={lang === 'ar' ? ar : en} signature={lang === 'ar' ? signatureAr : signatureEn} />);
}
