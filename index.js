import express from "express";
import getLinkedin from "./linkedin.js";

const app = express();

app.get('/',(req,res)=> {
    res.send("Home")
})

function isValidEmail(email) {
    if (typeof email !== 'string') return false;
    email = email.trim();
    if (email.length > 254) return false;
    const re = /^[a-zA-Z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[a-zA-Z0-9!#$%&'*+/=?^_`{|}~-]+)*@(?:[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?\.)+[A-Za-z]{2,}$/;
    if (!re.test(email)) return false;
    const [local, domain] = email.split('@');
    if (!local || !domain) return false;
    if (local.length > 64) return false;
    if (domain.split('.').some(label => label.length > 63)) return false;
    return true;
}

app.get('/linkedInUrl/:email',(req,res) => {
    const email = req.params.email;
    if(!isValidEmail(email)) return res.status(401).send("Invalid email");
    try {
        getLinkedin(email)
        .then(url => {
            return res.status(200).json({
                message: "Success",
                url
            })
        })
    } catch (error) {
        res.status(501).json({
            message: "Some error occured, try again in few minutes",
            error
        })
    }
})


app.listen(5000,() => {
    console.log("App listening on 5000...");
})