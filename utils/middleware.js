const Listing = require("../routes/listing");
module.exports.isLoggedIn = (req,res,next)=>{
    if(!req.session.userId){
        req.flash("error","you must be logged in")
        return res.redirect("/login");
    }
    next();
}

module.exports.isOwner = async (req,res,next)=>{
    let {id}= req.params;

    const listing = await Listing.findById(id);

    if(!listing.owner.equals(req.session.userId)){
        request.flash("error","You dont have permission");
        return res.redirect(`/listings/${id}`)
    }
    next();
}

const Review = require("../models/review");

module.exports.isReviewAuthor = async (req,res,next)=>{
    let {id,reviewId} = req.params;

    const review = await Review.findById(reviewId);

    if(!review){
        req.flash("error","Review not found");
        return res.redirect(`/listings/${id}`);
    }

    if(!review.author || !review.author.equals(req.session.userId)){
        req.flash("error","you are not allowed");
        return res.redirect(`/listings/${id}`);
    }
    next();
}

