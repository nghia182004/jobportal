import express from 'express';

import verifyRoles from '../../middleware/verifyRoles.js';
import ROLES_LIST from '../../config/roles_list.js';
import { createNewCompany, createNewJob, deleteJob, getAllCompany, getAllJob, getCategory, getCompany, getJob, getPieGraphCompanyCreatedByUser, getPieGraphJobCreatedByUser, getTotalCompaniesOnPortal, getTotalJobsOnPortal, getUsersInfo, updateCompany, updateJob } from '../../controllers/adminController.js';



const adminRoute = express.Router();


adminRoute.route('/create')
    .post(verifyRoles(ROLES_LIST.Admin), createNewJob)


adminRoute.route("/jobs/:id")
    .get(verifyRoles(ROLES_LIST.Admin), getJob)

adminRoute.route("/jobs/:id")
    .patch(verifyRoles(ROLES_LIST.Admin), updateJob)

adminRoute.route("/category")
    .get(verifyRoles(ROLES_LIST.Admin), getCategory)

adminRoute.route("/jobs/:id")
    .delete(verifyRoles(ROLES_LIST.Admin), deleteJob)

adminRoute.route("/jobs")
    .get(verifyRoles(ROLES_LIST.Admin), getAllJob)

adminRoute.route('/companies/create')
    .post(verifyRoles(ROLES_LIST.Admin), createNewCompany)

adminRoute.route('/users')
    .get(verifyRoles(ROLES_LIST.Admin), getUsersInfo)

adminRoute.route('/companies')
    .get(verifyRoles(ROLES_LIST.Admin), getAllCompany)

adminRoute.route('/companies/:id')
    .get(verifyRoles(ROLES_LIST.Admin), getCompany)

adminRoute.route('/companies/:id')
    .patch(verifyRoles(ROLES_LIST.Admin), updateCompany)

adminRoute.route("/totaljobs")
    .get(verifyRoles(ROLES_LIST.Admin), getTotalJobsOnPortal)

adminRoute.route("/totalcompanies")
    .get(verifyRoles(ROLES_LIST.Admin), getTotalCompaniesOnPortal)

adminRoute.route("/piejob")
    .get(verifyRoles(ROLES_LIST.Admin), getPieGraphJobCreatedByUser)

adminRoute.route("/piecompany")
    .get(verifyRoles(ROLES_LIST.Admin), getPieGraphCompanyCreatedByUser)




export default adminRoute;