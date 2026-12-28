// Count CSV fields per line with the brief's scanner:
// a double-quote toggles the in-quotes flag wherever it stands,
// except that a doubled double-quote inside quotes is consumed
// as one literal quote and leaves the flag on. A comma outside
// quotes ends a field, so fields = outside-quote commas + 1.
//
// The scan runs on raw bytes: comma (44), double-quote (34) and
// LF (10) never occur inside a multi-byte UTF-8 sequence, so
// every other character (emoji, BOM, NUL, wide commas, ...) is
// passed over untouched. Lines end at LF only; the flag resets
// at each new line.
import { readdirSync, readFileSync, writeFileSync } from "node:fs";

const COMMA = 44;
const QUOTE = 34;
const LF = 10;

function countFields(data: Buffer): string {
  const counts: number[] = [];
  let commas = 0;
  let inQuotes = false;

  for (let i = 0; i < data.length; i++) {
    const byte = data[i];
    if (byte === LF) {
      counts.push(commas + 1);
      commas = 0;
      inQuotes = false;
    } else if (byte === QUOTE) {
      if (inQuotes && data[i + 1] === QUOTE) {
        i++; // doubled quote inside quotes: one literal quote
      } else {
        inQuotes = !inQuotes;
      }
    } else if (byte === COMMA && !inQuotes) {
      commas++;
    }
  }

  // Every line ends with an LF, so counts already holds one
  // entry per line, including a final empty line (one field).
  // An empty input has no lines and produces an empty output.
  if (counts.length === 0) return "";
  return counts.join("\n") + "\n";
}

const inputName = readdirSync("/input")
  .filter((name) => name.endsWith(".in"))
  .sort()[0];
if (inputName === undefined) {
  throw new Error("no input file in /input");
}
const outputName = inputName.slice(0, -".in".length) + ".out";
writeFileSync("/output/" + outputName, countFields(readFileSync("/input/" + inputName)));
