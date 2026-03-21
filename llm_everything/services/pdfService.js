import fs from "fs";

export async function parsePDF(filePath) {
  const pdf = (await import("pdf-parse")).default;

  const dataBuffer = fs.readFileSync(filePath);
  const data = await pdf(dataBuffer);

  return data.text;
} 
