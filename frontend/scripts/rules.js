const notAllowedRules = [
  "Racism = mute",
  "Hate speech = tempmute",
  "Any kind of slurs = tempmute",
  "Cross-trading = ban",
  "IRL trading = ban",
  "Illegal items (for example: fortune 255 pickaxe) = ban",
  "Hacking accounts = ban",
  "Exploits = ban",
  "Doxxing = ban",
  "Lag machines = tempban",
  "excessive toxicity = tempmute",
  "excessive cussing = tempmute",
  "duping of any kind = ban",
  "evading punishment = ban",
  "alt farming = ban",
  "flooding chat = mute/tempmute",
  "advertising = mute",
  "arguing with staff about your punishment. only in support tickets. = mute",
  "threats / blackmails = ban",
  "xray/esp = ban",
  "scamming = ban",
  "lying to staff members = ban",
  "hax = ban",
  "harrasment = mute",
  "excessive tagging staff = mute/ban (depends on how much times the pinged)"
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