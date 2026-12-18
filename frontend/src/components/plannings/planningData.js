export const days = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];

export const ranges = {
  Wellness: "Travail postural, mobilité et souplesse. Renforcez votre corps de l'intérieur et retrouvez votre liberté de mouvement, en douceur et en précision.",
  Cardio: "Endurance et dynamisme. Un entraînement rythmé pour repousser vos limites et améliorer durablement votre condition physique.",
  Performance: "Renforcement musculaire et tonicité. Développez votre force et vos capacités physiques, encadré à chaque répétition.",
};

export const moments = ['Matin', 'Midi', 'Soir'];
export const durationMinutes = 45;

// Planning 2027 fourni dans preview-planning-cws-2027-v2.html.
// Modifier les créneaux sous le jour correspondant : heure, cours, gamme et moment.
const weeklySchedule = {
  Lundi: [
    ['09:15', 'Cross Training', 'Performance', 'Matin'],
    ['10:00', 'Wellness Mobility', 'Wellness', 'Matin'],
    ['12:30', 'Cross Biking', 'Cardio', 'Midi'],
    ['17:30', 'Cross Cardio Training', 'Cardio', 'Soir'],
    ['18:15', 'Boxing Bag', 'Cardio', 'Soir'],
    ['19:00', 'Cross Training', 'Performance', 'Soir'],
    ['20:00', 'Pilates', 'Wellness', 'Soir'],
  ],
  Mardi: [
    ['09:15', 'Wellness Move', 'Wellness', 'Matin'],
    ['12:30', 'Masterclass', 'Cardio', 'Midi'],
    ['17:30', 'TRX Training', 'Performance', 'Soir'],
    ['18:15', 'CAF', 'Performance', 'Soir'],
    ['19:00', 'Pilates', 'Wellness', 'Soir'],
    ['20:00', 'Masterclass', 'Cardio', 'Soir'],
  ],
  Mercredi: [
    ['09:15', 'Pilates', 'Wellness', 'Matin'],
    ['10:00', 'Wellness Stretch', 'Wellness', 'Matin'],
    ['12:30', 'Pilates', 'Wellness', 'Midi'],
    ['17:30', 'Cross Training', 'Performance', 'Soir'],
    ['18:15', 'Yoga', 'Wellness', 'Soir'],
    ['19:00', 'Cross Biking', 'Cardio', 'Soir'],
  ],
  Jeudi: [
    ['09:15', 'TRX Training', 'Performance', 'Matin'],
    ['12:30', 'TRX Training', 'Performance', 'Midi'],
    ['17:30', 'Boxing Bag', 'Cardio', 'Soir'],
    ['18:15', 'Cross Cardio Training', 'Cardio', 'Soir'],
    ['19:00', 'Aéro Dance', 'Cardio', 'Soir'],
    ['20:00', 'TRX Training', 'Performance', 'Soir'],
  ],
  Vendredi: [
    ['09:15', 'CAF', 'Performance', 'Matin'],
    ['12:30', 'Boxing Bag', 'Cardio', 'Midi'],
    ['17:30', 'CAF', 'Performance', 'Soir'],
    ['18:15', 'TRX Training', 'Performance', 'Soir'],
    ['19:00', 'Masterclass', 'Cardio', 'Soir'],
  ],
  Samedi: [
    ['09:15', 'Wellness Move', 'Wellness', 'Matin'],
    ['10:00', 'Cross Biking', 'Cardio', 'Matin'],
  ],
};

export const classesByDay = days.map((day, dayIndex) => weeklySchedule[day]
  .map(([time, name, range, moment]) => ({
    id: `${dayIndex}-${time}-${name}`,
    dayIndex,
    time,
    name,
    range,
    moment,
  }))
  .sort((first, second) => first.time.localeCompare(second.time)));

export const classes = classesByDay.flat();
