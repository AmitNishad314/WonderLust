const bcrypt = require("bcrypt");
const User = require("../models/user");

module.exports.signup = async(req,res)=>{
    let {username,password} = req.body;

    const hashedpassword = await bcrypt.hash(password,10);

    const newUser = new User({
        username,
        password:hashedpassword,
    })

    await newUser.save();

    req.flash("success","User registered");
     res.redirect("/login");
};

module.exports.login = async (req,res)=>{
    let {username,password}=req.body;

    const user = await User.findOne({username});

    if(!user){
        req.flash("error","User not found");
       return res.redirect("/login");
    }
    const valid =await bcrypt.compare(password,user.password);

    if(!valid){
        req.flash("error","Invalid password");
        return res.redirect("/login");
    }

    req.session.userId = user._id;
    req.flash("success","Welcome back");
    res.redirect("/listings");

};