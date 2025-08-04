import "dotenv/config"
import jwt from "jsonwebtoken"
import { db } from "../config/dbConn.js"

import bcrypt from "bcryptjs"

const handleLogin = async (req, res) => {
    const { user, pwd } = req.body
    if (!user || !pwd) return res.status(400).json({ "message": "username and password are required" })
    const foundUser = await db.user.findFirst({
        where: { username: user },
        include: { roles: true } // Include the related Roles record
    });
    if (!foundUser) return res.sendStatus(401)

    const match = await bcrypt.compare(pwd, foundUser.password)
    if (match) {
        const roles = [];
        if (foundUser.roles) {
            if (foundUser.roles.User !== null) roles.push('User');
            if (foundUser.roles.Editor !== null) roles.push('Editor');
            if (foundUser.roles.Admin !== null) roles.push('Admin');
        }
        //create JWT
        const accessToken = jwt.sign(
            {
                "UserInfo": {
                    "id": foundUser.id,
                    "username": foundUser.username,
                    "roles": roles

                }
            },
            process.env.ACCESS_TOKEN_SECRET,
            { expiresIn: "30s" }
        )
        const refreshToken = jwt.sign(
            { "username": foundUser.username },
            process.env.REFRESH_TOKEN_SECRET,
            { expiresIn: "1d" }
        )
        //saving refreshToken with current user
        await db.user.update({
            where: { id: foundUser.id },
            data: { refreshToken: refreshToken }
        });
        res.cookie('jwt', refreshToken, { httpOnly: true, maxAge: 24 * 60 * 60 * 1000 });

        res.json({ roles, accessToken });
    } else {
        res.sendStatus(401)
    }

}

export { handleLogin }