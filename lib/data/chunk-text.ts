export const TEXT = `# Rented bicycles
Everyone from the age of sixteen can rent a bicycle. Please bring an identity card.
## Prices
A day costs 14 euros. A week costs 60 euros. Members of the city library pay half of it.
## Cancelling
You can cancel free of charge until 24 hours before the start. After that, you pay 5 euros. In case of a storm warning, we give you the money back.
## Damage
Please report damage on the same day. You do not pay for a flat tyre. For a lost key, we charge 20 euros.
# Rented boats
Boats are only for people over eighteen. A life jacket is included.
## Prices
An hour costs 19 euros. A day costs 85 euros. Members of the city library pay the full price.
## Cancelling
You can cancel free of charge until 7 days before the start. After that, you pay 40 euros.`;

export const QUESTIONS = [
  { q: 'How much does a boat cost per day?', needs: ['boats', 'A day costs 85 euros.'] },
  { q: 'What do library members pay for a week with a bicycle?', needs: ['bicycles', 'A week costs 60 euros.', 'Members of the city library pay half of it.'] },
  { q: 'What does it cost to cancel a boat 3 days before?', needs: ['boats', '7 days before the start.', 'After that, you pay 40 euros.'] },
  { q: 'What do I pay for a lost bicycle key?', needs: ['bicycles', 'For a lost key, we charge 20 euros.'] },
];
