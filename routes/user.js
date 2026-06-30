const bcrypt = require("bcrypt");
const express = require("express");
const router = express.Router();
const User = require("../models/user");



//adding get routes
router.get("/signup",(req,res)=>{
    res.render("user/signup.ejs");
})

router.get("/login",(req,res)=>{
    res.render("user/login.ejs");
})

const userController = require("../controllers/users");
//sign up
router.post("/signup",userController.signup);

//login
router.post("/login",userController.login);

module.exports = router;