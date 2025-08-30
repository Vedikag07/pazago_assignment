import path from "path";
import fs from "fs";
import pdfParse from "pdf-parse";
import "dotenv/config";

const dataDir = path.join(__dirname, "../data");
const outputFile = path.join(__dirname, "../chunks.json");

async function ingest() {
  try {
    if (!fs.existsSync(dataDir)) {
      throw new Error(`❌ Data folder not found at path: ${dataDir}`);
    }

    const pdfFiles = fs.readdirSync(dataDir).filter(f => f.endsWith(".pdf"));
    if (pdfFiles.length === 0) {
      throw new Error("❌ No PDF files found in the data folder.");
    }

    const allChunks: { file: string; chunk: string }[] = [];

    for (const file of pdfFiles) {
      const pdfPath = path.join(dataDir, file);
      console.log(`📂 Processing: ${pdfPath}`);

      const pdfBuffer = fs.readFileSync(pdfPath);
      const pdfData = await pdfParse(pdfBuffer);

      const chunkSize = 1000;
      const chunkOverlap = 200;
      const text = pdfData.text || "";
      const chunks: string[] = [];

      for (let i = 0; i < text.length; i += chunkSize - chunkOverlap) {
        const chunk = text.slice(i, i + chunkSize).trim();
        if (chunk.length > 0) chunks.push(chunk);
      }

      console.log(`📄 ${file}: ${chunks.length} chunks`);

      chunks.forEach(chunk => allChunks.push({ file, chunk }));
    }

    fs.writeFileSync(outputFile, JSON.stringify(allChunks, null, 2), "utf-8");
    console.log(`✅ All chunks saved to ${outputFile}. Total chunks: ${allChunks.length}`);
  } catch (error) {
    console.error("🚨 Ingestion error:", error);
  }
}

ingest();
