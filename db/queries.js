const {Pool}=require('pg');
const bcrypt=require('bcrypt');
const pool=new Pool({
user: 'postgres',
host: 'localhost',
database: 'lostfound',
password: 'Incorrect@47',
port: 5432,
})

async function signupdb(mis,username,password,emailid) {
    let user=null;
    try{
        let hashedpass=await bcrypt.hash(password,10);
        user=await pool.query("insert into users(mis,username,password,emailid) values($1,$2,$3,$4) returning *;",[mis,username,hashedpass,emailid]);
        console.log("user created");
        return user.rows[0];
    }
    catch(err){
        console.error(err);
        console.log("error in function signupdb");
        return null;
    }
}
async function signuptempdb(mis,username,password,emailid,otp){
    let user=null;
    try{
        //let hashedpass=await bcrypt.hash(password,10);
        user=await pool.query("insert into tempuser(mis,username,password,emailid,otp) values($1,$2,$3,$4,$5) returning *;",[mis,username,password,emailid,Number(otp)]);
        console.log("tempuser created");
        return user.rows[0];
    }
    catch(err){
        console.error(err);
        console.log("error in function signuptempdb");
        return null;
    }
}
async function gettempuserdb(username,otp){
    try{
        let result =await pool.query("select * from tempuser where username=$1;",[username]);
        if(result.rows[0].otp!=Number(otp)){
            throw new Error("invalid otp entered");
        }
        return result.rows[0];
    }
    catch(err){
        console.log("error in gettempuserdb");
        console.log(err);
    }
}

async function getuserdb(username,password){
    try{
        const {rows}=await pool.query("select * from users where username=$1 ;",[username]);
        if(rows.length===0){
            throw new Error("invalid username");
        }
        let res=await bcrypt.compare(password,rows[0].password);
        if(!res){
            throw new Error("incorrect password entered")
        }
        return rows[0]; 
    }
    catch(err){
        console.error(err.message);
        console.log("error in function getuserdb");
        return null;
    }
}

async function additemdb(name,description,image_url,finder_id,owner_id,wherelost,whenlost){
    try{
        if(finder_id){await pool.query("update users set acts_today=acts_today+1,lastactat=CURRENT_TIMESTAMP where id=$1",[finder_id])}
        if(owner_id){await pool.query("update  users set acts_today=acts_today+1,lastactat=CURRENT_TIMESTAMP where id=$1",[owner_id])}
        const item=await pool.query(`insert into items(name,description,image_url,finder_id,owner_id,wherelost,whenlost)
            values($1,$2,$3,$4,$5,$6,$7) returning *;`,[name,description,image_url,finder_id,owner_id,wherelost,whenlost]);
        console.log("item inserted in db successfully!");
        return item.rows[0];
    }
    catch(err){
        console.log(err);
        console.log("error in additemdb");
        return null;
    }
}

async function getallitems(){
    try{
        let items=await pool.query(`select * from items;`);
        return items.rows;
    }
    catch(err){
        console.log(err);
        return null;
    }
}
async function getallusers(){
    try{
        let items=await pool.query(`select * from users;`);
        return items.rows;
    }
    catch(err){
        console.log(err);
        return null;
    }
}
async function founddb(user_id,item_id){
    try{
        await pool.query("update users set acts_today=acts_today+1,lastactat=CURRENT_TIMESTAMP where id=$1",[user_id])
        let result=pool.query(`update items set finder_id=$1 where id=$2 returning * ;`,[user_id,item_id]);
        return result;//result.rowCount tells how many rows updated
    } catch(err){
        console.log(err);
        return null;
    }
}
async function claimdb(userid,itemid){
    try{
        await pool.query("update users set acts_today=acts_today+1,lastactat=CURRENT_TIMESTAMP where id=$1",[userid])
        let result=pool.query(`update items set owner_id=$1 where id=$2 returning * ;`,[userid,itemid]);
        console.log("no error in claimdb");
        return result;//result.rowCount tells how many rows updated
    } catch(err){
        console.log(err);
        return null;
    }
}

async function get_owner_email(item_id){
    try{
        let result=await pool.query("select * from items where id=$1",[item_id]);
        let ownerid=result.rows[0].owner_id;
        let ownerinfo=await pool.query("select * from users where id=$1",[ownerid]);
        console.log(ownerinfo);
        return ownerinfo.rows[0].emailid;
    }catch(err){
        console.log(err);
        return null;
    }
}
async function get_finder_email(item_id){
    try{
        let result=await pool.query("select * from items where id=$1",[item_id]);
        let finderid=result.rows[0].finder_id;
        let finderinfo=await pool.query("select * from users where id=$1",[finderid]);
        return finderinfo.rows[0].emailid;
    }
    catch(err){
        console.log("error in get_finder_email");
        console.log(err);
        return null;
    }
}
async function reset_count(user_id){
    try{
        let result=await pool.query("update table users set acts_today=0 where id=$1 returning *;",[user_id]);
        return result;
    } catch(err){
        console.log("error in resetting count");
        console.log(err);
        return null;
    }
}
async function last_update(user_id){
    try{
        let result=await pool.query("update table users set acts_today=0 where id=$1 returning *;",[user_id]);
        return result;
    } catch(err){
        console.log("error in resetting count");
        console.log(err);
        return null;
    }
}

async function delete_itemdb(item_id){
    try{
        let result=await pool.query("delete from items where id=$1",[item_id])
        return result.rowCount;
    }
    catch(err){
        console.log(err);
    }
}

async function delete_userdb(userid){
    try{
        let result=await pool.query("delete from users where id=$1",[userid])
        return result.rowCount;
    }
    catch(err){
        console.log(err);
    }
}
module.exports={signupdb,signuptempdb,getuserdb,additemdb,getallitems,founddb,claimdb,get_owner_email,get_finder_email,reset_count,
    gettempuserdb,last_update,getallusers,delete_itemdb,delete_userdb}