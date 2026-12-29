import React from 'react';
import { FileText, ExternalLink, Download } from 'lucide-react';

// Documents du label « Qualité des formations au sein des écoles de conduite » (arrêté du 26 février 2018 modifié),
// fournis par l'auto-école le 07/12/2026 (rendez-vous post-permis : 29/12/2026). Fichiers PDF d'origine (texte vectoriel, net à tous les zooms) dans public/label/.
interface LabelDoc {
  titre: string;
  detail: string;
  fichier: string;
  pages: number;
}

const GROUPES: { titre: string; docs: LabelDoc[] }[] = [
  {
    titre: 'Enjeux et déroulement des formations',
    docs: [
      { titre: 'Enjeux et déroulement de la formation : permis B', detail: 'Boîte manuelle, boîte automatique, apprentissage anticipé (AAC) et conduite supervisée', fichier: '01-enjeux-deroulement-permis-B.pdf', pages: 2 },
      { titre: 'Enjeux et déroulement de la formation : permis moto', detail: 'Catégories A1, A2 et A (passerelle)', fichier: '01b-enjeux-deroulement-moto-A-A1-A2.pdf', pages: 2 },
      { titre: "Lieu et conditions d'usage de la piste", detail: 'Formation moto hors circulation', fichier: '01c-lieu-conditions-usage-piste.pdf', pages: 1 },
      { titre: 'Formations complémentaires', detail: 'B96, permis BE et passerelle boîte automatique vers boîte manuelle', fichier: '02-B96-BE-passerelle.pdf', pages: 2 },
      { titre: 'Apprentissage anticipé et conduite supervisée', detail: 'Conduite accompagnée (AAC) et conduite supervisée', fichier: '06-AAC-conduite-supervisee.pdf', pages: 1 },
    ],
  },
  {
    titre: 'Programmes de formation',
    docs: [
      { titre: 'Programme de formation : permis B', detail: 'Code de la route et conduite, conforme au REMC', fichier: '07a-programme-permis-B.pdf', pages: 1 },
      { titre: 'Programme de formation : permis A2', detail: 'Code moto et conduite, conforme au REMC', fichier: '07b-programme-permis-A2.pdf', pages: 1 },
      { titre: 'Programme de formation : permis A1', detail: 'Code moto et conduite, conforme au REMC', fichier: '07c-programme-permis-A1.pdf', pages: 1 },
    ],
  },
  {
    titre: 'Évaluation des élèves',
    docs: [
      { titre: "Procédé d'évaluation", detail: 'Évaluation de départ, évaluations en cours et en fin de formation', fichier: '08-procede-evaluation.pdf', pages: 1 },
    ],
  },
  {
    titre: 'Après le permis',
    docs: [
      { titre: 'Le rendez-vous post-permis', detail: 'Formation complémentaire de 7 heures pour réduire la période probatoire', fichier: '05-rendez-vous-post-permis.pdf', pages: 1 },
    ],
  },
  {
    titre: "Organisation de l'auto-école",
    docs: [
      { titre: 'Horaires des cours théoriques et pratiques', detail: 'Organisation des formations théoriques et pratiques', fichier: 'horaires-cours-theoriques-pratiques.pdf', pages: 1 },
      { titre: 'Règlement intérieur', detail: 'Applicable à tous les élèves', fichier: '03-reglement-interieur.pdf', pages: 2 },
      { titre: "Liste des enseignants et de l'équipe", detail: 'Liste à jour au 2 décembre 2026', fichier: 'liste-enseignants-equipe.pdf', pages: 1 },
      { titre: 'Liste des référents', detail: 'Liste à jour au 2 décembre 2026', fichier: 'liste-referents.pdf', pages: 1 },
      { titre: 'Écoles de conduite adaptées aux personnes en situation de handicap', detail: 'Structures vers lesquelles nous orientons les élèves concernés', fichier: 'ecoles-adaptees-handicap.pdf', pages: 1 },
    ],
  },
];

export const LabelDocuments: React.FC = () => {
  const base = `${import.meta.env.BASE_URL}label/`;
  return (
    <div className="space-y-6">
      <p className="text-zinc-300">
        Convention Permis met à la disposition du public les informations prévues par le label
        <strong className="text-white"> « Qualité des formations au sein des écoles de conduite »</strong> (arrêté du 26 février 2018 modifié).
        Chaque document s'ouvre en grand format dans un nouvel onglet et peut être téléchargé (PDF).
      </p>
      {GROUPES.map((g) => (
        <section key={g.titre} className="space-y-3">
          <h4 className="text-white font-bold text-sm uppercase tracking-wider">{g.titre}</h4>
          <ul className="space-y-2">
            {g.docs.map((d) => (
              <li
                key={d.fichier}
                className="flex flex-col sm:flex-row sm:items-center gap-3 p-3.5 rounded-xl bg-white/[0.03] border border-white/10"
              >
                <div className="flex items-start gap-3 flex-1 min-w-0">
                  <FileText className="w-5 h-5 text-[#ff4d00] shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <a
                      href={base + d.fichier}
                      target="_blank"
                      rel="noopener"
                      className="text-white font-semibold hover:text-[#ff4d00] transition-colors"
                    >
                      {d.titre}
                    </a>
                    <p className="text-xs text-zinc-400">
                      {d.detail} · PDF, {d.pages} page{d.pages > 1 ? 's' : ''}
                    </p>
                  </div>
                </div>
                <div className="flex gap-2 shrink-0">
                  <a
                    href={base + d.fichier}
                    target="_blank"
                    rel="noopener"
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#ff4d00] text-black text-xs font-bold hover:bg-[#ff5e1a] transition-colors"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    Ouvrir en grand
                  </a>
                  <a
                    href={base + d.fichier}
                    download
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-white/20 text-white text-xs font-semibold hover:bg-white/10 transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Télécharger
                  </a>
                </div>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
};
