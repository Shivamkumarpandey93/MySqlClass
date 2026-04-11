const { faker } = require("@faker-js/faker");
const mysql = require("mysql2");
//Express setup.
const express = require("express");
const app = express();
const path = require("path"); //Ejs path setup.
const methodOverride = require("method-override"); //Method-Override path setup.
const { v4: uuidv4 } = require("uuid");


app.use(methodOverride("_method"));
app.use(express.urlencoded({extended: true}));  //To parse form data in req.body

//Ejs setup.
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "/views"));


//Function to Generate Random User Data.
let getUser = () => {
  return [
    faker.datatype.uuid(),
    faker.internet.username(),
    faker.internet.email(),
    faker.internet.password(),
  ];
};


//Create connection to Database.
const connection = mysql.createConnection({
  host: "localhost",
  user: "root",
  database: "delta_app",
  password: "@Shivamkp#123",
});


//Home Route.
app.get("/", (req, res)=> {
  let q= `SELECT count(*) FROM user`;
  try {
  connection.query(q, (err, result) => {
    if (err) throw err;
    let count = result[0]["count(*)"];
    res.render("home.ejs", {count});
  });
} catch (err) {
  res.send("Some error in DB");
}
});


//Show All User Route.
app.get("/user", (req, res)=> {
let q= `SELECT * FROM user`;
try {
  connection.query(q, (err, users)=> {
    if (err) throw err;
    res.render("showuser.ejs", {users});
  });
} catch (err) {
  res.send("some error in DB");
}
});


//Edit Route.
app.get("/user/:id/edit", (req, res)=> {
  let {id} = req.params;
  let q = `SELECT * FROM user WHERE id='${id}'`;

  try {
  connection.query(q, (err, result)=> {
    if (err) throw err;
    let user = result[0];
    res.render("edit.ejs", {user});
  });
} catch (err) {
  res.send("some error in DB");
}
});


//Update PATCH (DB) Route.
app.patch("/user/:id", (req, res)=> {
  let {id} = req.params;
  let {password: formPass, username: newUsername} = req.body;
  let q = `SELECT * FROM user WHERE id='${id}'`;

  try {
  connection.query(q, (err, result)=> {
    if (err) throw err;
    let user = result[0];
    if (formPass != user.password) {
      res.send("WRONG Password");
    } else {
      let q2 = `UPDATE user SET username='${newUsername}' WHERE id='${id}'`;
      connection.query(q2, (err, result)=> {
        if (err) throw err;
        else {
          console.log(result);
          console.log("Upadted Successfully");
        res.redirect("/user");
        }
      });
    }
  });
} catch (err) {
  res.send("some error in DB");
}
});


//Add New User Route.
app.get("/user/new", (req, res)=> {
  res.render("new.ejs");
});

app.post("/user/new", (req, res) => {
  let { username, email, password } = req.body;
  let id = uuidv4();
  //Query to Insert New User
  let q = `INSERT INTO user (id, username, email, password) VALUES ('${id}','${username}','${email}','${password}') `;

  try {
    connection.query(q, (err, result) => {
      if (err) throw err;
      console.log("Added new user");
      res.redirect("/user");
    });
  } catch (err) {
    res.send("some error in DB");
  }
});


//Delete of GET User Route.
app.get("/user/:id/delete", (req, res)=> {
  let {id} = req.params;
  let q = `SELECT * FROM user WHERE id='${id}'`;

  try {
    connection.query(q, (err, result) => {
      if (err) throw err;
      let user = result[0];
      res.render("delete.ejs", { user });
    });
  } catch (err) {
    res.send("some error in DB");
  }
});


//Delete of Post User Route.
app.delete("/user/:id/", (req, res) => {
  let { id } = req.params;
  let { password } = req.body;
  let q = `SELECT * FROM user WHERE id='${id}'`;

  try {
    connection.query(q, (err, result) => {
      if (err) throw err;
      let user = result[0];

      if (user.password != password) {
        res.send("WRONG Password Entered!");
      } else {
        let q2 = `DELETE FROM user WHERE id='${id}'`; //Query to Delete
        connection.query(q2, (err, result) => {
          if (err) throw err;
          else {
            console.log(result);
            console.log("deleted!");
            res.redirect("/user");
          }
        });
      }
    });
  } catch (err) {
    res.send("some error in DB");
  }
});

// console.dir(app);// Show all directory of express app.
app.listen(8000, ()=> {
  console.log("Server is running on port 8000");
});
