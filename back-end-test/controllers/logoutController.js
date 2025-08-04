import "dotenv/config"
import jwt from "jsonwebtoken"
import { db } from "../config/dbConn.js"

const handleLogout = async (req, res) => {
    //On client, also delete the accesToken

    const cookies = req.cookies
    if (!cookies?.jwt) return res.sendStatus(204) //No content

    const refreshToken = cookies.jwt;

    //Is refreshToke in DB

    const foundUser = await db.user.findFirst({
        where: {
            refreshToken
        }
    });
    if (!foundUser) {
        res.clearCookie("jwt", { httpOnly: true, sameSite: "None", secure: true })
        return res.sendStatus(403)
    }

    //Delete refreshToken in the db
    foundUser.refreshToken = '';
    await db.user.update({
        where: { id: foundUser.id },
        data: { refreshToken: refreshToken }
    });
    res.clearCookie("jwt", { httpOnly: true });
    res.sendStatus(204)

}

export { handleLogout }