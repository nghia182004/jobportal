import express from 'express';

import verifyRoles from '../../middleware/verifyRoles.js';
import ROLES_LIST from '../../config/roles_list.js';
import { applyJob, followCompany, getAllCompany, getAllJob, getCategory, getCompaniesFollowedByUser, getCompany, getJob, getJobsByCompany, getUserSelf, getUserSelfInfo, saveUser, updateUser } from '../../controllers/usersController.js';


const userRoute = express.Router();

userRoute.route('/user')
    .get(verifyRoles(ROLES_LIST.User), getUserSelf);

userRoute.route('/user/info')
    .get(verifyRoles(ROLES_LIST.User), getUserSelfInfo);

userRoute.route('/job/:id')
    .get(verifyRoles(ROLES_LIST.User), getJob);

userRoute.route('/jobs')
    .get(verifyRoles(ROLES_LIST.User), getAllJob);

userRoute.route('/category')
    .get(verifyRoles(ROLES_LIST.User), getCategory);

userRoute.route('/company/:id')
    .get(verifyRoles(ROLES_LIST.User), getCompany);

userRoute.route('/companies')
    .get(verifyRoles(ROLES_LIST.User), getAllCompany);

userRoute.route('/jobsbycompany/:id')
    .get(verifyRoles(ROLES_LIST.User), getJobsByCompany);

userRoute.route('/companiesfollowed')
    .get(verifyRoles(ROLES_LIST.User), getCompaniesFollowedByUser);

userRoute.route('/jobs/:jobId/toggle-save')
    .post(verifyRoles(ROLES_LIST.User), saveUser);

userRoute.route('/company/:companyId/toggle-save')
    .post(verifyRoles(ROLES_LIST.User), followCompany);

userRoute.route('/jobs/:jobId/applyjob')
    .post(verifyRoles(ROLES_LIST.User), applyJob);

userRoute.route('/user/:userId')
    .patch(verifyRoles(ROLES_LIST.User), updateUser);

export default userRoute;