import { useState } from 'react';
import { LazyMotion, domAnimation, m, useReducedMotion } from 'framer-motion';
import { ArrowRight, Check, Sparkles } from 'lucide-react';
import MobilePhoneMockup from './MobilePhoneMockup';
import { FEATURES } from './MobileShowcaseData';
import './MobileShowcase.css';

export default function MobileShowcase({ onOpenAuth }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const reducedMotion = useReducedMotion() ?? false;
  const feature = FEATURES[activeIndex];
  const ActiveIcon = feature.icon;

  return (
    <LazyMotion features={domAnimation}>
      <section className="mobile-showcase redesign-tour" id="showcase" aria-label="FitnessAI product preview">
        <div className="redesign-tour__heading">
          <span><Sparkles size={14} /> A closer look</span>
          <h2>One clear view.<br /><em>More useful context.</em></h2>
          <p>Explore sample screens for the everyday signals that shape how you feel.</p>
        </div>
        <div className="redesign-tour__stage">
          <div className="redesign-tour__copy" aria-live="polite">
            <m.div key={feature.label} initial={false} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.24 }}>
              <span className="redesign-tour__eyebrow"><ActiveIcon size={17} /> {feature.label}</span>
              <h3>{feature.title}</h3>
              <p>{feature.description}</p>
              <ul>{feature.benefits.map((benefit) => <li key={benefit}><Check size={15} /> {benefit}</li>)}</ul>
              <div className="redesign-tour__why"><small>WHY IT MATTERS</small><p>{feature.useCase}</p></div>
              <button type="button" onClick={() => onOpenAuth('signup')}>Build your health picture <ArrowRight size={16} /></button>
            </m.div>
          </div>
          <div className="redesign-tour__device"><MobilePhoneMockup feature={feature} index={activeIndex} reducedMotion={reducedMotion} /></div>
          <aside className="redesign-tour__aside">
            <span>Sample screen</span>
            <strong>{feature.title}</strong>
            <p>{feature.useCase}</p>
            <div className="redesign-tour__sample"><i /> No device or health account connected</div>
          </aside>
        </div>
        <div className="redesign-tour__controls" role="group" aria-label="Choose a product screen">
          {FEATURES.map((item, index) => (
            <button key={item.label} type="button" className={index === activeIndex ? 'is-active' : ''} onClick={() => setActiveIndex(index)} aria-pressed={index === activeIndex}>
              <span>0{index + 1}</span>{item.label}
            </button>
          ))}
        </div>
      </section>
    </LazyMotion>
  );
}
