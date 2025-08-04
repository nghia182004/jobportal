import "dotenv/config"
import jwt from "jsonwebtoken"
import { db } from "../config/dbConn.js"


const handleRefreshToken = async (req, res) => {
    const cookies = req.cookies;
    if (!cookies?.jwt) return res.sendStatus(401);

    const refreshToken = cookies.jwt;
    const foundUser = await db.user.findFirst({
        where: { refreshToken },
        include: { roles: true }
    });

    if (!foundUser) return res.sendStatus(403);

    jwt.verify(
        refreshToken,
        process.env.REFRESH_TOKEN_SECRET,
        (err, decoded) => {
            if (err || foundUser.username !== decoded.username) return res.sendStatus(403);

            // Always get roles from database
            const roles = [];
            if (foundUser.roles?.User !== null) roles.push('User');
            if (foundUser.roles?.Editor !== null) roles.push('Editor');
            if (foundUser.roles?.Admin !== null) roles.push('Admin');

            // Use database user ID, NOT decoded values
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
            );

            res.json({
                accessToken,
                id: foundUser.id, // Send ID to frontend
                roles
            });
        }
    );
};

export { handleRefreshToken }