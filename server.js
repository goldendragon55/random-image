const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const AdmZip = require("adm-zip");

const app = express();

app.use(express.static("public"));
app.use("/uploads", express.static("uploads"));
app.use("/extracted", express.static("extracted"));

if (!fs.existsSync("uploads")) fs.mkdirSync("uploads");
if (!fs.existsSync("extracted")) fs.mkdirSync("extracted");

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, "uploads/");
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + "-" + file.originalname);
    }
});

const upload = multer({ storage });

function extractImagesFromPPTX(filePath) {
    try {
        const zip = new AdmZip(filePath);

        zip.getEntries().forEach(entry => {

            if (entry.entryName.startsWith("ppt/media/")) {

                const output =
                    path.join(
                        "extracted",
                        Date.now() +
                        "-" +
                        path.basename(entry.entryName)
                    );

                fs.writeFileSync(
                    output,
                    entry.getData()
                );
            }
        });

        console.log("PPTX images extracted");
    } catch (err) {
        console.error(err);
    }
}

app.post("/upload", upload.array("files"), (req, res) => {

    req.files.forEach(file => {

        const ext =
            path.extname(file.originalname)
            .toLowerCase();

        if (ext === ".pptx") {
            extractImagesFromPPTX(file.path);
        }

        if (
            [".jpg",".jpeg",".png",".gif"]
            .includes(ext)
        ) {
            fs.copyFileSync(
                file.path,
                path.join(
                    "extracted",
                    path.basename(file.path)
                )
            );
        }
    });

    res.json({
        success: true
    });
});

app.get("/random-image", (req,res)=>{

    const images =
        fs.readdirSync("extracted")
        .filter(file =>
            [".jpg",".jpeg",".png",".gif"]
            .includes(
                path.extname(file).toLowerCase()
            )
        );

    if(images.length === 0){
        return res.json({
            error:"No extracted images found"
        });
    }

    const random =
        images[
            Math.floor(
                Math.random()*images.length
            )
        ];

    res.json({
        image:"/extracted/" + random
    });
});

app.listen(3000,()=>{
    console.log(
        "Server running on port 3000"
    );
});