// The source of the blank page that stands in for each CV file until the
// author's files arrive (docs/design.md FR-18, §9): one A4 page that draws
// nothing and holds no text, written out object by object, with the table
// of where each object starts. public/cv/ holds what this writes, under
// each CV's name; the launch guard (cv.test.ts) recognises a placeholder by
// comparing a file with this, byte for byte.

/** The page's objects, in order: the catalogue, the page tree, the one page. */
const OBJECTS = [
  "<< /Type /Catalog /Pages 2 0 R >>",
  "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
  "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << >> >>",
];

/** The blank page, as the bytes of a PDF file. */
export function placeholderCv(): Buffer {
  let file = "%PDF-1.4\n";
  const starts: number[] = [];
  OBJECTS.forEach((body, index) => {
    starts.push(file.length);
    file += `${String(index + 1)} 0 obj\n${body}\nendobj\n`;
  });
  const table = file.length;
  file += `xref\n0 ${String(OBJECTS.length + 1)}\n0000000000 65535 f \n`;
  for (const start of starts) {
    file += `${String(start).padStart(10, "0")} 00000 n \n`;
  }
  file += `trailer\n<< /Size ${String(OBJECTS.length + 1)} /Root 1 0 R >>\nstartxref\n${String(table)}\n%%EOF\n`;
  return Buffer.from(file, "latin1");
}
