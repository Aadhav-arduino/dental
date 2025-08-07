require('dotenv').config();
const express = require('express');
const nodemailer = require('nodemailer');
const twilio = require('twilio');
const bodyParser = require('body-parser');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(bodyParser.json());

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

const twilioClient = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);

app.post('/submit', async (req, res) => {
  const { name, age, phone, date, time, preferredTime, problem } = req.body;

  const message = `
New Appointment Request:
Name: ${name}
Age: ${age}
Phone: ${phone}
Date: ${date}
Time: ${time}
Preferred Time: ${preferredTime}
Problem: ${problem}
  `;

  try {
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: 'aadhav.the.cuber@gmail.com',
      subject: 'New Appointment Request',
      text: message
    });

    await twilioClient.messages.create({
      body: message,
      from: process.env.TWILIO_PHONE_NUMBER,
      to: '+919791153693'
    });

    res.send({ success: true });
  } catch (error) {
    console.error(error);
    res.status(500).send({ success: false, error: error.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));