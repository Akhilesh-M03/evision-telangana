export const getPriorityColor = (level) => {
  switch (level) {
    case 'critical': return '#ef4444'; // Red
    case 'high': return '#f97316';     // Orange
    case 'medium': return '#fbbf24';   // Yellow
    case 'low': return '#10b981';      // Green
    default: return '#15803d';
  }
};
