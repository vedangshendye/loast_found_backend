// deals with uploading lost or found items on the app.
const cloudinary = require("./middlewares/cloudinary");
const streamifier = require("streamifier");
const jwt=require('jsonwebtoken');
const {additemdb}=require('./db/queries')

async function upoladitem(req,res){
    if(!req.file){
        return res.status(400).json({
            message:"no file attatched"
        });
    }
    if(!req.file.mimetype.startsWith('image/')){
        return res.status(400).json({
            message:"only image files allowed!"
        })
    }
    //obtaining item info from form
    let {name,description,whenlost,wherelost,status}=req.body;
    let id=req.user.id;
    
    
    try{
        function uploadFromBuffer(){
        return new Promise((resolve,reject)=>{
            let stream=cloudinary.uploader.upload_stream({
                folder:"items",
                resource_type:"image"
            },
            (error,result)=>{
                if(result) resolve(result);
                else reject(error)
            });
            streamifier.createReadStream(req.file.buffer).pipe(stream)
        });
        
    }
    const result=await uploadFromBuffer();
    console.log(result.secure_url,result.public_id)

    //perform db request
    //(name,description,image_url,finder_id,owner_id,wherelost,whenlost)
    let resu;
    if(status=='lost'){
        resu=await additemdb(name,description,result.secure_url,null,id,wherelost,whenlost);
    }
    else{
        resu=await additemdb(name,description,result.secure_url,id,null,wherelost,whenlost);
    }
    req.user.acts_today+=1;
    return res.json({
        message:"uploading photo successful",
        url: result.secure_url,
        public_id: result.public_id,
        dbresult:resu
    });
    }
    catch(err){
        console.error(err);
        res.status(500).json({ message: "Image upload failed" });
    }
}

module.exports={upoladitem}