import { useState } from 'react';
import { Plus } from 'lucide-react';
import { FAQS } from './content.js';
import SiteHeader from './SiteHeader.jsx';
import SiteFooter from './SiteFooter.jsx';
import './site.css';

// Put the team's inbox here. While it is empty the form says so and cannot be sent.
const CONTACT_EMAIL = '';

const ABOUT = [
  {
    title: 'What it does',
    text: 'It reads the four signals together and explains what they suggest, in plain language. Each one is set against your own usual, so a change has context.',
    points: [
      'Sleep: time asleep, efficiency and consistency',
      'Recovery: heart-rate variability and resting heart rate',
      'Nutrition: the meals, macros and water you log',
      'Activity: steps, active time and daily strain',
    ],
  },
  {
    title: 'What it is not',
    text: 'FitnessAI offers general wellness information, not diagnosis or treatment. AI can make mistakes, so weigh what it says against how you feel.',
    points: [
      'Not a doctor: take medical concerns to a qualified professional',
      'Not a verdict on lab results: reference ranges vary by laboratory and person',
      'Not all or nothing: you choose which categories you share',
      'Not tied to a wearable: you can start with habits, manual logs and goals',
    ],
  },
  {
    title: 'Where it is today',
    text: 'This is a preview. Every figure you see is sample data, and no health provider or device is connected.',
    points: [
      'Explore the workspace: sleep, recovery, activity, nutrition and biomarkers',
      'Try the coach with a few set questions and see the numbers behind each answer',
      'See how sharing works by switching categories on and off',
      'Tell us what you think through the Contact us page',
    ],
  },
];

function About({ onNavigate }) {
  return (
    <>
      <header className="fx-head">
        <h1>About FitnessAI</h1>
        <p className="fx-lead">Sleep, recovery, activity and nutrition usually live in separate places. FitnessAI brings them into one picture of your day.</p>
      </header>
      <div className="fx-page-cards">
        {ABOUT.map(({ title, text, points }) => (
          <section key={title}>
            <h2>{title}</h2>
            <p>{text}</p>
            <ul>{points.map((point) => <li key={point}>{point}</li>)}</ul>
          </section>
        ))}
      </div>
      <button type="button" className="fx-button" onClick={() => onNavigate('/contact')}>Get in touch</button>
    </>
  );
}

function Contact() {
  const send = (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const body = `${form.get('message')}\n\nFrom: ${form.get('name')}`;
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent('FitnessAI enquiry')}&body=${encodeURIComponent(body)}`;
  };
  const [ready] = useState(() => CONTACT_EMAIL !== '');

  return (
    <>
      <header className="fx-head">
        <h1>Contact us</h1>
        <p className="fx-lead">Questions or feedback about the preview? Write to us.</p>
      </header>
      <div className="fx-contact">
        <form className="fx-form" onSubmit={send}>
          <label>Your name<input name="name" autoComplete="name" required /></label>
          <label>Message<textarea name="message" rows={6} required /></label>
          {!ready && <p id="fx-contact-note" role="note">Our contact inbox is not live yet, so messages cannot be sent from this page.</p>}
          <button type="submit" className="fx-button" disabled={!ready} aria-describedby={ready ? undefined : 'fx-contact-note'}>Send message</button>
          {ready && <p className="fx-fine">This opens your email app with the message filled in.</p>}
        </form>
        <aside className="fx-answers" aria-labelledby="fx-answers-title">
          <h2 id="fx-answers-title">Quick answers</h2>
          <div className="fx-faq">
            {FAQS.map(([question, answer], index) => (
              <details key={question} name="contact-faq" open={index === 0}>
                <summary>{question}<Plus size={20} aria-hidden="true" /></summary>
                <p>{answer}</p>
              </details>
            ))}
          </div>
        </aside>
      </div>
    </>
  );
}

export default function Page({ name, onNavigate }) {
  return (
    <div className="fx fx-sub is-live">
      <a className="fx-skip" href="#content">Skip to content</a>
      <SiteHeader page={name} onNavigate={onNavigate} />
      <main id="content" className="fx-subpage">
        <div className="fx-wrap">
          {name === 'about' ? <About onNavigate={onNavigate} /> : <Contact />}
        </div>
      </main>
      <SiteFooter page={name} onNavigate={onNavigate} />
    </div>
  );
}
