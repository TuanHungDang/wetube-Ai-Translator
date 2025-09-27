import fs from "fs";
import axios from "axios";

export async function downloadVideo(videoUrl, outputPath) {
    const writer = fs.createWriteStream(outputPath);

    const response = await axios({
        url: videoUrl,
        method: "GET",
        responseType: "stream"
    });

    response.data.pipe(writer);

    return new Promise((resolve, rejects) => {
        writer.on("finish", () => {
            console.log("Video download: ", outputPath);
            resolve(outputPath);
        });
        writer.on("error", rejects);
    })
    
}