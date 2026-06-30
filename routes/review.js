const express = require("express");
const router = express.Router({mergeParams :true});
const wrapAsync = require("../utils/wrapAsync.js");
const Listing = require("../models/listing.js");
const ExpressError = require("../utils/ExpressError.js");
const {listingSchema,reviewSchema} = require("../schema.js");
const Review = require("../models/review.js");
const {isLoggedIn ,isReviewAuthor} = require("../utils/middleware.js");

const validateReview = (req,res,next)=>{
    let {error} = reviewSchema.validate(req.body);
    if(error){
        let errMsg = error.details.map((el)=>el.message).join(",");
        throw new ExpressError(400,errMsg);
    }else{
        next();
    }
}
const reviewController = require("../controllers/reviews.js");
// add reviews
router.post("/",validateReview, wrapAsync(reviewController.newreview));

// delete review routes
router.delete("/:reviewId",isLoggedIn,isReviewAuthor,reviewController.destroyReview );

module.exports = router;