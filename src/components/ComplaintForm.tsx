import React, { useState } from 'react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import type { LegalTab } from './LegalModal';
import { LeadError, sendLead } from '../lib/sendLead';
import { PHONE_DISPLAY, PHONE_TEL } from '../data/tarifs';

// Formulaire de réclamation (demande de l'auto-école du 24/12/2026) : distinct du formulaire d'inscription,
// envoyé à la même boîte avec l'objet « Réclamation site » fixé par le serveur.
const PROFILS = ['Élève', 'Ancien élève', "Parent ou représentant légal d'un élève", 'Autre'];
const OBJETS = [
  'Leçons de conduite',
  'Code de la route',
  "Présentation à l'examen",
  'Contrat, tarif ou facturation',
  'Accueil et relation avec l’équipe',
  'Autre',
];

const CHAMP =
  'w-full bg-[#18181b] border border-white/10 rounded-lg px-4 py-2.5 text-white text-sm focus:outline-none focus:border-[#ff4d00] transition-colors';
const LIBELLE = 'text-sm font-medium text-zinc-300 flex items-center gap-1';
const Requis = () => <span className="text-[#ff4d00]">*</span>;

export const ComplaintForm: React.FC<{ onOpenLegal?: (tab: LegalTab) => void }> = ({ onOpenLegal }) => {
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [errMsg, setErrMsg] = useState('');
  const [siteWeb, setSiteWeb] = useState(''); // champ piège anti-robots, invisible pour un visiteur
  const [d, setD] = useState({ prenom: '', nom: '', email: '', tel: '', profil: '', objet: '', message: '' });
  const maj = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setD((p) => ({ ...p, [name]: value }));
  };

  const envoyer = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('sending');
    setErrMsg('');
    try {
      await sendLead(
        'reclamation',
        {
          Prénom: d.prenom,
          Nom: d.nom,
          Email: d.email,
          Téléphone: d.tel,
          'Vous êtes': d.profil,
          Objet: d.objet,
          Message: d.message,
        },
        siteWeb
      );
      setStatus('sent');
    } catch (err) {
      setErrMsg(err instanceof LeadError ? err.message : '');
      setStatus('error');
    }
  };

  if (status === 'sent') {
    return (
      <div role="status" className="flex flex-col items-start gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-6">
        <CheckCircle2 className="w-8 h-8 text-emerald-400" />
        <p className="text-white font-bold text-lg">Votre réclamation est bien envoyée.</p>
        <p className="text-zinc-300 text-sm">
          Elle sera étudiée par l'équipe de Convention Permis, qui vous répondra à l'adresse {d.email}.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={envoyer} className="space-y-5 relative">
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
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <label className="block space-y-1.5">
          <span className={LIBELLE}>Prénom <Requis /></span>
          <input type="text" name="prenom" required maxLength={120} autoComplete="given-name" value={d.prenom} onChange={maj} className={CHAMP} />
        </label>
        <label className="block space-y-1.5">
          <span className={LIBELLE}>Nom <Requis /></span>
          <input type="text" name="nom" required maxLength={120} autoComplete="family-name" value={d.nom} onChange={maj} className={CHAMP} />
        </label>
        <label className="block space-y-1.5">
          <span className={LIBELLE}>Email <Requis /></span>
          <input type="email" name="email" required maxLength={160} autoComplete="email" value={d.email} onChange={maj} className={CHAMP} />
        </label>
        <label className="block space-y-1.5">
          <span className={LIBELLE}>Téléphone <span className="text-zinc-500 text-xs font-normal">(facultatif)</span></span>
          <input type="tel" name="tel" maxLength={40} autoComplete="tel" value={d.tel} onChange={maj} className={CHAMP} />
        </label>
        <label className="block space-y-1.5">
          <span className={LIBELLE}>Vous êtes <Requis /></span>
          <select name="profil" required value={d.profil} onChange={maj} className={`${CHAMP} appearance-none cursor-pointer`}>
            <option value="" disabled>Sélectionnez</option>
            {PROFILS.map((p) => <option key={p}>{p}</option>)}
          </select>
        </label>
        <label className="block space-y-1.5">
          <span className={LIBELLE}>Objet de la réclamation <Requis /></span>
          <select name="objet" required value={d.objet} onChange={maj} className={`${CHAMP} appearance-none cursor-pointer`}>
            <option value="" disabled>Sélectionnez</option>
            {OBJETS.map((o) => <option key={o}>{o}</option>)}
          </select>
        </label>
      </div>
      <label className="block space-y-1.5">
        <span className={LIBELLE}>Votre réclamation <Requis /></span>
        <textarea
          name="message"
          required
          rows={6}
          maxLength={8000}
          placeholder="Décrivez les faits, avec les dates si possible, et la solution que vous souhaitez."
          value={d.message}
          onChange={maj}
          className={`${CHAMP} resize-y placeholder:text-zinc-500`}
        />
      </label>
      <p className="text-xs text-zinc-400 leading-snug">
        Vos données servent uniquement à traiter votre réclamation.{' '}
        <button type="button" onClick={() => onOpenLegal?.('privacy')} className="text-[#ff4d00] hover:underline underline-offset-2">
          Politique de confidentialité
        </button>
      </p>
      {status === 'error' && (
        <p role="alert" className="text-sm text-red-400">
          {errMsg || "L'envoi n'a pas abouti. Réessayez dans un instant."} Vous pouvez aussi nous joindre au{' '}
          <a href={`tel:${PHONE_TEL}`} className="underline">{PHONE_DISPLAY}</a>.
        </p>
      )}
      <button
        type="submit"
        disabled={status === 'sending'}
        className="w-full flex items-center justify-center gap-2 bg-white hover:bg-zinc-200 text-black font-bold py-3.5 px-6 rounded-lg transition-colors disabled:opacity-60"
      >
        {status === 'sending' ? 'Envoi en cours…' : 'Envoyer ma réclamation'}
        <ArrowRight className="w-4 h-4" />
      </button>
    </form>
  );
};
