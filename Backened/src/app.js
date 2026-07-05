const express = require("express")
const multer = require("multer")
const postModel = require("./models/post.model")
const uploadFile = require("./services/storage.service")
const cors = require("cors")


const app = express()
app.use(cors())
app.use(express.json())

const upload = multer({storage : multer.memoryStorage()})

app.post("/create-post",  upload.single("image"),   async(req,res)=>{
    
    try {
        // Guard: if no file was uploaded, return an error
        if (!req.file) {
            return res.status(400).json({ message: "No image file provided" })
        }

        const result = await uploadFile(req.file.buffer)
   
        const post  = await postModel.create({
            image: result.url,
            caption: req.body.caption
        })

        return res.status(201).json({
            message : "New post done succesfully",
            post
        })
    } catch(err) {
        console.error("Error creating post:", err)
        return res.status(500).json({ message: "Failed to create post", error: err.message })
    }
})


app.get("/fetch-post",async(req,res)=>{
    try {
        const posts = await postModel.find().sort({ createdAt: -1 });
        res.status(200).json({
             message:"Data fetched succesfully",
             posts
        })
    } catch(err) {
        console.error("Error fetching posts:", err)
        res.status(500).json({ message: "Failed to fetch posts" })
    }
})

module.exports = app;