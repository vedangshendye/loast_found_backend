const {getallitems}=require('./db/queries')
async function homepage(req,res){
    let items=await getallitems();
    if(!items){
        return res.status(400).json({message:"error getting items from db"});
    }
    return res.status(200).json({items,message:"successfully retrieved from db"})
}
module.exports={homepage}