import fs from "fs";
import pdf from "pdf-parse";

const dataBuffer = fs.readFileSync("./data/");

const extractText = async() => {
    const data = await pdf(dataBuffer);
    return data.text;
};

export default extractText;