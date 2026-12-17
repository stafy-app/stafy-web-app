/** Dated greeting messages. The admin can change a message's text or switch it off (overrides keyed by `id`). When two periods overlap the shorter one wins on the shared days (Moș Nicolae over "Până la Crăciun"). `{an}` becomes the year of that day. */
export interface SeasonMoment {
  id: string
  /** `MM-DD`. */
  start: string
  end: string
  label: string
  title: string
  text: string
}

export const WINTER_MOMENTS: SeasonMoment[] = [
  { id: 'national', start: '12-01', end: '12-01', label: '1 Decembrie', title: 'La mulți ani, România!', text: 'O zi liberă, cu steaguri la ferestre. Pontajele vă așteaptă cuminți până mâine.' },
  { id: 'advent', start: '12-02', end: '12-23', label: 'Până la Crăciun', title: 'Miroase a cozonac', text: 'Decembrie e luna în care toată lumea aleargă. Măcar orele să fie numărate fără grabă.' },
  { id: 'nicolae', start: '12-06', end: '12-06', label: 'Moș Nicolae', title: 'Ați lustruit ghetele?', text: 'Sperăm că Moș Nicolae v-a lăsat ceva bun. Noi v-am lăsat rapoartele la zi.' },
  { id: 'ajun', start: '12-24', end: '12-24', label: 'Ajunul Crăciunului', title: 'Ajun cu colinde', text: 'Lăsați pontajul pe mâna noastră și mergeți la colindat. Ne vedem după sărbători.' },
  { id: 'craciun', start: '12-25', end: '12-26', label: 'Crăciun', title: 'Crăciun fericit!', text: 'Vă dorim liniște, masă bogată și oameni dragi în jur. Mulțumim că sunteți cu noi.' },
  { id: 'intre', start: '12-27', end: '12-30', label: 'Între sărbători', title: 'Zilele dintre ani', text: 'Puțin program, multă cafea. Dacă lucrați zilele astea, le numărăm cu grijă.' },
  { id: 'revelion', start: '12-31', end: '12-31', label: 'Revelion', title: 'Ultima zi din {an}', text: 'Mulțumim pentru fiecare oră pontată anul acesta. Ne vedem dincolo de miezul nopții.' },
  { id: 'anulnou', start: '01-01', end: '01-06', label: 'Anul Nou', title: 'La mulți ani în {an}!', text: 'Un an cu luni liniștite, rapoarte gata la timp și echipe pe care te poți baza. Foaie curată, primul pontaj e la un clic distanță.' },
  { id: 'ion', start: '01-07', end: '01-07', label: 'Sfântul Ion', title: 'La mulți ani, Ioni și Ioane!', text: 'Ultima sărbătoare din șirul de iarnă. Cu ea, Stafy își scoate căciula până la anul.' },
]
