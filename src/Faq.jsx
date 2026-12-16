import React from 'react';
export default function Faq({t}){return <section className="section wrap faq" id="faq" aria-labelledby="faq-title"><h2 id="faq-title">{t.faq.title}</h2><div>{t.faq.items.filter(item=>item.answer.trim()).map(item=><details key={item.question}><summary>{item.question}</summary><p>{item.answer}</p></details>)}</div></section>}
