const mongoose = require("mongoose");
const Schema = mongoose.Schema;
const Review = require("./review.js");


// --------------- to create a schema ---------------
const listingSchema = new Schema({
    title:{
        type:String,
        required : true,
    },
    description: {
        type: String,
        required: true,
    },
    image: {
        url : String,
        filename : String,
    },
    price: {
        type : Number,
    },
    location : {
        type : String,
    },
    country : {
        type :String,
    },
    reviews : [
        {
            type : Schema.Types.ObjectId,
            ref : "Review"
        }
    ],
    owner : {
        type : Schema.Types.ObjectId,
        ref : "User"
    },
    geometry : {
        type: {
            type: String, 
            enum: ['Point'], 
            required: true
        },
        coordinates: {
            type: [Number],
            required: true
        }
    }
});
//============================

// ---------------------- post Schema to delete all review to delete a listing --------------
listingSchema.post("findOneAndDelete", async (listing)=>{
    if(listing){
        await Review.deleteMany({_id : {  $in : listing.reviews}});
    }
});

// ===============================================================

// ----------- to create a model -------------
const Listing = mongoose.model("listing",listingSchema);
//=============================

//----------- to export of model ---------------
module.exports = Listing;
//===========================