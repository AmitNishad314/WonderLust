console.log("starting app");
const express = require("express");
const app = express();
const mongoose = require("mongoose");
const ejs = require("ejs");
const Listing = require("./models/listing.js")
const path = require("path");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");
const wrapAsync = require("./utils/wrapAsync.js");
const ExpressError = require("./utils/ExpressError.js");
const {listingSchema,reviewSchema} = require("./schema.js");
const Review = require("./models/review.js");
const session = require("express-session");
const flash = require("connect-flash");
console.log("all things required")

const listings = require("./routes/listing.js");
const review = require("./routes/review.js");
const userRoute = require("./routes/user.js");
app.engine('ejs', ejsMate);

app.set("view engine","ejs");
app.set("views",path.join(__dirname,"views"));
app.use(express.urlencoded({extended:true}));
app.use(session({
    secret:"mysupersecretkey",
    resave: false,
    saveUninitialized:false,
    cookie:{
        httpOnly:true,
        expires: Date.now()+7*24*60*60*1000,
        maxAge: 7*24*60*60*1000,
    }
}))

//using flash
app.use(flash());
//setting up res.locals
app.use((req,res,next)=>{
    res.locals.success = req.flash("success");
    res.locals.error = req.flash("error");
    res.locals.currUser = req.session.userId;
    next();
})


app.use(express.static(path.join(__dirname,"/public")));
app.use(methodOverride((req, res) => {
    if (req.query && req.query._method) {
        return req.query._method;
    }
}));

// to check if database is connected or not
main().then(()=>{
    console.log("database connected");
}).catch((err)=>{
    console.log(err);
})
// to connect mongodb database
async function main(){
    await mongoose.connect('mongodb://127.0.0.1:27017/wonderlust');
}

app.use((req,res,next)=>{
    console.log("👉", req.method, req.url);
    next();
});
//check flash is working or not 
app.get("/flash-test", (req, res) => {
    req.flash("success", "Flash is working!");
    res.redirect("/listings");
});

// check if session is working
app.get("/test",(req,res)=>{
    req.session.name ="Amit";
    res.send("Session set")
    console.log("session set up ")
})
app.get("/check",(req,res)=>{
    res.send(req.session.name || "not set");
})
// check if app is working or not
app.get("/",(req,res)=>{
    res.send("hi i am root");
})

app.get("/logout",(req,res)=>{
    req.session.destroy((err)=>{
        if(err){
            return res.redirect("/listings");
        }
    })
    res.clearCookie("connect.sid");
    req.flash("success","logged out successfull");
    res.redirect("/listings");
})

// const validateListing = (req,res,next)=>{
//     let {error} = listingSchema.validate(req.body);
//     if(error){
//         let errMsg = error.details.map((el)=>el.message).join(",");
//         throw new ExpressError(400,errMsg);
//     }else{
//         next();
//     }
// }
// const validateReview = (req,res,next)=>{
//     let {error} = reviewSchema.validate(req.body);
//     if(error){
//         let errMsg = error.details.map((el)=>el.message).join(",");
//         throw new ExpressError(400,errMsg);
//     }else{
//         next();
//     }
// }

//use authentication
app.use("/",userRoute);

//use listings
app.use("/listings",listings);

//use reviews
app.use("/listings/:id/reviews",review);

    

// app.get("/testListing",(req,res)=>{
//   let samplelisting = new Listing({
//     title:"My New vila",
//     description:"by the beach",
//     price:2000,
//     location:"Calangute,Goa",
//     country:"India",
//   });
//   samplelisting.save().then(()=>{
//     console.log("Sample is saved");
//   res.send("successfull testing");
//   }).catch((err)=>{
//     console.log(err);
//     res.send("Error saving listing");
//   });
  
// });
// check if server is working or not 

app.use((req,res,next)=>{
    res.status(404).send("page not found")
})
app.use((err,req,res,next)=>{
    let {statusCode=500,message="something went wrong"}=err;
    res.status(statusCode).render("listings/error.ejs",{err});
    //res.status(statusCode).send(message);
    // res.send("something went wrong");
})
app.listen(8080,()=>{
    console.log("server is listening to port 8080");
})