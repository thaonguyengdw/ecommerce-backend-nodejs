const { default: mongoose } = require("mongoose");
const os = require("os");
const process = require("process");
const _SECOND = 5000;

//Kiểm tra hệ thống có bao nhiêu connect
const countConnect = () => {
  const num = mongoose.connections.length;
  console.log(`Number of connections:: ${num}`);
  return num;
};

// check over load
const checkOverload = () => {
  setInterval(() => {
    const numConnection = mongoose.connections.length;

    //Đếm số cores CPU:
    const numCores = os.cpus().length;

    //Phương thức lấy memory usage
    const memoryUsage = process.memoryUsage().rss;

    // For example maxium number of connection base on number of core
    // -> Số lượng connection lớn nhất dựa trên số cores
    const maxConnections = numCores * 5;

    console.log(`Active connections : ${numConnection}`);
    console.log(`Memory usage ${memoryUsage / 1024 / 1024} MB`);

    if (numConnection > maxConnections) {
      console.log(`Connection overload detected!`);
      // notifycation in here
    }
  }, _SECOND); // Monitor every 5 second
};
module.exports = { 
  countConnect,
  checkOverload,
};
