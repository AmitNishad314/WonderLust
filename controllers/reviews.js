const Listing = require("../models/listing");
const Review = require("../models/review");

module.exports.newreview = async (req,res)=>{
    let listing =  await Listing.findById(req.params.id);
    let id = req.params.id;
    let newreview = new Review(req.body.review);
    newreview.author = req.session.userId;

    listing.reviews.push(newreview);

    await newreview.save();
    await listing.save();
    // res.send("new review saved");
    res.redirect(`/listings/${id}`);
};

module.exports.destroyReview = async(req,res)=>{
    let {id,reviewId} = req.params;
    await Listing.findByIdAndUpdate(id,{
        $pull: {reviews:reviewId}
    });
    await Review.findByIdAndDelete(reviewId);

    res.redirect(`/listings/${id}`);
};