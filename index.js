const express=require("express");
const cors=require('cors');
let {signup,login,realsignup}=require('./signup.js');
const {authorize}=require('./middlewares/authmiddleware.js');
const upload=require('./middlewares/multermiddleware.js')
const { upoladitem } = require("./item.js");
const {check}=require('./middlewares/check_acts.js');
const { homepage } = require("./dashboard.js");
const {found,claim}=require('./claimfound.js');
const {admin_login,admin_page,admin_auth,delete_item,delete_user}=require('./admin.js')
const { signupvalidator,realsignupvalidator,loginvalidatator, itemrvalidator } = require("./middlewares/validation.js");
const app=express();

app.use(express.json());
app.use(express.urlencoded({extended:true}));
app.use(cors({
  origin: /^http:\/\/localhost:\d+$/,  // allow any localhost port
  methods: ["GET", "POST", "PUT", "DELETE"],
  credentials: true
}));

// app.get('/',(req,res)=>{
//     let message="";
//     let mytoken=req.headers.authorization;
//     if(!mytoken||!mytoken.startsWith("Bearer")){
//         message="you are not authorized"
//     }
//     else{
//         message="you are authorized";
//     }
//     res.json({message})
// })

app.get('/',homepage)
app.post('/signup',signupvalidator,signup);
app.post('/realsignup',realsignupvalidator,realsignup);
app.post('/login',loginvalidatator,login);
app.post('/item',upload.single("image"),itemrvalidator,authorize,check,upoladitem)//when someone posts about a found or lost item both
app.post('/foundit/:item',authorize,check,found);//activate this when someone clicks that they found the missing item
app.post('/claimit/:item',authorize,check,claim);//activate this when someone clicks the claim item button
app.post('/adminlogin',admin_login);
app.post('/adminhome',admin_auth,admin_page);
app.post('/delete_user/:userid',admin_auth,delete_user);
app.post('/delete_item/:itemid',admin_auth,delete_item);
app.listen(8000,(err)=>{
    if(err){
        console.error(err);
    }
    else{
        console.log("app running at port 8000");
    }
})
/*upendra logins
upendra posts he found an item
vedang logins
vedang claims he owns item */