import { db } from "../config/dbConn.js"

const getAllEmployees = async (req, res) => {

    const employees = await db.employee.findMany();
    if (!employees) return res.status(204).json({ "message": "No employees found" })
    res.json(employees)

}

const createNewEmployee = async (req, res) => {
    if (!req?.body?.firstname || !req?.body?.lastname) {
        return res.status(400).json({ "message": "first and last name are required" })
    }

    try {
        const result = await db.employee.create({
            data: {
                firstname: req.body.firstname,
                lastname: req.body.lastname
            }
        })

    } catch (err) {
        console.error(err)
    }


}

const updateEmployee = async (req, res) => {

    if (!req?.body?.id) {
        return res.status(400).json({ "message": "Id parameter is required" })

    }

    const employee = await db.employee.findUnique({
        where: {
            id: req.body.id
        }
    })
    if (!employee) {
        return res.status(400).json({ "message": `no employee matches ID ${req.body.id}` })
    }
    const updateData = {};
    if (req.body?.firstname) updateData.firstname = req.body.firstname
    if (req.body?.lastname) updateData.lastname = req.body.lastname
    const updatedEmployee = await db.employee.update({
        where: { id: req.body.id },
        data: updateData
    });

    res.status(200).json(updatedEmployee);


}

const deleteEmployee = async (req, res) => {
    if (!req?.body?.id) return res.status(400).json({ "message": "Employee ID required" })
    const employee = await db.employee.findUnique({
        where: {
            id: req.body.id
        }
    })
    if (!employee) {
        return res.status(400).json({ "message": `Employee ID ${req.body.id} not found` });
    }
    const result = await db.employee.delete({
        where: {
            id: req.body.id
        }
    })
}

const getEmployee = async (req, res) => {
    if (!req?.params?.id) return res.status(400).json({ "message": "Employee ID required" })
    const id = parseInt(req.params.id);

    if (isNaN(id)) {
        return res.status(400).json({ "message": "Invalid employee ID format" });
    }

    const employee = await db.employee.findUnique({
        where: {
            id: id
        }
    })
    if (!employee) {
        return res.status(400).json({ "message": `Employee ID ${req.params.id} not found` });
    }
    res.json(employee);

}

export {
    getEmployee,
    getAllEmployees,
    updateEmployee,
    deleteEmployee,
    createNewEmployee
}