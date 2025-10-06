export const sampleQuestions = [
  {
    question: '1. ¿Cuáles de las siguientes son dos características de un cable de fibra óptica? (Elija dos opciones).',
    multi: 2,
    options: [
      { text: 'Es más caro que el cable UTP.', correct: true },
      { text: 'Combina anulación, protección y trenzado.', correct: false },
      { text: 'No lo afectan la EMI ni la RFI.', correct: true },
      { text: 'Cada par de cables se encuentra envuelto en papel metálico.', correct: false },
    ],
    explanation: 'La fibra óptica es inmune a EMI/RFI y suele ser más costosa que UTP.'
  },
  {
    question: '2. ¿Qué causa crosstalk dentro de los pares UTP?',
    multi: 1,
    options: [
      { text: 'Uso de alambre trenzado para proteger pares adyacentes', correct: false },
      { text: 'El campo magnético alrededor de los pares adyacentes', correct: true },
      { text: 'Colisiones por uso simultáneo del medio', correct: false },
      { text: 'Reflejo de la onda desde el extremo lejano', correct: false },
    ],
    explanation: 'El crosstalk se produce por el acoplamiento electromagnético entre pares adyacentes.'
  }
];
