import nc from "next-connect"
import User from "../../../models/User";
import db from "../../../utils/db";
import { passwordResetToken } from "../../../utils/tokens";
import { emailConfigured, sendEmail } from "../../../utils/sendEmails";
import { isDemo } from "../../../utils/demo";
import * as demo from "../../../utils/demoStore";
import { normalizeLogin } from "../../../utils/adminLogin";
import { passwordResetTemplate } from "../../../emails/passwordResetTemplate";

const handler = nc();

handler.post( async (req, res) => {
    try{
        await db.connectDb();
        const email = normalizeLogin(req.body.email);
        if( !email ) {
            return res.status(400).send({ message: "please enter a email."})
        }

        const user = isDemo() ? demo.findUserByEmail(email) : await User.findOne({ email });
        if( !user ) {
            return res.status(401).send({ message: "This email does not exist."})
        }
            
        const userId = passwordResetToken({
            id: user._id.toString()
        });
        const url = `${process.env.BASE_URL}/auth/reset/${userId}`;

        if (isDemo()) {
            // No email is sent in demo mode, so show the link instead.
            return res.send({ message: "Demo mode does not send email. Use the link below to reset your password.", link: `/auth/reset/${userId}` });
        }

        if (!emailConfigured()) {
            return res.status(503).send({ message: "Password reset emails are not set up on this site yet." });
        }

        sendEmail(email, url, "", "Reset your Password Account", passwordResetTemplate);

        res.send({ message: "Reset Link has been send to your account. please use it for reset your password."})

        await db.disconnectDb();
    } catch(error) {
        res.status(500).send({ message: error.message })
    }
});

export default handler;