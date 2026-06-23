#!/usr/bin/env node
/**
 * publish-episode.js
 *
 * Called by the podcast pipeline (agent.js / agent-better.js / agent-wrong.js)
 * after an episode has been mixed, to publish it to the website.
 *
 * Usage:
 *   node scripts/publish-episode.js \
 *     --show tdbs \
 *     --date 2026-06-22 \
 *     --title "The Day the Map Lied" \
 *     --teaser "Alex and Jordan trace a 1920s border dispute..." \
 *     --audio /path/to/local/mixed.mp3 \
 *     --duration 24:10 \
 *     --tone dystopian            (TDBS only, optional)
 *
 * What this does (TODO items are not yet wired up — see below):
 *   1. Upload the mp3 to object storage and get back a public URL
 *      [TODO: wire up Cloudflare R2 / S3 client + credentials]
 *   2. Prepend the new episode object to data/{show}.json
 *   3. Commit and push the data change so the live site picks it up
 *      [TODO: configure git remote + auth (deploy key or token) for automated push]
 */

const fs = require("fs");
const path = require("path");

const VALID_SHOWS = ["tdbs", "tdbb", "tdbw"];

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i++) {
    if (argv[i].startsWith("--")) {
      const key = argv[i].slice(2);
      const value = argv[i + 1];
      args[key] = value;
      i++;
    }
  }
  return args;
}

function validate(args) {
  const required = ["show", "date", "title", "teaser", "audio"];
  for (const key of required) {
    if (!args[key]) {
      throw new Error(`Missing required --${key}`);
    }
  }
  if (!VALID_SHOWS.includes(args.show)) {
    throw new Error(`--show must be one of: ${VALID_SHOWS.join(", ")}`);
  }
  if (!fs.existsSync(args.audio)) {
    throw new Error(`Audio file not found: ${args.audio}`);
  }
}

/**
 * TODO: implement actual upload to object storage.
 * For now this just stages the file under public/audio/{show}/ locally,
 * so the pipeline can be wired end-to-end before storage credentials exist.
 */
function stageAudioLocally(show, date, localAudioPath) {
  const ext = path.extname(localAudioPath) || ".mp3";
  const destDir = path.join(__dirname, "..", "public", "audio", show);
  const destPath = path.join(destDir, `${date}${ext}`);
  fs.mkdirSync(destDir, { recursive: true });
  fs.copyFileSync(localAudioPath, destPath);
  // Once object storage is wired up, replace this return value with the
  // public URL returned from the upload (e.g. https://cdn.example.com/...)
  return `public/audio/${show}/${date}${ext}`;
}

function updateEpisodeJson(show, episode) {
  const dataPath = path.join(__dirname, "..", "data", `${show}.json`);
  const raw = fs.readFileSync(dataPath, "utf8");
  const data = JSON.parse(raw);

  // Avoid duplicate entries if this script runs twice for the same date
  data.episodes = data.episodes.filter((ep) => ep.date !== episode.date);
  data.episodes.unshift(episode); // newest first

  fs.writeFileSync(dataPath, JSON.stringify(data, null, 2) + "\n");
  return dataPath;
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  validate(args);

  const audioRef = stageAudioLocally(args.show, args.date, args.audio);

  const episode = {
    date: args.date,
    title: args.title,
    teaser: args.teaser,
    audio: audioRef,
    duration: args.duration || null,
  };
  if (args.tone) episode.tone = args.tone;

  const dataPath = updateEpisodeJson(args.show, episode);
  console.log(`Updated ${dataPath} with episode for ${args.date}`);

  // TODO: once the repo has a remote + auth configured, uncomment:
  // const { execSync } = require("child_process");
  // execSync(`git add -A && git commit -m "Publish ${args.show} ${args.date}" && git push`, {
  //   cwd: path.join(__dirname, ".."),
  //   stdio: "inherit",
  // });
}

main();
