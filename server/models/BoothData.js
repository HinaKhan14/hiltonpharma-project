import mongoose from "mongoose";

const BoothDataSchema = new mongoose.Schema({
    material: { type: String, required: true },
    materialDescription: { type: String },
    batchNumber: { type: String },

    setupHrs: { type: String },
    processHrs: { type: String },
    totalHrs: { type: String },

    boothNo: { type: String },

    // ⏱️ PROCESS TIMES
    startTime: { type: String, default: "" },
    endTime: { type: String, default: "" },
    TotalTime: { type: Number, default: 0 }, // 🔥 changed to Number

    // ⏸️ PAUSE SYSTEM (UPDATED)
    pauseStart: { type: String, default: "" },
    pauseEnd: { type: String, default: "" }, // ✅ NEW FIELD
    pauseReason: { type: String, default: "" },
    totalPaused: { type: Number, default: 0 }, // total minutes paused

    // 💬 COMMENTS
    comment: { type: String, default: "" }

}, { timestamps: true });

export default mongoose.model("BoothData", BoothDataSchema);