import { generatePremiumTemplate } from './packages/backend/src/services/template-library';
const tpl = generatePremiumTemplate('flyer', 'modern', 0);
console.log('=== ELEMENT LAYOUT (flyer 800x1100) ===');
tpl.designState.elements.forEach(el => {
  const pos = `(${String(el.x).padStart(4)},${String(el.y).padStart(4)})`;
  const sz = `${String(el.width).padStart(4)}x${String(el.height).padStart(4)}`;
  if (el.type === 'text') {
    console.log(`${el.id.padEnd(24)} TEXT ${pos} ${sz} "${el.content.text.substring(0,45)}"`);
  } else {
    console.log(`${el.id.padEnd(24)} SHPE ${pos} ${sz} fill=${String(el.content.fillColor).padEnd(10)} op=${el.opacity}`);
  }
});

console.log('\n=== ELEMENT LAYOUT (business-card 1050x600) ===');
const card = generatePremiumTemplate('business-card', 'luxury', 2);
card.designState.elements.forEach(el => {
  const pos = `(${String(el.x).padStart(4)},${String(el.y).padStart(4)})`;
  const sz = `${String(el.width).padStart(4)}x${String(el.height).padStart(4)}`;
  if (el.type === 'text') {
    console.log(`${el.id.padEnd(24)} TEXT ${pos} ${sz} "${el.content.text.substring(0,45)}"`);
  } else {
    console.log(`${el.id.padEnd(24)} SHPE ${pos} ${sz} fill=${String(el.content.fillColor).padEnd(10)} op=${el.opacity}`);
  }
});
