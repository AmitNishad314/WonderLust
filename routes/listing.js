const express = require("express");
const router = express.Router();
const Listing = require("../models/listing.js")
const wrapAsync = require("../utils/wrapAsync.js");
const ExpressError = require("../utils/ExpressError.js");
const {listingSchema,reviewSchema} = require("../schema.js");
const {isLoggedIn ,isOwner} = require("../utils/middleware.js");
const ListingController = require("../controllers/listings.js");
// validateListing
const validateListing = (req,res,next)=>{
    let {error} = listingSchema.validate(req.body);
    if(error){
        let errMsg = error.details.map((el)=>el.message).join(",");
        throw new ExpressError(400,errMsg);
    }else{
        next();
    }
}

//index route
router.get("/",wrapAsync(ListingController.index));

// create Route
router.post("/", isLoggedIn,validateListing,wrapAsync(async(req,res,next)=>{
    let listingData = req.body.listing;

    const newListing = new Listing({
        title: listingData.title,
        description: listingData.description,
        image: {
            url: listingData.image,   // ✅ clean direct value
            filename: "listingimage"
        },
        price: listingData.price,
        location: listingData.location,
        country: listingData.country
    });
    // let result = listingSchema.validate(req.body);
    // console.log(result);
    // if(result.error){
    //     let {error} = listingSchema.validate(req.body);
    //     throw new ExpressError(400,error);
    // }
    newListing.owner = req.session.userId;
   await newListing.save();
   console.log("SAVED");
   req.flash("success","New listing created");
   res.redirect("/listings");
}))

//New route
router.get("/new",(req,res)=>{
    res.render("listings/new");
})
// show route
router.get("/:id",wrapAsync(async(req,res,next)=>{
    let {id} = req.params;
    const listing =await Listing.findById(id).populate({
        path:"reviews",
        populate:{
            path:"author",
        }
    }).populate("owner");
    res.render("listings/show",{listing});
}))



// edit route
router.get("/:id/edit",async(req,res)=>{
    let {id} = req.params;
    const listing =await Listing.findById(id)
    res.render("listings/edit",{listing});

})

// Update route
router.put("/:id",isLoggedIn,isOwner,validateListing,async (req,res)=>{
    let {id}=req.params;
    await Listing.findByIdAndUpdate(id,{...req.body.listing})
    res.redirect("/listings")
})

// Delete route
router.delete("/:id",isLoggedIn,isOwner,async(req,res)=>{
    let {id}=req.params;
    let deletedListing = await Listing.findByIdAndDelete(id);
    console.log(deletedListing);
    res.redirect("/listings");
})

module.exports = router;