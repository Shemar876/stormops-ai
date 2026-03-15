function getEquipmentRecommendation(type, severity) {
  const base = {
    'Blocked Road': ['Chainsaw Crew', 'Backhoe'],
    'Bridge Damage': ['Bridge Inspection Team', 'Structural Engineer'],
    Flooding: ['High-Clearance Vehicle', 'Water Pump Unit'],
    Landslide: ['Excavator', 'Bulldozer'],
    SOS: ['Rescue Team', 'Medical Support Unit'],
    'Crop Damage': ['Agricultural Assessment Team'],
    'Utility Damage': ['Utility Repair Crew'],
  }[type] || ['Field Assessment Team'];

  if (severity === 'Critical') return [...base, 'Priority Dispatch'];
  if (severity === 'High') return [...base, 'Senior Supervisor'];
  return base;
}

function getPriorityScore(type, severity) {
  let score = 0;
  if (type === 'SOS') score += 5;
  if (type === 'Bridge Damage') score += 4;
  if (type === 'Blocked Road') score += 3;
  if (type === 'Flooding') score += 3;
  if (type === 'Landslide') score += 4;
  if (type === 'Utility Damage') score += 2;
  if (type === 'Crop Damage') score += 1;

  if (severity === 'Medium') score += 2;
  if (severity === 'High') score += 3;
  if (severity === 'Critical') score += 5;
  return score;
}

module.exports = { getEquipmentRecommendation, getPriorityScore };
