import express from 'express';
import { createNewEmployee, deleteEmployee, getAllEmployees, getEmployee, updateEmployee } from '../../controllers/employeesController.js';
import verifyRoles from '../../middleware/verifyRoles.js';
import ROLES_LIST from '../../config/roles_list.js';


const employeesRoute = express.Router();



employeesRoute.route('/')
    .get(getAllEmployees)
    .post(verifyRoles(ROLES_LIST.Admin, ROLES_LIST.Editor), createNewEmployee)
    .put(verifyRoles(ROLES_LIST.Admin, ROLES_LIST.Editor), updateEmployee)
    .delete(verifyRoles(ROLES_LIST.Admin), deleteEmployee);

employeesRoute.route("/:id")
    .get(getEmployee);

export default employeesRoute;