const abbreviate = require("number-abbreviate");

exports.format = (type, value) => {
  if (type === "balance") {
    return abbreviate(value, 2);
  }
  if (type === "distance") {
    const km = value / 100000;
    return `${km.toFixed(2)}km`;
  }
  if (type === "time") {
    const mins = Number(value);
    if (isNaN(mins)) return "0m";

    const d = Math.floor(mins / 1440);
    const h = Math.floor((mins % 1440) / 60);
    const m = mins % 60;

    return (
      [d ? `${d}d` : "", h ? `${h}h` : "", m ? `${m}m` : ""]
        .filter(Boolean)
        .join(" ") || "0m"
    );
  } else {
    return value;
  }
};
