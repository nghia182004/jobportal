import { db } from "../config/dbConn.js"


import bcrypt from "bcryptjs"

const handleNewUser = async (req, res) => {
    const { user, pwd, userrole, adminrole, editorrole } = req.body
    if (!user || !pwd) return res.status(400).json({ "message": "username and password are required" })

    const duplicate = await db.user.findFirst({
        where: {
            username: user
        }
    });

    if (duplicate) return res.sendStatus(409);
    try {
        const hashedPwd = await bcrypt.hash(pwd, 10);

        const result = await db.roles.create({
            data: {
                ...(userrole && { User: +userrole }),
                ...(adminrole && { Admin: +adminrole }),
                ...(editorrole && { Editor: +editorrole }),
                user: {
                    create: {
                        username: user,
                        password: hashedPwd,
                    }
                }
            }
        });



        console.log(result)

        res.status(201).json({ "succes": `new user ${user} created` })

    } catch (err) {
        res.status(500).json({ "message": err.message })
    }
}

export { handleNewUser }

