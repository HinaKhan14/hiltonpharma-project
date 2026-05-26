import mongoose from "mongoose";
import dotenv from "dotenv";
import BoothData from "../models/BoothData.js";

dotenv.config(); // ✅ loads .env

const migrate = async () => {
    try {

        await mongoose.connect(process.env.MONGO_URI);

        const result = await BoothData.updateMany(
            { batchNumber: { $exists: false } },
            { $set: { batchNumber: "" } }
        );

        console.log("Migration complete");
        console.log(result);

        process.exit();

    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};

migrate();