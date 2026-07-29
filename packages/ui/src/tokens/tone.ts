// Vocabulario de intensidad del sistema visual. Lo consumen los componentes de
// todas las capas.
//   seal  → urgente / acción / error   (--seal)
//   ochre → aviso, requiere atención    (--ochre)
//   quiet → informativo, sin urgencia   (--rule / --ink-soft)
export type Tone = 'seal' | 'ochre' | 'quiet'
