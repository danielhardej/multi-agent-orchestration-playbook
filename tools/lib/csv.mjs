// Parse records without splitting quoted commas or newlines; retain physical start lines.
export function parseCsv(input) {
  const source = input.replace(/^\uFEFF/, '');
  const records = [];
  let fields = [], field = '', quoted = false, closed = false, line = 1, start = 1;
  function finishField() { fields.push(field); field = ''; closed = false; }
  function finishRow() { finishField(); records.push({ fields, line: start }); fields = []; }
  for (let index = 0; index < source.length; index += 1) {
    const char = source[index];
    if (quoted) {
      if (char === '"') {
        if (source[index + 1] === '"') { field += '"'; index += 1; }
        else { quoted = false; closed = true; }
      } else {
        if (char === '\r' && source[index + 1] === '\n') { field += '\r\n'; index += 1; line += 1; }
        else { field += char; if (char === '\n' || char === '\r') line += 1; }
      }
      continue;
    }
    if (char === ',') finishField();
    else if (char === '\n' || char === '\r') {
      if (char === '\r' && source[index + 1] === '\n') index += 1;
      finishRow(); line += 1; start = line;
    } else if (char === '"' && !field && !closed) quoted = true;
    else {
      if (closed || char === '"') throw new Error(`Invalid CSV quoting on line ${line}.`);
      field += char;
    }
  }
  if (quoted) throw new Error(`Unclosed CSV quote on line ${start}.`);
  if (field || fields.length || closed) finishRow();
  return records;
}