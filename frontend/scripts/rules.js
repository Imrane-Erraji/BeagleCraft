let notAllowedRules = [
  "Racism",
  "Hate speech",
  "Any kind of slurs",
  "Cross-trading",
  "IRL trading",
  "Illegal items (for example: fortune 255 pickaxe)",
  "Hacking accounts",
  "Exploits",
  "Doxxing",
  "Lag machines",
  "Excessive toxicity",
  "Excessive cussing",
  "Duping of any kind",
  "Evading punishment",
  "Alt farming",
  "Flooding chat",
  "Gooning",
  "Advertising",
  "Arguing with staff about your punishment. Only in support tickets.",
  "Threats / blackmails",
  "X-ray/esp",
  "Scamming",
  "Lying to staff members",
  "Hax",
  "Harassment"
];

let allowedRules = [
  "Cussing",
  "As long as its not alt farming or punishment evasion, you can have as much alts as you want",
  "Tp trapping"
];

function displayRules(rulesArray, targetListId) {
  const listElement = document.getElementById(targetListId);
  
  if (listElement) {
    listElement.innerHTML = rulesArray
      .map(rule => `<li>${rule}</li>`)
      .join('');
  }
}

displayRules(notAllowedRules, 'not-allowed-list');
displayRules(allowedRules, 'allowed-list');