const mongoose = require("mongoose");
const initData= require("./data");
const Listing = require("../models/listing");

// --------- to connect in database -------------
main()
.then((res)=>{
    console.log("connected in database");
})
.catch((err)=>{
    console.log(err);
});


async function main(){
    mongoose.connect("mongodb://127.0.0.1:27017/travel")
};
// =====================================

const initDB = async ()=>{
    await Listing.deleteMany({});
    initData.data = initData.data.map((obj)=>({...obj, owner : "69e77e82ac3e092ceb6d6001"}))
    await Listing.insertMany(initData.data);
    console.log("data was initilized");
}

initDB();