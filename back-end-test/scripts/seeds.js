import { PrismaClient } from '../src/generated/prisma/client/index.js'

const database = new PrismaClient()

const main = async () => {
    try {
        await database.category.createMany({
            data: [
                { name: "Software Development" },
                { name: "Web Development" },
                { name: "Mobile App Development" },
                { name: "Data Science" },
                { name: "Machine Learning" },
                { name: "Artificial Intelligence" },
                { name: "UI/UX Design" },
                { name: "Product Managemennt" },
                { name: "Project Managemennt" },
                { name: "Quality Assurance" },
                { name: "DevOps" },
                { name: "Cybersecurity" },
                { name: "Cloud Computing" },
                { name: "Database Administration" },
                { name: "Network Engineering" },
                { name: "Business Analysis" },
                { name: "Sales" },
                { name: "Marketing" },
                { name: "Customer Support" },
                { name: "Human Resources" },
                { name: "Finance" },
                { name: "Accounting" },
                { name: "Legal" },




            ]
        })
        console.log("success")
    } catch (error) {
        console.log(`Error on seeding the database categories: ${error}`)
    }
}

main()