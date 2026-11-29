const mongoose = require("mongoose");
const {
  db: { host, port, name }
} = require("../configs/config.mongodb");
console.log('hostttt', host)
const connectionString = `mongodb://${host}:${port}/${name}`;

console.log("connectionStringggggggg", connectionString)

// const connectString = 'mongodb://localhost:27017/shopDEV'

const { countConnect } = require("../helpers/check.connect");

class Database {
  constructor() {
    this.connect(); //constructor này public, không có cách
    //nào private hóa bằng cú pháp class thường
  }
  // connect
  connect(type = "mongodb") {
    //nếu là môi trường dev
    if (1 === 1) {
      mongoose.set("debug", true);
      mongoose.set("debug", { color: true });
    }
    mongoose
      .connect(connectionString, {
        maxPoolSize: 100,
        useNewUrlParser: true,
        useUnifiedTopology: true,
      })
      .then((_) => {
        console.log("Connected MongoDb Sucess PRO", countConnect()); // tính số connect cách 2
      })
      .catch((err) => console.log(`error`));
  }
  static getInstance() {
    if (!Database.instance) {
      Database.instance = new Database();
    }
    return Database.instance;
  }
}
const instanceMongodb = Database.getInstance();
module.exports = instanceMongodb;
