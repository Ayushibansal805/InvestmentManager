const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bodyParser = require("body-parser");

const app = express();

app.use(cors());
app.use(bodyParser.json());

// Connect to MongoDB Compass
mongoose.connect("mongodb://localhost:27017/investmentDB")
.then(() => console.log("Connected to MongoDB"))
.catch(err => console.log(err));

// Simple test route to check if backend is working
app.get("/", (req, res) => {
  res.send("Backend is running successfully!");
});


// Investment Schema
const InvestmentSchema = new mongoose.Schema({
  userType: String,
  bank: String,
  amount: Number,
  rate: Number,
  years: Number,
  investmentType: String,
  maturityAmount: Number,
  tax: Number,
  finalAmount: Number
});

const Investment = mongoose.model("Investment", InvestmentSchema);

// API to calculate investment
app.post("/calculate", async (req, res) => {
  const { userType, bank, amount, rate, years, investmentType } = req.body;

  const maturityAmount = amount * Math.pow((1 + rate / 100), years);
  const interest = maturityAmount - amount;

  let tax = 0;

  if (userType === "Resident") {
    tax = interest > 40000 ? interest * 0.1 : 0;
  } else if (userType === "NRI" || userType === "NRO") {
    tax = interest * 0.3;
  }

  const finalAmount = maturityAmount - tax;

  const newInvestment = new Investment({
    userType,
    bank,
    amount,
    rate,
    years,
    investmentType,
    maturityAmount,
    tax,
    finalAmount
  });

  await newInvestment.save();

  res.json({
    maturityAmount,
    tax,
    finalAmount
  });
});

app.listen(5000, () => {
  console.log("Server running on port 5000");
});
