const express = require("express");
const cors = require("cors");
const app = express();
app.use(cors());
app.use(express.json());
const db=require("./utils/db_connection")
const tableRoutes=require("./routes/tableRoutes");
app.use("/api",tableRoutes);
db.sync()
.then((res)=>{
        app.listen(3000,()=>{
           console.log("server running");
})
}).catch((err)=>{
        console.log(err);
});
