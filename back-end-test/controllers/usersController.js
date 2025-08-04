
import { db } from "../config/dbConn.js"

const getAllUsers = async (req, res) => {
    const users = await db.user.findMany({

        include: { roles: true }
    });
    if (!users) return res.status(204).json({ 'message': 'No users found' });
    res.json(users);
}

const deleteUser = async (req, res) => {
    if (!req?.body?.id) return res.status(400).json({ message: 'User ID required' });



    const user = await db.user.findUnique({
        where: { id: req.body.id },
        include: { roles: true }
    });

    if (!user) {
        return res.status(404).json({ message: `User ID ${req.body.id} not found` });
    }

    // Use transaction to ensure atomic deletion
    const result = await db.$transaction([
        // Delete associated roles first (if exists)
        db.roles.delete({ where: { userId: user.id } }),
        // Delete user
        db.user.delete({ where: { id: user.id } })
    ]);

    // Return the deleted user (second item in transaction result)
    res.json(result[1]);

}


const getUserSelf = async (req, res) => {
    try {
        const user = await db.user.findUnique({
            where: { id: req.id },
            select: { id: true }  // Only fetch the ID field
        });

        if (!user) {
            return res.status(404).json({
                message: `User with ID ${req.id} not found`
            });
        }

        // Convert ID to string directly
        res.json(user.id.toString());

    } catch (error) {
        console.error("Error fetching user:", error);
        res.status(500).json({ message: "Internal server error" });
    }
};

const getUserSelfInfo = async (req, res) => {
    try {
        const user = await db.user.findUnique({
            where: { id: req.id },
            include: { resumes: true, appliedJobs: true }


        });

        if (!user) {
            return res.status(404).json({
                message: `User with ID ${req.id} not found`
            });
        }

        // Convert ID to string while keeping all other fields
        const responseData = {
            ...user,
            id: user.id.toString(),
            activeResumeId: user.activeResumeId?.toString(),
            appliedJobs: user.appliedJobs.map(att => ({
                id: att.id.toString(),
                userId: att.userId.toString(),
                jobId: att.jobId.toString()
            })),
            resumes: user.resumes.map(att => ({
                id: att.id.toString(),
                url: att.url,
                name: att.name
            })),
            appliedJobs: user.appliedJobs.map(su => ({
                id: su.id,
                userId: su.userId.toString(),
                jobId: su.jobId.toString(),
                appliedAt: su.appliedAt
            })),

        };

        res.status(200).json(responseData);
    } catch (error) {
        console.error("Error fetching user:", error);
        res.status(500).json({ message: "Internal server error" });
    }
};

const getAllJob = async (req, res) => {
    try {
        const { title, categoryId, createAtFilter, shiftTiming, workMode, yearsOfExperience, savedJobs } = req.query;
        const userId = req.id;
        const whereClause = {
            isPublished: true,
            AND: []
        };

        // Title filter (case-insensitive search)
        if (title) {
            whereClause.AND.push({
                title: {
                    contains: title.toLowerCase()
                }
            });
        }

        // Category filter
        if (categoryId) {
            whereClause.AND.push({
                categoryId: Number(categoryId)
            });
        }

        // Date filter
        if (createAtFilter) {
            const currentDate = new Date();
            let startDate = new Date(0);

            switch (createAtFilter) {
                case "today":
                    startDate = new Date(currentDate);
                    startDate.setHours(0, 0, 0, 0);
                    break;
                case "yesterday":
                    startDate = new Date(currentDate);
                    startDate.setDate(startDate.getDate() - 1);
                    startDate.setHours(0, 0, 0, 0);
                    break;
                case "thisWeek":
                    startDate = new Date(currentDate);
                    startDate.setDate(startDate.getDate() - startDate.getDay());
                    startDate.setHours(0, 0, 0, 0);
                    break;
                case "lastWeek":
                    startDate = new Date(currentDate);
                    startDate.setDate(startDate.getDate() - startDate.getDay() - 7);
                    startDate.setHours(0, 0, 0, 0);
                    break;
                case "thisMonth":
                    startDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
                    startDate.setHours(0, 0, 0, 0); // Midnight at start of month

                    break;

                default:
                    startDate = new Date(0)
            }

            whereClause.AND.push({
                createAt: {
                    gte: startDate
                }
            });
        }

        if (shiftTiming) {
            // Handle both array and string formats
            const formattedShiftTiming = Array.isArray(shiftTiming)
                ? shiftTiming
                : shiftTiming.split(',');

            whereClause.AND.push({
                shiftTiming: {
                    in: formattedShiftTiming
                }
            });
        }

        if (workMode) {
            // Handle both array and string formats
            const formattedWorkingMode = Array.isArray(workMode)
                ? workMode
                : workMode.split(',');

            whereClause.AND.push({
                workMode: {
                    in: formattedWorkingMode
                }
            });
        }

        if (yearsOfExperience) {
            // Handle both array and string formats
            const formattedExperience = Array.isArray(yearsOfExperience)
                ? yearsOfExperience
                : yearsOfExperience.split(',');

            whereClause.AND.push({
                yearsOfExperience: {
                    in: formattedExperience
                }
            });
        }

        if (savedJobs === 'true') {
            whereClause.AND.push({
                savedUsers: {
                    some: {
                        userId: userId
                    }
                }
            });
        }

        // Remove AND array if empty
        if (whereClause.AND.length === 0) {
            delete whereClause.AND;
        }

        const jobs = await db.job.findMany({
            where: whereClause,
            include: {
                category: true,
                company: true,
                tags: true,
                attachments: true,
                savedUsers: true,
                appliedJobs: true
            },
            orderBy: { createAt: 'desc' }
        });

        const responseData = jobs.map(job => ({
            ...job,
            category: job.category?.name || "",
            categoryId: job.categoryId?.toString(),
            attachments: job.attachments.map(att => ({
                url: att.url,
                name: att.name
            })),
            tags: job.tags?.map(tag => tag.value) || [],
            savedUsers: job.savedUsers.map(su => parseInt(su.userId)),
            appliedJobs: job.appliedJobs.map(su => parseInt(su.userId)),
        }));

        res.json(responseData);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Error fetching jobs" });
    }
}

const getJob = async (req, res) => {
    if (!req?.params?.id) return res.status(400).json({ "message": "Job ID required" });

    try {
        const id = parseInt(req.params.id);
        if (isNaN(id)) return res.status(400).json({ "message": "Invalid job ID format" });

        const job = await db.job.findUnique({
            where: { id },
            include: {
                tags: true,
                attachments: true,
                company: true
            }
        });

        const responseData = {
            ...job,
            companyId: job.companyId.toString(),
            categoryId: job.categoryId?.toString(),
            tags: job.tags.map(tag => tag.value),
            attachments: job.attachments.map(att => ({
                id: att.id.toString(),
                url: att.url,
                name: att.name
            }))
        };

        res.json(responseData);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
}

const getCategory = async (req, res) => {
    const categories = await db.category.findMany({
        orderBy: { name: "asc" }
    })

    const responseData = categories.map(category => ({
        ...category,
        id: category.id?.toString(),
    }))
    return res.json(responseData);

}


const saveUser = async (req, res) => {
    try {
        const { jobId } = req.params;
        const userId = req.id; // Assuming auth middleware sets user ID

        // Check if job exists
        const job = await db.job.findUnique({
            where: { id: parseInt(jobId) },
            include: { savedUsers: true }
        });

        if (!job) {
            return res.status(404).json({ message: 'Job not found' });
        }

        // Check existing save
        const existingSave = await db.savedUsers.findFirst({
            where: {
                userId: Number(userId),
                jobId: Number(jobId)
            }
        });

        if (existingSave) {
            // Remove save - CORRECT MODEL NAME
            await db.savedUsers.delete({
                where: { id: existingSave.id }
            });
            return res.json({ operation: 'unsave' });
        }


        // Add save - CORRECT MODEL NAME
        await db.savedUsers.create({
            data: {
                userId: parseInt(userId),
                jobId: parseInt(jobId)
            }
        });

        return res.status(201).json("ok");
    } catch (error) {
        console.error('Save job error:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

const applyJob = async (req, res) => {
    try {
        const { jobId } = req.params;
        const userId = req.id;

        // Check if job exists
        const job = await db.job.findUnique({
            where: { id: parseInt(jobId) },
            include: { appliedJobs: true }
        });

        if (!job) {
            return res.status(404).json({ message: 'Job not found' });
        }

        // Check existing save
        const existingSave = await db.appliedJobs.findFirst({
            where: {
                userId: Number(userId),
                jobId: Number(jobId)
            }
        });

        if (existingSave) {
            return res.json({ operation: 'unsave' });
        }


        // Add save - CORRECT MODEL NAME
        await db.appliedJobs.create({
            data: {
                userId: parseInt(userId),
                jobId: parseInt(jobId)
            }
        });

        return res.status(201).json("ok");
    } catch (error) {
        console.error('Save job error:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

const updateUser = async (req, res) => {


    try {
        // Build update data dynamically
        const updateData = {
            username: req.body.username
        };

        if (req.body.gmail !== undefined) {
            updateData.gmail = req.body.gmail || null;
        }

        if (req.body.contact !== undefined) {
            updateData.contact = req.body.contact || null;
        }

        if (req.body.activeResumeId !== undefined) {
            updateData.activeResumeId = req.body.activeResumeId || null;
        }

        if (req.body.resumes !== undefined) {
            if (!Array.isArray(req.body.resumes)) {
                return res.status(400).json({ message: "Resumes must be an array" });
            }

            // Create new attachments
            updateData.resumes = {
                deleteMany:
                    { userId: parseInt(req.id) }
                ,
                create: req.body.resumes.map(att => ({
                    name: att.name,
                    url: att.url,

                }))
            };
        }

        const user = await db.user.update({
            where: { id: parseInt(req.id) },
            data: updateData,
            include: { resumes: true }

        });

        return res.status(200).json({


            ...user,
            id: user.id.toString(),
            activeResumeId: user.activeResumeId?.toString(),
            resumes: user.resumes.map(att => ({
                id: att.id.toString(),
                url: att.url,
                name: att.name
            })),


        });



    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Error updating job" });
    }
}


const getCompany = async (req, res) => {
    if (!req?.params?.id) { // Match parameter name
        return res.status(400).json({ message: "Company ID required" });
    }

    const id = parseInt(req.params.id); // Use companyId
    if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid Company ID format" });
    }

    try {
        const company = await db.company.findUnique({
            where: { id: id },
            include: { followers: true }
        });

        if (!company) return res.status(404).json({ message: "Company not found" });

        const responseData = {
            ...company,
            id: company.id.toString(),



        };

        res.json(responseData);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }


};

const getCompaniesFollowedByUser = async (req, res) => {

    const userId = parseInt(req.id);
    if (isNaN(userId)) {
        return res.status(400).json({ message: "Invalid User ID format" });
    }

    try {
        const companies = await db.company.findMany({
            where: {
                followers: {
                    some: {
                        userId: userId
                    }
                }
            },
            include: {
                followers: {
                    where: {
                        userId: userId
                    }
                }
            }
        });

        if (!companies.length) return res.status(404).json({ message: "No followed companies found" });

        const responseData = companies.map(company => ({
            ...company,
            id: company.id.toString(),
            followers: company.followers.map(follower => ({
                userId: follower.userId,
                companyId: follower.companyId
            }))
        }));

        res.json(responseData);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
};

const getJobsByCompany = async (req, res) => {
    if (!req?.params?.id) { // Match parameter name
        return res.status(400).json({ message: "Company ID required" });
    }

    const id = parseInt(req.params.id); // Use companyId
    if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid Company ID format" });
    }

    try {
        const jobs = await db.job.findMany({
            where: { companyId: id },


            include: {
                category: true,
                company: true,
                tags: true,
                attachments: true,
                savedUsers: true,
                appliedJobs: true
            },
            orderBy: { createAt: 'desc' }
        });




        const responseData = jobs.map(job => ({
            ...job,
            category: job.category?.name || "",
            categoryId: job.categoryId?.toString(),
            attachments: job.attachments.map(att => ({
                url: att.url,
                name: att.name
            })),
            tags: job.tags?.map(tag => tag.value) || [],
            savedUsers: job.savedUsers.map(su => parseInt(su.userId)),
            appliedJobs: job.appliedJobs.map(su => parseInt(su.userId)),
        }));

        res.json(responseData);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }


};

const followCompany = async (req, res) => {
    try {
        const { companyId } = req.params;
        const userId = req.id; // Assuming auth middleware sets user ID

        // Check if job exists
        const company = await db.company.findUnique({
            where: { id: parseInt(companyId) },
            include: { followers: true }
        });

        if (!company) {
            return res.status(404).json({ message: 'Job not found' });
        }

        // Check existing save
        const existingSave = await db.followers.findFirst({
            where: {
                userId: Number(userId),
                companyId: Number(companyId)
            }
        });

        if (existingSave) {
            // Remove save - CORRECT MODEL NAME
            await db.followers.delete({
                where: { id: existingSave.id }
            });
            return res.json({ operation: 'unsave' });
        }


        // Add save - CORRECT MODEL NAME
        await db.followers.create({
            data: {
                userId: parseInt(userId),
                companyId: parseInt(companyId)
            }
        });

        return res.status(201).json("ok");
    } catch (error) {
        console.error('Save job error:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};


const getAllCompany = async (req, res) => {
    try {
        const companies = await db.company.findMany({

            orderBy: {
                createAt: 'desc'
            }
        });


        const responseData = companies.map(company => ({
            ...company,
            id: company.id.toString()

        }));

        res.json(responseData);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Error fetching companies" });
    }
}

export {
    getAllUsers,
    deleteUser,
    getUserSelf,
    getUserSelfInfo,
    getAllJob,
    getJob,
    applyJob,
    getCategory,
    saveUser,
    updateUser,
    getCompany,
    followCompany,
    getJobsByCompany,
    getCompaniesFollowedByUser,
    getAllCompany
}