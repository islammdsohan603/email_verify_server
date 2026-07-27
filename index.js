import express, { json } from 'express'
import dotenv from 'dotenv'
dotenv.config()

const PORT = process.env.PORT;
const app = express(json())


app.listen(PORT, () => {
  console.log("server is runnign", PORT)
})