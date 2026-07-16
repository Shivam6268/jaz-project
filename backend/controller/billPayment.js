import axios from "axios";
import XLSX from "xlsx";
import path from "path";


import getBills from "./getController/getBill.js";
import getAccounts from "./getController/getChartOfAccount.js"
import getTaxProfile from "./getController/getTax.js"
import organization from "./getController/getOrganizationDetails.js"

// ADD Bill Payment

const excelDateToJSDate = (excelDate) => {
    if (!excelDate) return null;

    const date = new Date(
        (excelDate - 25569) *
        86400 *
        1000
    );

    return date
        .toISOString()
        .split("T")[0];
};

// full working code 


// const createBillPayment = async (req, res) => {
//     try {
//         const filePath = path.join(
//             process.cwd(),
//             "files",
//             "billPayment.xlsx"
//         );

//         const workbook = XLSX.readFile(filePath);
//         const worksheet =
//             workbook.Sheets[workbook.SheetNames[0]];

//         const excelData =
//             XLSX.utils.sheet_to_json(worksheet);

//         const results = [];

//         for (const row of excelData) {
//             try {
//                 console.log("row =>", row);

//                 const billResourceId = row["invid"]
//                     ?.toString()
//                     .trim();

//                 if (!billResourceId) {
//                     results.push({
//                         status: "failed",
//                         reference:
//                             row["reference"],
//                         error: "Missing Bill Resource Id",
//                     });
//                     continue;
//                 }

//                 const payload = {
//                     reference: row["reference"]
//                         ?.toString()
//                         .trim(),

//                     valueDate:
//                         excelDateToJSDate(
//                             row["valuedate"]
//                         ),

//                     paymentMethod:
//                         row["paymethod"]
//                             ?.toString()
//                             .trim(),

//                     accountResourceId:
//                         row[
//                             "accountResourceId"
//                         ]
//                             ?.toString()
//                             .trim(),

//                     paymentAmount: Number(
//                         row[
//                         "paymentAmount"
//                         ] || 0
//                     ),

//                     transactionAmount:
//                         Number(
//                             row[
//                             "transactionAmount"
//                             ] || 0
//                         ),

//                     saveAsDraft:
//                         row[
//                         "saveas draft"
//                         ] === true,

//                     ...(row["Currency"] && {
//                         currency: {
//                             sourceCurrency:
//                                 row[
//                                     "Currency"
//                                 ]
//                                     .toString()
//                                     .trim(),

//                             exchangeRate:
//                                 Number(
//                                     row[
//                                     "exchangerate"
//                                     ] || 1
//                                 ),
//                         },
//                     }),
//                 };

//                 console.log(
//                     "Bill Resource Id =>",
//                     billResourceId
//                 );

//                 console.log(
//                     "Payload =>",
//                     JSON.stringify(
//                         payload,
//                         null,
//                         2
//                     )
//                 );

//                 // const response =
//                 //     await axios.post(
//                 //         `https://api.getjaz.com/api/v1/bills/${billResourceId}/payments`,
//                 //         payload,
//                 //         {
//                 //             headers: {
//                 //                 "x-jk-api-key":
//                 //                     process
//                 //                         .env
//                 //                         .JAZ_API_KEY,
//                 //                 "Content-Type":
//                 //                     "application/json",
//                 //                 Accept:
//                 //                     "application/json",
//                 //             },
//                 //         }
//                 //     );

//                 results.push({
//                     status: "success",
//                     billResourceId,
//                     data:
//                         response.data,
//                 });
//             } catch (error) {
//                 results.push({
//                     status: "failed",
//                     billResourceId:
//                         row["invid"],
//                     reference:
//                         row["reference"],
//                     error:
//                         error.response
//                             ?.data ||
//                         error.message,
//                 });
//             }
//         }


//         return res.status(200).json({
//             success: true,
//             totalRows:
//                 excelData.length,
//             results,
//         });
//     } catch (error) {
//         return res.status(500).json({
//             success: false,
//             message:
//                 error.message,
//         });
//     }
// };


// id working code 


// const createBillPayment = async (req, res) => {
//     try {
//         // const filePath = path.join(
//         //     process.cwd(),
//         //     "files",
//         //     "billPayment.xlsx"
//         // );


//         const { apiKey } = req.body

//         console.log("apikey", apiKey)

//         // const workbook = XLSX.readFile(filePath);
//         const workbook = XLSX.read(req.file.buffer, {
//             type: "buffer",
//         });

//         const worksheet =
//             workbook.Sheets[
//             workbook.SheetNames[0]
//             ];

//         const excelData =
//             XLSX.utils.sheet_to_json(
//                 worksheet
//             );

//         const coa =
//             await getAccounts(apiKey);

//         const bills =
//             await getBills(apiKey); 

//         console.log("bills", bills)

//         const results = [];


//         for (const row of excelData) {
//             console.log("row", row)
//             try {
//                 const billName =
//                     row["bills name"]
//                         ?.toString()
//                         .trim();

//                 const accountName =
//                     row["account name"]
//                         ?.toString()
//                         .trim();

//                 if (!billName) {
//                     results.push({
//                         status: "failed",
//                         reference:
//                             row["reference"],
//                         error:
//                             "Bill Name Missing",
//                     });
//                     continue;
//                 }

//                 if (!accountName) {
//                     results.push({
//                         status: "failed",
//                         reference:
//                             row["reference"],
//                         error:
//                             "Account Name Missing",
//                     });
//                     continue;
//                 }

//                 // Bill Mapping
//                 const bill =
//                     bills.find(
//                         (b) =>
//                             b.name
//                                 ?.toString()
//                                 .trim()
//                                 .toLowerCase() ===
//                             billName
//                                 .toLowerCase()
//                     );

//                 if (!bill) {
//                     results.push({
//                         status: "failed",
//                         billName,
//                         error:
//                             "Bill not found",
//                     });
//                     continue;
//                 }

//                 // COA Mapping
//                 const account =
//                     coa.find(
//                         (a) =>
//                             a.name
//                                 ?.toString()
//                                 .trim()
//                                 .toLowerCase() ===
//                             accountName.toLowerCase()
//                     );

//                 if (!account) {
//                     results.push({
//                         status: "failed",
//                         accountName,
//                         error:
//                             "Account not found",
//                     });
//                     continue;
//                 }

//                 const billResourceId =
//                     bill.resourceId;

//                 const accountResourceId =
//                     account.resourceId;

//                 const payload = {
//                     reference:
//                         row["reference"]
//                             ?.toString()
//                             .trim() || row["reference*"]
//                                 ?.toString()
//                                 .trim(),

//                     valueDate:
//                         excelDateToJSDate(
//                             row["valuedate*"]
//                         ),

//                     paymentMethod:
//                         row["paymethod*"]
//                             ?.toString()
//                             .trim(),

//                     accountResourceId,

//                     paymentAmount:
//                         Number(
//                             row[
//                             "paymentAmount*"
//                             ] || 0
//                         ),

//                     transactionAmount:
//                         Number(
//                             row[
//                             "transactionAmount*"
//                             ] || 0
//                         ),

//                     saveAsDraft:
//                         row[
//                         "saves draft*"
//                         ] === true,

//                     ...(row[
//                         "Currency"
//                     ] && {
//                         currency: {
//                             sourceCurrency:
//                                 row[
//                                     "Currency"
//                                 ]
//                                     .toString()
//                                     .trim(),

//                             exchangeRate:
//                                 Number(
//                                     row[
//                                     "exchangerate"
//                                     ] || 1
//                                 ),
//                         },
//                     }),
//                 };

//                 console.log(
//                     "Bill Name =>",
//                     billName
//                 );

//                 console.log(
//                     "Bill ResourceId =>",
//                     billResourceId
//                 );

//                 console.log(
//                     "Account Name =>",
//                     accountName
//                 );

//                 console.log(
//                     "Account ResourceId =>",
//                     accountResourceId
//                 );

//                 console.log(
//                     "Payload =>",
//                     JSON.stringify(
//                         payload,
//                         null,
//                         2
//                     )
//                 );

//                 const response =
//                     await axios.post(
//                         `https://api.getjaz.com/api/v1/bills/${billResourceId}/payments`,
//                         payload,
//                         {
//                             headers: {
//                                 "x-jk-api-key":
//                                     apiKey,
//                                 "Content-Type":
//                                     "application/json",
//                                 Accept:
//                                     "application/json",
//                             },
//                         }
//                     );

//                 results.push({
//                     status:
//                         "success",
//                     billName: String(row["bills name"]),
//                     data:
//                         response.data,
//                 });
//             } catch (error) {
//                 results.push({
//                     status:
//                         "failed",
//                     billName: String(row["bills name"]),
//                     error:
//                         error.response
//                             ?.data ||
//                         error.message,
//                 });
//             }
//         }

//         return res.status(200).json({
//             success: true,
//             totalRecords:
//                 excelData.length,
//             successCount: results.filter(
//                 (r) => r.status === "success"
//             ).length,
//             failedCount: results.filter(
//                 (r) => r.status === "failed"
//             ).length,

//             results,
//         });
//     } catch (error) {
//         return res.status(500).json({
//             success: false,
//             error:
//                 error.message,
//         });
//     }
// };

const getBillPayment = async (req, res) => {
    try {
        const apiKey = "jk-fc5cc63b165ef6079eed0b1fcc84f1eaf90f53421fc30162";

        if (!apiKey) {
            return res.status(400).json({
                success: false,
                message: "API Key is required",
            });
        }

        
        const bills = await getBills(apiKey)

        console.log("bills", bills)

        let allBillPayments = [];

        // Step 2: Get Payments of each Bill
        for (const bill of bills) {
            try {
                const paymentResponse = await axios.get(
                    `https://api.getjaz.com/api/v1/bills/${bill.resourceId}/payments`,
                    {
                        headers: {
                            "x-jk-api-key": apiKey,
                            Accept: "application/json",
                        },
                    }
                );

                allBillPayments.push({
                    billReference: bill.reference,
                    billName: bill.name,
                });
            } catch (err) {
                console.log(
                    `Error fetching payments for bill ${bill.resourceId}:`,
                    err.response?.data || err.message
                );
            }
        }


        return res.status(200).json({
            success: true,
            totalBills: bills.length,
            totalBillPayments: allBillPayments.length,
            data: allBillPayments,
        });
    } catch (error) {
        console.log(error.response?.data || error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch Bill Payments",
            error: error.response?.data || error.message,
        });
    }
}

const createBillPayment = async (req, res) => {
    try {
        // const filePath = path.join(
        //     process.cwd(),
        //     "files",
        //     "billPayment.xlsx"
        // );


        const { apiKey } = req.body

        console.log("apikey", apiKey)

        // const workbook = XLSX.readFile(filePath);
        const workbook = XLSX.read(req.file.buffer, {
            type: "buffer",
        });

        const worksheet =
            workbook.Sheets[
            workbook.SheetNames[0]
            ];

        const excelData =
            XLSX.utils.sheet_to_json(
                worksheet
            );

        const coa =
            await getAccounts(apiKey);

        const bills =
            await getBills(apiKey);

        const taxProfile = await getTaxProfile(apiKey)
        const organizationDetails = await organization.getOrganizationDetails(apiKey)

        console.log("organizationDetails", organizationDetails)



        // console.log("bills", bills)

        const results = [];


        for (const row of excelData) {
            console.log("row", row)
            try {
                const billName =
                    row["bills name"]
                        ?.toString()
                        .trim();

                const accountName =
                    row["account name"]
                        ?.toString()
                        .trim();

                if (!billName) {
                    results.push({
                        status: "failed",
                        reference:
                            row["reference"],
                        error:
                            "Bill Name Missing",
                    });
                    continue;
                }

                if (!accountName) {
                    results.push({
                        status: "failed",
                        reference:
                            row["reference"],
                        error:
                            "Account Name Missing",
                    });
                    continue;
                }

                // Bill Mapping
                const bill =
                    bills.find(
                        (b) =>
                            b.name
                                ?.toString()
                                .trim()
                                .toLowerCase() ===
                            billName
                                .toLowerCase()
                    );

                if (!bill) {
                    results.push({
                        status: "failed",
                        billName,
                        error:
                            "Bill not found",
                    });
                    continue;
                }

                // COA Mapping
                const account =
                    coa.find(
                        (a) =>
                            a.name
                                ?.toString()
                                .trim()
                                .toLowerCase() ===
                            accountName.toLowerCase()
                    );

                if (!account) {
                    results.push({
                        status: "failed",
                        accountName,
                        error:
                            "Account not found",
                    });
                    continue;
                }


                const transactionFeeAccountResourceId = coa.find(
                    (a) =>
                        a.name?.toString().trim().toLowerCase() ===
                        row["transactionFee Account"]?.toString().trim().toLowerCase()
                )?.resourceId;

                const transactionFeeCollectedAccountResourceId = coa.find(
                    (a) =>
                        a.name?.toString().trim().toLowerCase() ===
                        row["transactionFeeCollected Account"]?.toString().trim().toLowerCase()
                )?.resourceId;

                const transactionFeeTaxProfileResourceId = taxProfile.find(
                    (t) =>
                        t.name?.toString().trim().toLowerCase() ===
                        row["transactionFee Tax Profile"]?.toString().trim().toLowerCase()
                )?.resourceId;

                const transactionFeeCollectedTaxProfileResourceId = taxProfile.find(
                    (t) =>
                        t.name?.toString().trim().toLowerCase() ===
                        row["transactionFeeCollected Tax Profile"]?.toString().trim().toLowerCase()
                )?.resourceId;

                const billResourceId =
                    bill.resourceId;

                const accountResourceId =
                    account.resourceId;

                const payload = {
                    reference:
                        row["reference"]
                            ?.toString()
                            .trim() || row["reference*"]
                                ?.toString()
                                .trim(),

                    valueDate:
                        excelDateToJSDate(
                            row["valuedate*"]
                        ),

                    paymentMethod:
                        row["paymethod*"]
                            ?.toString()
                            .trim(),

                    accountResourceId,

                    paymentAmount:
                        Number(
                            row[
                            "paymentAmount*"
                            ] || 0
                        ),

                    transactionAmount:
                        Number(
                            row[
                            "transactionAmount*"
                            ] || 0
                        ),

                    saveAsDraft:
                        row[
                        "saves draft*"
                        ] === true,

                    ...(row[
                        "Currency"
                    ] && {
                        currency: {
                            sourceCurrency:
                                row[
                                    "Currency"
                                ]
                                    .toString()
                                    .trim(),

                            exchangeRate:
                                Number(
                                    row[
                                    "exchangerate"
                                    ] || 1
                                ),
                        },
                    }),
                };

                if (row["transactionFee Value"]) {
                    payload.transactionFee = {
                        feeValue: Number(row["transactionFee Value"])
                    };

                    if (transactionFeeAccountResourceId)
                        payload.transactionFee.feeAccountResourceId =
                            transactionFeeAccountResourceId;

                    if (row["transactionFee Description"])
                        payload.transactionFee.feeDescription =
                            row["transactionFee Description"];

                    if (row["transactionFee Type"])
                        payload.transactionFee.feeType =
                            row["transactionFee Type"];

                    if (row["transactionFee TaxVatApplicable"] !== undefined)
                        payload.transactionFee.feeTaxVatApplicable =
                            row["transactionFee TaxVatApplicable"] === true ||
                            row["transactionFee TaxVatApplicable"] === "true";

                    if (organizationDetails.currencyCode)
                        payload.transactionFee.taxCurrency = {
                            sourceCurrency: organizationDetails.currencyCode,
                        };

                    if (transactionFeeTaxProfileResourceId)
                        payload.transactionFee.taxVatProfileResourceId =
                            transactionFeeTaxProfileResourceId;
                }

                if (row["transactionFeeCollected Value"]) {
                    payload.transactionFeeCollected = {
                        feeValue: Number(row["transactionFeeCollected Value"])
                    };

                    if (transactionFeeCollectedAccountResourceId)
                        payload.transactionFeeCollected.feeAccountResourceId =
                            transactionFeeCollectedAccountResourceId;

                    if (row["transactionFeeCollected Description"])
                        payload.transactionFeeCollected.feeDescription =
                            row["transactionFeeCollected Description"];

                    if (row["transactionFeeCollected Type"])
                        payload.transactionFeeCollected.feeType =
                            row["transactionFeeCollected Type"];

                    if (row["transactionFeeCollected TaxVatApplicable"] !== undefined)
                        payload.transactionFeeCollected.feeTaxVatApplicable =
                            row["transactionFeeCollected TaxVatApplicable"] === true ||
                            row["transactionFeeCollected TaxVatApplicable"] === "true";

                    if (organizationDetails.currencyCode)
                        payload.transactionFeeCollected.taxCurrency = {
                            sourceCurrency: organizationDetails.currencyCode,
                        };

                    if (transactionFeeCollectedTaxProfileResourceId)
                        payload.transactionFeeCollected.taxVatProfileResourceId =
                            transactionFeeCollectedTaxProfileResourceId;
                }

                console.log(
                    "Bill Name =>",
                    billName
                );

                console.log(
                    "Bill ResourceId =>",
                    billResourceId
                );

                console.log(
                    "Account Name =>",
                    accountName
                );

                console.log(
                    "Account ResourceId =>",
                    accountResourceId
                );

                console.log(
                    "Payload =>",
                    JSON.stringify(
                        payload,
                        null,
                        2
                    )
                );

                // const response =
                //     await axios.post(
                //         `https://api.getjaz.com/api/v1/bills/${billResourceId}/payments`,
                //         payload,
                //         {
                //             headers: {
                //                 "x-jk-api-key":
                //                     apiKey,
                //                 "Content-Type":
                //                     "application/json",
                //                 Accept:
                //                     "application/json",
                //             },
                //         }
                //     );

                results.push({
                    status:
                        "success",
                    billName: String(row["bills name"]),
                    data:
                        response.data,
                });
            } catch (error) {
                results.push({
                    status:
                        "failed",
                    billName: String(row["bills name"]),
                    error:
                        error.response
                            ?.data ||
                        error.message,
                });
            }
        }

        return res.status(200).json({
            success: true,
            totalRecords:
                excelData.length,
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
            error:
                error.message,
        });
    }
};

const billPayment = { createBillPayment, getBillPayment }

export default billPayment