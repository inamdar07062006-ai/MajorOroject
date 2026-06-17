

if(process.env.NODE_ENV != "production"){
    require("dotenv").config();
}


const express = require("express");
const app = express();
const mongoose= require("mongoose");
const path = require("path");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");
const session = require("express-session");
const MongoStore = require('connect-mongo').default;
const flash = require("connect-flash");
const passport = require("passport");
const LocalStrategy = require("passport-local");
const User  = require("./models/user.js");



const listingsRouter = require("./routers/listing.js");
const reviewsRouter = require("./routers/review.js");
const UsersRouter = require("./routers/user.js");

const dbUrl = process.env.ATLASDB_URL;


//------------------- add any secreat in session -----------------
const store = MongoStore.create({
    mongoUrl : dbUrl,
    crypto : {
        secret : process.env.SECRET,
    },
    touchAfter : 24*3600
});

store.on("error",(err)=>{
    console.log("error in session store", err);
})

const sessionOption = {
    store,
    secret : process.env.SECRET,
    resave : false,
    saveUninitialized : true,
    cookie : {
        expires : Date.now() + 1000*60*60*24*7,
        maxAge : 1000*60*60*24*7,
        httpOnly : true,
    }
};


// ---------------- set views engeen -------------------
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
// =================================

app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// ----------- method override ---------------
app.use(methodOverride("_method"))

// ---------------- EJS - Mate -------------------
app.engine("ejs",ejsMate)

// -------------- static file join ------------
app.use(express.static(path.join(__dirname, "/public")));


// --------- to connect in database -------------
main()
.then((res)=>{
    console.log("connected in database");
})
.catch((err)=>{
    console.log(err);
});


async function main(){
    mongoose.connect(dbUrl)
};
// ==================================



// ------------- use session and flash ----------------
app.use(session(sessionOption));
app.use(flash());

// ------------------------- implement the passport --------------------
app.use(passport.initialize());
app.use(passport.session());
passport.use(new LocalStrategy(User.authenticate()));

passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

// ------------------ flash middle ware ----------------
app.use((req,res,next)=>{
    res.locals.success = req.flash("success");
    res.locals.error = req.flash("error");
    res.locals.currUser = req.user;
    next();
})

// // ------------ demo user -----------------
// app.get("/demo", async(req,res)=>{
//     let fakeUser = new User({
//         email : "anjum@gmail.com",
//         username : "anjum"
//     });
    
//     const result = await User.register(fakeUser,"anjum");
//     res.send(result)
// });


// ------------------- require listing and review routers -----------------
app.use("/listings",listingsRouter);
app.use("/listings/:id/reviews", reviewsRouter);
app.use("/", UsersRouter);





// ------------------- Handal to error ------------
app.use((err,req,res,next)=>{
    let {status=500,message="sothing Want wrong"} = err;
    res.status(status).render("error.ejs",{err});
    // res.status(status).send(message);
})


app.listen(8080,(req,res)=>{
    console.log("app is lisning on port : 8080")
})