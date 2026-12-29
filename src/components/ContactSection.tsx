import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Phone, Mail, MapPin, Clock, ArrowRight, ShieldCheck, CheckCircle2, MessageCircle } from 'lucide-react';
import type { LegalTab } from './LegalModal';
import { ComplaintForm } from './ComplaintForm';
import { LeadError, sendLead } from '../lib/sendLead';
import { CONSENT_EVENT, getMapsConsent, setMapsConsent } from '../lib/consent';
import { CALLBACK_DELAY, CONTACT_EMAIL, FORMATION_LABELS, PHONE_DISPLAY, PHONE_TEL, STUDENT_DISCOUNT, WHATSAPP_URL, formatEuros } from '../data/tarifs';

export type ContactTab = 'inscription' | 'reclamation';

interface ContactSectionProps {
  selectedFormation?: string;
  onOpenLegal?: (tab: LegalTab) => void;
  onglet: ContactTab;
  onOnglet: (o: ContactTab) => void;
}

export const ContactSection: React.FC<ContactSectionProps> = ({ selectedFormation, onOpenLegal, onglet, onOnglet }) => {
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [siteWeb, setSiteWeb] = useState(''); // champ piège anti-robots, invisible pour un visiteur
  const [errMsg, setErrMsg] = useState('');
  const [mapsOk, setMapsOk] = useState(false);
  useEffect(() => {
    setMapsOk(getMapsConsent());
    const onChange = (e: Event) => setMapsOk(Boolean((e as CustomEvent).detail?.maps));
    window.addEventListener(CONSENT_EVENT, onChange);
    return () => window.removeEventListener(CONSENT_EVENT, onChange);
  }, []);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    formation: selectedFormation || '',
    message: '',
    student: false,
    agreed: false
  });

  React.useEffect(() => {
    if (selectedFormation) {
      setFormData(prev => ({ ...prev, formation: selectedFormation }));
    }
  }, [selectedFormation]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    const val = type === 'checkbox' ? (e.target as HTMLInputElement).checked : value;
    setFormData(prev => ({ ...prev, [name]: val }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('sending');
    setErrMsg('');
    try {
      await sendLead(
        'contact',
        {
          Prénom: formData.firstName,
          Nom: formData.lastName,
          Email: formData.email,
          Téléphone: formData.phone,
          Formation: FORMATION_LABELS[formData.formation] ?? formData.formation,
          Étudiant: formData.student,
          Message: formData.message,
        },
        siteWeb
      );
      setStatus('sent');
    } catch (err) {
      setErrMsg(err instanceof LeadError ? err.message : '');
      setStatus('error');
    }
  };

  const containerVariants = {
    hidden: { opacity: 0, y: 40 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { 
        duration: 0.8, 
        ease: "easeOut", 
        staggerChildren: 0.15 
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: "easeOut" } }
  };

  return (
    <section id="contact-section" className="w-full py-16 px-4 md:px-8 bg-[#09090b] relative overflow-hidden scroll-mt-20">
      <div className="max-w-7xl mx-auto relative z-10">
        <motion.div 
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6"
        >
          
          {/* Left Block: Contact Form */}
          <motion.div 
            variants={itemVariants}
            className="lg:col-span-7 bg-[#0f0f11] border border-white/5 rounded-2xl p-6 sm:p-8 lg:p-10 shadow-xl"
          >
            <div role="tablist" aria-label="Choix du formulaire" className="grid grid-cols-2 gap-1.5 p-1.5 mb-8 rounded-xl bg-[#18181b] border border-white/10">
              {([['inscription', 'Inscription et renseignements'], ['reclamation', 'Réclamation']] as const).map(([id, titre]) => (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  id={`onglet-${id}`}
                  aria-selected={onglet === id}
                  aria-controls="panneau-formulaire"
                  onClick={() => onOnglet(id)}
                  className={`px-3 py-2.5 rounded-lg text-sm font-semibold transition-colors ${
                    onglet === id ? 'bg-[#ff4d00] text-black' : 'text-zinc-300 hover:text-white hover:bg-white/5'
                  }`}
                >
                  {titre}
                </button>
              ))}
            </div>
            <div role="tabpanel" id="panneau-formulaire" aria-labelledby={`onglet-${onglet}`}>
            {/* Les deux formulaires restent montés : la saisie est conservée d'un onglet à l'autre */}
            <div className={onglet === 'reclamation' ? '' : 'hidden'}>
                <h2 className="text-2xl sm:text-3xl font-bold text-white mb-3">Déposer une réclamation</h2>
                <p className="text-zinc-400 text-sm mb-8 leading-relaxed max-w-md">
                  Un désaccord ou une insatisfaction ? Expliquez-nous la situation. Ce formulaire est réservé aux réclamations.
                </p>
                <ComplaintForm onOpenLegal={onOpenLegal} />
            </div>
            <div className={onglet === 'inscription' ? '' : 'hidden'}>
            <motion.h2 variants={itemVariants} className="text-2xl sm:text-3xl font-bold text-white mb-3">Prêt à passer votre permis ?</motion.h2>
            <motion.p variants={itemVariants} className="text-zinc-400 text-sm mb-8 leading-relaxed max-w-md">
              Remplissez le formulaire ci-dessous. Un conseiller pédagogique
              Convention Permis vous recontactera {CALLBACK_DELAY}.
            </motion.p>

            {status === 'sent' ? (
              <div role="status" className="flex flex-col items-start gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-6">
                <CheckCircle2 className="w-8 h-8 text-emerald-400" />
                <p className="text-white font-bold text-lg">Merci, votre demande est bien envoyée.</p>
                <p className="text-zinc-300 text-sm">Un conseiller vous recontactera {CALLBACK_DELAY}. Besoin d'une réponse tout de suite ? Appelez le <a href={`tel:${PHONE_TEL}`} className="text-[#ff4d00] font-semibold">{PHONE_DISPLAY}</a>.</p>
              </div>
            ) : (
            <form onSubmit={handleSubmit} className="space-y-5 relative">
              <input
                type="text"
                name="site_web"
                value={siteWeb}
                onChange={(e) => setSiteWeb(e.target.value)}
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                className="absolute -left-[9999px] w-px h-px opacity-0"
              />
              <motion.div variants={itemVariants} className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-zinc-300 flex items-center gap-1">
                    Prénom <span className="text-[#ff4d00]">*</span>
                  </label>
                  <input
                    type="text"
                    name="firstName"
                    required
                    value={formData.firstName}
                    onChange={handleChange}
                    className="w-full bg-[#18181b] border border-white/10 rounded-lg px-4 py-2.5 text-white text-sm focus:outline-none focus:border-[#ff4d00] transition-colors"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-zinc-300 flex items-center gap-1">
                    Nom <span className="text-[#ff4d00]">*</span>
                  </label>
                  <input
                    type="text"
                    name="lastName"
                    required
                    value={formData.lastName}
                    onChange={handleChange}
                    className="w-full bg-[#18181b] border border-white/10 rounded-lg px-4 py-2.5 text-white text-sm focus:outline-none focus:border-[#ff4d00] transition-colors"
                  />
                </div>
              </motion.div>

              <motion.div variants={itemVariants} className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-zinc-300 flex items-center gap-1">
                    Email <span className="text-[#ff4d00]">*</span>
                  </label>
                  <input
                    type="email"
                    name="email"
                    required
                    value={formData.email}
                    onChange={handleChange}
                    className="w-full bg-[#18181b] border border-white/10 rounded-lg px-4 py-2.5 text-white text-sm focus:outline-none focus:border-[#ff4d00] transition-colors"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-zinc-300 flex items-center gap-1">
                    Téléphone portable <span className="text-[#ff4d00]">*</span>
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    required
                    value={formData.phone}
                    onChange={handleChange}
                    className="w-full bg-[#18181b] border border-white/10 rounded-lg px-4 py-2.5 text-white text-sm focus:outline-none focus:border-[#ff4d00] transition-colors"
                  />
                </div>
              </motion.div>

              <motion.div variants={itemVariants} className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-zinc-300 flex items-center gap-1">
                    Formation souhaitée <span className="text-[#ff4d00]">*</span>
                  </label>
                  <select
                    name="formation"
                    required
                    value={formData.formation}
                    onChange={handleChange}
                    className="w-full bg-[#18181b] border border-white/10 rounded-lg px-4 py-2.5 text-white text-sm focus:outline-none focus:border-[#ff4d00] transition-colors appearance-none cursor-pointer"
                  >
                    <option value="" disabled className="text-zinc-500">Sélectionnez une formation</option>
                    <option value="permis-b-meca">Permis B (Mécanique)</option>
                    <option value="permis-b-auto">Permis B (Automatique)</option>
                    <option value="conduite-accompagnee">Conduite accompagnée (AAC)</option>
                    <option value="moto-a2">Permis Moto A2</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-zinc-300 flex items-center gap-1">
                    Message <span className="text-zinc-500 text-xs font-normal">(facultatif)</span>
                  </label>
                  <input
                    type="text"
                    name="message"
                    value={formData.message}
                    onChange={handleChange}
                    className="w-full bg-[#18181b] border border-white/10 rounded-lg px-4 py-2.5 text-white text-sm focus:outline-none focus:border-[#ff4d00] transition-colors"
                  />
                </div>
              </motion.div>

              <motion.div variants={itemVariants} className="pt-2">
                <label className="flex items-center gap-3 cursor-pointer text-sm text-zinc-300">
                  <input
                    type="checkbox"
                    name="student"
                    checked={formData.student}
                    onChange={handleChange}
                    className="w-4 h-4 accent-[#ff4d00]"
                  />
                  Je suis étudiant(e) : {formatEuros(STUDENT_DISCOUNT)} de remise sur le permis B, sur justificatif
                </label>
              </motion.div>

              <motion.div variants={itemVariants} className="pt-2">
                <label className="flex items-start gap-3 cursor-pointer group">
                  <div className="relative flex items-center mt-0.5">
                    <input
                      type="checkbox"
                      name="agreed"
                      required
                      checked={formData.agreed}
                      onChange={handleChange}
                      className="peer sr-only"
                    />
                    <div className="w-4 h-4 border border-white/20 rounded bg-[#18181b] peer-checked:bg-[#ff4d00] peer-checked:border-[#ff4d00] transition-colors flex items-center justify-center group-hover:border-white/40">
                      <svg className="w-3 h-3 text-white opacity-0 peer-checked:opacity-100 transition-opacity" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    </div>
                  </div>
                  <span className="text-xs text-zinc-400 leading-snug">
                    J'accepte que mes données soient traitées par Convention Permis dans le cadre de ma demande de renseignements, de prise de rendez-vous ou d'inscription.{' '}
                    <button type="button" onClick={() => onOpenLegal?.('privacy')} className="text-[#ff4d00] hover:underline underline-offset-2">Politique de confidentialité</button>
                  </span>
                </label>
              </motion.div>

              {status === 'error' && (
                <p role="alert" className="text-sm text-red-400">
                  {errMsg ? `${errMsg} ` : "L'envoi n'a pas abouti. Réessayez, ou contactez-nous"}{errMsg ? 'Vous pouvez aussi nous joindre' : ''} au <a href={`tel:${PHONE_TEL}`} className="underline">{PHONE_DISPLAY}</a> ou sur <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className="underline">WhatsApp</a>.
                </p>
              )}

              <motion.button
                variants={itemVariants}
                type="submit"
                disabled={status === 'sending'}
                className="w-full flex items-center justify-center gap-2 bg-[#ff4d00] hover:bg-[#ff5e1a] text-white font-bold py-3.5 px-6 rounded-lg transition-colors mt-6 shadow-[0_0_15px_rgba(255,77,0,0.3)] hover:shadow-[0_0_25px_rgba(255,77,0,0.5)]"
              >
                {status === 'sending' ? 'Envoi en cours…' : "Je m'inscris maintenant"}
                <ArrowRight className="w-4 h-4" />
              </motion.button>
            </form>
            )}
            </div>
            </div>
          </motion.div>

          {/* Middle Block: Contact Info */}
          <motion.div 
            variants={itemVariants}
            className="lg:col-span-5 bg-[#0f0f11] border border-white/5 rounded-2xl p-6 sm:p-8 lg:p-10 shadow-xl flex flex-col"
          >
            <motion.h3 variants={itemVariants} className="text-xl font-bold text-white mb-8">Nous sommes là pour vous</motion.h3>
            
            <div className="space-y-6 flex-1">
              
              <motion.div variants={itemVariants} className="flex items-start gap-4">
                <Phone className="w-5 h-5 text-[#ff4d00] shrink-0 mt-0.5" />
                <a href={`tel:${PHONE_TEL}`} className="text-zinc-200 text-sm font-medium hover:text-[#ff4d00]">{PHONE_DISPLAY}</a>
              </motion.div>

              <motion.div variants={itemVariants} className="flex items-start gap-4">
                <MessageCircle className="w-5 h-5 text-[#ff4d00] shrink-0 mt-0.5" />
                <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className="text-zinc-200 text-sm font-medium hover:text-[#ff4d00]">Nous écrire sur WhatsApp</a>
              </motion.div>

              <motion.div variants={itemVariants} className="flex items-start gap-4">
                <Mail className="w-5 h-5 text-[#ff4d00] shrink-0 mt-0.5" />
                <a href={`mailto:${CONTACT_EMAIL}`} className="text-zinc-200 text-sm font-medium break-all hover:text-[#ff4d00]">{CONTACT_EMAIL}</a>
              </motion.div>

              <motion.div variants={itemVariants} className="flex items-start gap-4">
                <MapPin className="w-5 h-5 text-[#ff4d00] shrink-0 mt-0.5" />
                <span className="text-zinc-200 text-sm font-medium leading-snug">
                  122 rue de l'Abbé Groult<br />
                  75015 Paris
                </span>
              </motion.div>

              <motion.div variants={itemVariants} className="flex items-start gap-4">
                <ShieldCheck className="w-5 h-5 text-[#ff4d00] shrink-0 mt-0.5" />
                <span className="text-zinc-200 text-sm font-medium leading-snug">
                  Métro 12 : Convention<br />
                  Métro 8 : Félix Faure
                </span>
              </motion.div>

              <motion.div variants={itemVariants} className="flex items-start gap-4 pt-2">
                <Clock className="w-5 h-5 text-[#ff4d00] shrink-0 mt-0.5" />
                <div className="text-zinc-200 text-sm font-medium leading-relaxed">
                  <div className="flex gap-2">
                    <span className="w-20">Lundi :</span>
                    <span>12h00 – 20h00</span>
                  </div>
                  <div className="flex gap-2">
                    <span className="w-20">Mar – Jeu :</span>
                    <span>10h00 – 20h00</span>
                  </div>
                  <div className="flex gap-2">
                    <span className="w-20">Vendredi :</span>
                    <span>10h00 – 13h00, 14h00 – 20h00</span>
                  </div>
                  <div className="flex gap-2">
                    <span className="w-20">Samedi :</span>
                    <span>10h00 – 18h00</span>
                  </div>
                  <div className="flex gap-2 text-zinc-500">
                    <span className="w-20">Dimanche :</span>
                    <span>fermé</span>
                  </div>
                </div>
              </motion.div>
            </div>
          </motion.div>

          {/* Bottom Block: Map representation */}
          <motion.div 
            variants={itemVariants}
            className="lg:col-span-12 bg-[#0f0f11] border border-white/5 rounded-2xl overflow-hidden shadow-xl h-[300px] lg:h-[400px] relative group"
          >
            {/* Google Maps Iframe : chargée uniquement après consentement (contenu tiers) */}
            {mapsOk ? (
            <iframe
              title="Carte Convention Permis"
              src="https://maps.google.com/maps?q=122%20rue%20de%20l'Abbé%20Groult,%2075015%20Paris&t=&z=15&ie=UTF8&iwloc=&output=embed"
              className="absolute inset-0 w-full h-full border-0"
              style={{ filter: 'invert(90%) hue-rotate(180deg) brightness(85%) contrast(110%)' }}
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            ></iframe>
            ) : (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 p-6 text-center bg-[#0f0f11]">
                <p className="text-sm text-zinc-300 max-w-md">
                  Agence : 122 rue de l'Abbé Groult, 75015 Paris. La carte est fournie par Google Maps, qui peut déposer des cookies.
                </p>
                <div className="flex flex-col sm:flex-row gap-3">
                  <button
                    type="button"
                    onClick={() => setMapsConsent(true)}
                    className="px-5 py-2.5 rounded-xl bg-[#ff4d00] hover:bg-[#ff5e1a] text-white text-sm font-bold transition-colors"
                  >
                    Afficher la carte
                  </button>
                  <a
                    href="https://www.google.com/maps/search/?api=1&query=122%20rue%20de%20l'Abb%C3%A9%20Groult%2075015%20Paris"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-5 py-2.5 rounded-xl border border-white/15 text-zinc-200 text-sm font-semibold hover:border-white/40 transition-colors"
                  >
                    Ouvrir dans Google Maps
                  </a>
                </div>
              </div>
            )}
            
            {/* Vignette overlay for map integration */}
            <div className="absolute inset-0 pointer-events-none shadow-[inset_0_0_40px_rgba(15,15,17,0.8)]"></div>
          </motion.div>

        </motion.div>
      </div>
    </section>
  );
};
