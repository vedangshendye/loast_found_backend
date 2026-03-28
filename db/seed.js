const {Pool,Client}=require('pg')

const client = new Client({
  user: 'postgres',
  host: 'localhost',
  database: 'lostfound',
  password: 'Incorrect@47',
  port: 5432,
});
let SQL=`
drop table if exists items;
drop table if exists users;
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    mis VARCHAR(20) NOT NULL UNIQUE,
    username VARCHAR(50) NOT NULL UNIQUE,
    password TEXT NOT NULL,
    emailid VARCHAR(100) NOT NULL UNIQUE,
    role varchar(20) not null default user,
    acts_today int default 0,
    lastact TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

create table items(
    id serial primary key,
    name varchar(30) not null,
    description text,
    image_url text,
    finder_id int default null,
    owner_id int default null,
    wherelost varchar(50),
    whenlost DATE,

    foreign key(finder_id) references users(id) on delete set null,
    foreign key(owner_id) references users(id) on delete set null
);

insert into users(mis,username,password,emailid) values('123456','first user','password','v@gmail.com');

`
async function seed_db() {
    try{
        await client.connect();
        await client.query(SQL);
        console.log("seeding db successful!")
    }
    catch(err){
        console.error(err);
        console.log("error in seeding database")
    }
    finally{
        await client.end();
    }
}
seed_db();