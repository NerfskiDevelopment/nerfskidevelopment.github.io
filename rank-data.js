const leaderboardUrl = new URL("https://server.ghoulvalley.com:4505/api/");
const rankBoards = {
  levels: { title: "Player Levels", score: "Level", art: ["star", "coin"], featured: true },
  pets: { title: "Pet Levels", score: "Level", art: ["dino", "dawg"], featured: true },
  "pet-parties": { title: "Pet Parties", score: "Total Level", art: ["dawg", "dino"] },
  "weekly-xp": { title: "Weekly XP Gain", score: "XP", art: ["star"] },
  "monster-hunters": { title: "Monster Hunters", score: "Lifetime Kills", art: ["flame-wand", "thorn"] },
  "hours-online": { title: "Hours Online", score: "Hours", art: ["log"] },
  coins: { title: "Coins", score: "Balance", art: ["coin"] },
  "wishing-well": { title: "Wishing Well Donors", score: "Coins Donated", art: ["coin"] },
  shards: { title: "Shards", score: "Balance", art: ["star"] },
  fame: { title: "Fame", score: "Friend Lists", art: ["guild-flag"] },
  "guild-levels": { title: "Guild Levels", score: "Total Member Levels", guild: true, art: ["guild-flag", "star"] },
  "guild-contribution": { title: "Guild Contribution", score: "Contribution", guild: true, art: ["guild-flag", "coin"] },
  contribution: { title: "Player Contribution", score: "Contribution", art: ["guild-flag"] },
  "pvp-kills": { title: "Two-Hour PvP Kills", score: "Two-Hour Kills", art: ["thorn", "wand"] },
  "all-time-pvp-kills": { title: "All-Time PvP Kills", score: "Lifetime Kills", art: ["thorn", "wand"] },
  "koth-wins": { title: "King of the Hill Wins", score: "Lifetime Wins", art: ["guild-flag", "star"] },
  "gvg-kills": { title: "GvG Kills", score: "Lifetime Kills", guild: true, art: ["guild-flag", "thorn"] },
  "peak-damage": { title: "Peak Damage", score: "Highest Hit", art: ["flame-wand"] }
};
const rankNumber = new Intl.NumberFormat("en-US");

async function readRanks(path, cache = "default") {
  const response = await fetch(new URL(path, leaderboardUrl), { cache });
  if (!response.ok) throw new Error("Rankings unavailable");
  return response.json();
}

function loadRankings() {
  return readRanks("leaderboards");
}
