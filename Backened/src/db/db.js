const mongoose = require("mongoose")

async function connectdb(){
    await mongoose.connect("mongodb://manangarg298_db_user:zaTtvF29OXEOg28j@ac-rnqhtpg-shard-00-00.ayah0ly.mongodb.net:27017,ac-rnqhtpg-shard-00-01.ayah0ly.mongodb.net:27017,ac-rnqhtpg-shard-00-02.ayah0ly.mongodb.net:27017/project_1?ssl=true&replicaSet=atlas-yjv9iv-shard-0&authSource=admin&appName=Cluster3")
    console.log("connected db")
}

module.exports = connectdb