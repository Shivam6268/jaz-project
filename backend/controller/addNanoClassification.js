import axios from "axios";
import XLSX from "xlsx";

const createNanoClassifier = async (req, res) => {
    try {
        const { apiKey } = req.body;

        console.log("API Key:", apiKey);

        const workbook = XLSX.read(req.file.buffer, {
            type: "buffer",
        });

        const worksheet =
            workbook.Sheets[workbook.SheetNames[0]];

        const excelData =
            XLSX.utils.sheet_to_json(worksheet);

        const results = [];

        for (const row of excelData) {
            console.log("row", row)
            try {

                const payload = {
                    classes: String(row["classes"] || "")
                        .split(",")
                        .map((item) => item.trim())
                        .filter(Boolean),

                    printable:
                        String(row["printable"])
                            .toLowerCase() === "true",

                    type: String(row["type"])
                        .trim()
                        .toLowerCase(),
                };

                console.log(
                    "Payload:",
                    JSON.stringify(payload, null, 2)
                );

                const response = await axios.post(
                    "https://api.getjaz.com/api/v1/nano-classifiers",
                    payload,
                    {
                        headers: {
                            "x-jk-api-key": apiKey,
                            "Content-Type": "application/json",
                        },
                    }
                );

                results.push({
                    classes: payload.classes,
                    status: "success",
                    data: response.data,
                });

            } catch (error) {

                console.log(
                    "Error:",
                    error.response?.data || error.message
                );

                results.push({
                    classes: row["classes"],
                    status: "failed",
                    error:
                        error.response?.data ||
                        error.message,
                });
            }
        }

        return res.status(201).json({
            success: true,
            totalRecords: results.length,
            successCount: results.filter(
                (r) => r.status === "success"
            ).length,
            failedCount: results.filter(
                (r) => r.status === "failed"
            ).length,
            results,
        });

    } catch (error) {

        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

const nanoClassifier = {
    createNanoClassifier,
};

export default nanoClassifier;