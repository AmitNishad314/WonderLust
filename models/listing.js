const mongoose = require("mongoose");
const Schema = mongoose.Schema;
const Review = require("./review.js");
const user = require("./user.js");
const listingSchema = new Schema({
    title:{
        type:String,
        required :true,
    },
    description:String,
    image:{
        url:{
            type:String,
            default:"https://unsplash.com/photos/orange-flowers-bloom-through-barbed-wire-against-blue-sky-DaXeaSWr_Lo",
            set: (v)=>v===""?"https://unsplash.com/photos/orange-flowers-bloom-through-barbed-wire-against-blue-sky-DaXeaSWr_Lo":v,
        },
        filename:String,
    },
    price:Number,
    location:String,
    country:String,
    owner:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"user",
    },
    reviews:[
        {
            type: Schema.Types.ObjectId,
            ref: "Review",
        }
    ]
})

listingSchema.post("findOneAndDelete", async(listing)=>{
     if(listing && listing.reviews.length >0){
        await Review.deleteMany({_id:{$in: listing.reviews}});
     }
})

const Listing = mongoose.model("Listing",listingSchema);
module.exports=Listing;