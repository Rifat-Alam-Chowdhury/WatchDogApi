const transporter = require("../config/email");

const sendAlertEmail = async (email, endpointName, status) => {
  await transporter.sendMail({
    from: process.env.EMAIL_USER,
    to: email,
    subject: `WATCHWEB Alert: ${endpointName} is ${status}`,
    text: `Your monitored endpoint "${endpointName}" is now ${status}.`,
  });
};

module.exports = { sendAlertEmail };
