import { db } from "../config/dbConn.js"
import path from 'path';
import { fileURLToPath } from 'url';
import * as fs from 'fs';


const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);


const createNewJob = async (req, res) => {
    if (!req?.body?.title) {
        return res.status(400).json({ message: "Title is required" });
    }

    try {
        const result = await db.job.create({
            data: {
                title: req.body.title,
                userId: req.id, // From authenticated user

            }
        });

        return res.status(201).json(result);
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: "Error creating job" });
    }
};

const getJob = async (req, res) => {
    if (!req?.params?.id) return res.status(400).json({ "message": "Job ID required" });

    try {
        const id = parseInt(req.params.id);
        if (isNaN(id)) return res.status(400).json({ "message": "Invalid job ID format" });

        const job = await db.job.findUnique({
            where: { id },
            include: {
                tags: true,
                attachments: true
            }
        });

        if (!job) return res.status(404).json({ message: "Job not found" });
        if (job.userId !== req.id) return res.status(403).json({ message: "Unauthorized access" });

        const responseData = {
            ...job,
            tags: job.tags.map(tag => tag.value),
            attachments: job.attachments.map(att => ({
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
const getAllJob = async (req, res) => {
    try {
        const jobs = await db.job.findMany({
            where: { userId: req.id },
            include: {
                category: true,
                company: true,
                tags: true,
                attachments: true
            },
            orderBy: { createAt: 'desc' }
        });

        const responseData = jobs.map(job => ({
            ...job,
            category: job.category?.name || "",
            company: job.company?.name || "",
            attachments: job.attachments.map(att => ({
                url: att.url,
                name: att.name
            })),
            tags: job.tags?.map(tag => tag.value) || []
        }));

        res.json(responseData);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Error fetching jobs" });
    }
}

const updateJob = async (req, res) => {
    const job = await db.job.findUnique({ where: { id: parseInt(req.params.id) } });
    if (job?.userId !== req.id) return res.status(403).json({ message: "Unauthorized" });

    try {
        // Build update data dynamically
        const updateData = {
            title: req.body.title // Always update title if provided
        };


        if (req.body.categoryId !== undefined) {
            updateData.categoryId = req.body.categoryId
                ? parseInt(req.body.categoryId)
                : null;
        }
        if (req.body.companyId !== undefined) {
            updateData.companyId = req.body.companyId
                ? parseInt(req.body.companyId)
                : null;
        }

        if (req.body.imageUrl !== undefined) {
            updateData.imageUrl = req.body.imageUrl || null;
        }

        if (req.body.short_description !== undefined) {
            updateData.short_description = req.body.short_description || null;
        }

        if (req.body.shiftTiming !== undefined) {
            updateData.shiftTiming = req.body.shiftTiming || null;
        }

        if (req.body.hourlyRate !== undefined) {
            updateData.hourlyRate = req.body.hourlyRate || null;
        }

        if (req.body.workMode !== undefined) {
            updateData.workMode = req.body.workMode || null;
        }

        if (req.body.yearsOfExperience !== undefined) {
            updateData.yearsOfExperience = req.body.yearsOfExperience || null;
        }

        if (req.body.description !== undefined) {
            updateData.description = req.body.description || null;
        }
        if (req.body.savedUsers !== undefined) {
            updateData.savedUsers = req.body.savedUsers || null;
        }

        if (req.body.tags !== undefined) {
            if (!Array.isArray(req.body.tags)) {
                return res.status(400).json({ message: "Tags must be an array" });
            }


            updateData.tags = {
                deleteMany: { jobId: parseInt(req.params.id) }, // Add where clause
                create: req.body.tags.map(value => ({ value }))

            };
        }
        if (req.body.attachments !== undefined) {
            if (!Array.isArray(req.body.attachments)) {
                return res.status(400).json({ message: "Attachments must be an array" });
            }

            // Create new attachments
            updateData.attachments = {
                deleteMany:
                    { jobId: parseInt(req.params.id) }
                ,
                create: req.body.attachments.map(att => ({
                    name: att.name,
                    url: att.url
                }))
            };
        }

        if (req.body.isPublished !== undefined) {
            updateData.isPublished = req.body.isPublished;
        }




        const job = await db.job.update({
            where: { id: parseInt(req.params.id) },
            data: updateData,
            include: { category: true, tags: true, attachments: true, savedUsers: true }
        });

        return res.status(200).json({
            ...job,
            categoryId: job.categoryId?.toString(),
            savedUsers: job.savedUsers.userId?.toString(),
            tags: job.tags.map(tag => tag.value),
            attachments: job.attachments.map(att => ({
                url: att.url,
                name: att.name
            })),
        });



    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Error updating job" });
    }
}

const deleteJob = async (req, res) => {
    if (!req?.params?.id) return res.status(400).json({ "message": "Job ID required" });

    try {
        const id = parseInt(req.params.id);
        if (isNaN(id)) return res.status(400).json({ "message": "Invalid job ID format" });

        // First get the job with attachments
        const job = await db.job.findUnique({
            where: { id },
            include: {
                tags: true,
                attachments: true
            }
        });

        if (!job) return res.status(404).json({ message: "Job not found" });
        if (job.userId !== req.id) return res.status(403).json({ message: "Unauthorized access" });

        // Delete attachment files
        for (const attachment of job.attachments) {
            const filename = attachment.url.split('/attachments/').pop();
            const filePath = path.join(__dirname, '../attachments', filename);

            try {
                fs.unlinkSync(filePath);
                console.log(`Deleted file: ${filename}`);
            } catch (fileErr) {
                console.error(`Error deleting file ${filename}:`, fileErr);
                // Continue deletion even if some files fail
            }
        }

        if (job.imageUrl) {
            const imageFilename = job.imageUrl.split('/uploads/').pop();
            const imagePath = path.join(__dirname, '../uploads', imageFilename);

            try {
                fs.unlinkSync(imagePath);
                console.log(`Deleted image: ${imageFilename}`);
            } catch (imageErr) {
                console.error(`Error deleting image ${imageFilename}:`, imageErr);
            }
        }

        // Delete the job and related records
        const deletedJob = await db.job.delete({
            where: { id },
            include: {
                tags: true,
                attachments: true
            }
        });

        const responseData = {
            ...deletedJob,
            tags: deletedJob.tags.map(tag => tag.value),
            attachments: deletedJob.attachments.map(att => ({
                url: att.url,
                name: att.name
            }))
        };

        res.json(responseData);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
};

const getCategory = async (req, res) => {
    const category = await db.category.findMany({
        orderBy: { name: "asc" }
    })
    return res.json(category);

}

const createNewCompany = async (req, res) => {
    if (!req?.body?.name) {
        return res.status(400).json({ message: "Name is required" });
    }

    try {
        const result = await db.company.create({
            data: {
                name: req.body.name,
                userId: req.id,

            }
        });

        return res.status(201).json(result);
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: "Error creating Company" });
    }
};

const getAllCompany = async (req, res) => {
    try {
        const companies = await db.company.findMany({
            where: { userId: req.id },
            orderBy: {
                createAt: 'desc'
            }
        });


        const responseData = companies.map(company => ({
            ...company,

        }));

        res.json(responseData);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Error fetching companies" });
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
        if (company.userId !== req.id) {
            return res.status(403).json({ message: "Unauthorized access" });
        }

        res.json(company);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }


};

const updateCompany = async (req, res) => {
    try {
        // Build update data dynamically
        const updateData = {
            name: req.body.name
        }
        if (req.body.description !== undefined) {
            updateData.description = req.body.description || null;
        }
        if (req.body.logo !== undefined) {
            updateData.logo = req.body.logo || null;
        }
        if (req.body.mail !== undefined) {
            updateData.mail = req.body.mail || null;
        }
        if (req.body.website !== undefined) {
            updateData.website = req.body.website || null;
        }
        if (req.body.linkedIn !== undefined) {
            updateData.linkedIn = req.body.linkedIn || null;
        }
        if (req.body.address_line_1 !== undefined) {
            updateData.address_line_1 = req.body.address_line_1 || null;
        }
        if (req.body.address_line_2 !== undefined) {
            updateData.address_line_2 = req.body.address_line_2 || null;
        }
        if (req.body.city !== undefined) {
            updateData.city = req.body.city || null;
        }
        if (req.body.state !== undefined) {
            updateData.state = req.body.state || null;
        }
        if (req.body.zipcode !== undefined) {
            updateData.zipcode = req.body.zipcode || null;
        }
        if (req.body.coverImage !== undefined) {
            updateData.coverImage = req.body.coverImage || null;
        }
        if (req.body.overview !== undefined) {
            updateData.overview = req.body.overview || null;
        }
        if (req.body.whyJoinUs !== undefined) {
            updateData.whyJoinUs = req.body.whyJoinUs || null;
        }



        const company = await db.company.update({
            where: { id: parseInt(req.params.id) },
            data: updateData,
        });





        return res.status(200).json({
            ...company,

        });



    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Error updating company" });
    }
}

const getUsersInfo = async (req, res) => {
    try {
        const users = await db.user.findMany({

            include: { resumes: true, appliedJobs: true }


        });

        if (!users) {
            return res.status(404).json({
                message: `No User not found`
            });
        }

        // Convert ID to string while keeping all other fields
        const responseData = users.map(user => ({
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
                userId: su.userId,
                jobId: su.jobId,
                appliedAt: su.appliedAt
            })),

        }))

        res.status(200).json(responseData);
    } catch (error) {
        console.error("Error fetching user:", error);
        res.status(500).json({ message: "Internal server error" });
    }
};

const getTotalJobsOnPortal = async (req, res) => {
    try {
        const jobs = await db.job.findMany({

            include: {
                category: true,
                company: true,
                tags: true,
                attachments: true
            },
            orderBy: { createAt: 'desc' }
        });

        const responseData = jobs.map(job => ({
            ...job,
            category: job.category?.name || "",
            company: job.company?.name || "",
            attachments: job.attachments.map(att => ({
                url: att.url,
                name: att.name
            })),
            tags: job.tags?.map(tag => tag.value) || []
        }));

        res.json(responseData);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Error fetching jobs" });
    }
}

const getTotalCompaniesOnPortal = async (req, res) => {
    try {
        const companies = await db.company.findMany({

            orderBy: {
                createAt: 'desc'
            }
        });


        const responseData = companies.map(company => ({
            ...company,

        }));

        res.json(responseData);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Error fetching companies" });
    }
}

const getPieGraphJobCreatedByUser = async (req, res) => {
    try {
        const jobs = await db.job.findMany({
            where: { userId: req.id },
            orderBy: { createAt: 'desc' }
        });

        const currentYear = new Date().getFullYear();
        const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun",
            "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

        // Initialize monthly counts
        const monthlyCount = months.map(month => ({
            name: month,
            value: 0
        }));

        // Create lookup (optional but efficient)
        const monthlyCountLookup = monthlyCount.reduce((acc, item) => {
            acc[item.name] = item;
            return acc;
        }, {});

        // Count jobs per month
        jobs.forEach(job => {
            const createAt = new Date(job.createAt);
            const year = createAt.getFullYear();

            if (year === currentYear) {
                const month = createAt.toLocaleDateString("default", {
                    month: "short"
                });

                if (monthlyCountLookup[month]) {
                    monthlyCountLookup[month].value++;
                }
            }
        });

        res.json(monthlyCount);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Error fetching jobs" });
    }
};

const getPieGraphCompanyCreatedByUser = async (req, res) => {
    try {
        const companies = await db.company.findMany({
            where: { userId: req.id },
            orderBy: { createAt: 'desc' }
        });

        const currentYear = new Date().getFullYear();
        const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun",
            "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

        // Initialize monthly counts
        const monthlyCount = months.map(month => ({
            name: month,
            value: 0
        }));

        // Create lookup (optional but efficient)
        const monthlyCountLookup = monthlyCount.reduce((acc, item) => {
            acc[item.name] = item;
            return acc;
        }, {});


        companies.forEach(company => {
            const createAt = new Date(company.createAt);
            const year = createAt.getFullYear();

            if (year === currentYear) {
                const month = createAt.toLocaleDateString("default", {
                    month: "short"
                });

                if (monthlyCountLookup[month]) {
                    monthlyCountLookup[month].value++;
                }
            }
        });

        res.json(monthlyCount);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Error fetching companies" });
    }
};


export {
    createNewJob,
    getJob,
    updateJob,
    getCategory,
    deleteJob,
    getAllJob,
    createNewCompany,
    getAllCompany,
    getCompany,
    updateCompany,
    getUsersInfo,
    getTotalJobsOnPortal,
    getTotalCompaniesOnPortal,
    getPieGraphJobCreatedByUser,
    getPieGraphCompanyCreatedByUser

}