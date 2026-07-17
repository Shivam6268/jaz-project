import axios from "axios";
import XLSX from "xlsx";
import path from "path";


import getSupplier from "./getController/getSupplire.js"
import getCoa from "./getController/getChartOfAccount.js"
import getTax from "./getController/getTax.js"
import getNanoClassifiers from "./getController/getNanoClassification.js";

// ADD Tag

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



// const createBill = async (req, res) => {
//     try {
//         const filePath = path.join(
//             process.cwd(),
//             "files",
//             "bill.xlsx"
//         );

//         const workbook = XLSX.readFile(filePath);
//         const worksheet =
//             workbook.Sheets[
//             workbook.SheetNames[0]
//             ];

//         const excelData =
//             XLSX.utils.sheet_to_json(
//                 worksheet
//             );

//         const groupedBills = {};


//         for (const row of excelData) {
//             console.log("row", row);

//             const reference =
//                 row["reference"]
//                     ?.toString()
//                     .trim();

//             if (!reference) continue;

//             if (!groupedBills[reference]) {
//                 groupedBills[reference] = {
//                     contactResourceId:
//                         row["contactID"]
//                             ?.toString()
//                             .trim(),

//                     reference,

//                     valueDate:
//                         excelDateToJSDate(
//                             row["date"]
//                         ),

//                     dueDate:
//                         excelDateToJSDate(
//                             row["duedate"]
//                         ),

//                     saveAsDraft:
//                         row["savedarft"] === true,

//                     ...(row["currency"] && {
//                         currency: {
//                             sourceCurrency:
//                                 row["currency"]
//                                     .toString()
//                                     .trim(),

//                             ...(row["exchange"] && {
//                                 exchangeRate: Number(
//                                     row["exchange"]
//                                 ),
//                             }),
//                         },
//                     }),

//                     lineItems: [],
//                 };
//             }

//             groupedBills[
//                 reference
//             ].lineItems.push({
//                 name: row["Item name"]
//                     ?.toString()
//                     .trim(),

//                 quantity: Number(
//                     row["Quantity"] || 1
//                 ),

//                 unitPrice: Number(
//                     row["unitprice"] || 0
//                 ),

//                 accountResourceId:
//                     row["Accountid"]
//                         ?.toString()
//                         .trim(),

//                 ...(row["taxid"] && {
//                     taxProfileResourceId:
//                         row["taxid"]
//                             .toString()
//                             .trim(),
//                 }),
//             });
//         }

//         const results = [];

//         // // Create one bill per reference
//         for (const payload of Object.values(
//             groupedBills
//         )) {
//             try {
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
//                         "https://api.getjaz.com/api/v1/bills",
//                         payload,
//                         {
//                             headers: {
//                                 "x-jk-api-key":
//                                     process
//                                         .env
//                                         .JAZ_API_KEY,
//                                 "Content-Type":
//                                     "application/json",
//                                 Accept:
//                                     "application/json",
//                             },
//                         }
//                     );

//                 results.push({
//                     status: "success",
//                     reference:
//                         payload.reference,
//                     data:
//                         response.data,
//                 });
//             } catch (error) {
//                 results.push({
//                     status: "failed",
//                     reference:
//                         payload.reference,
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
//             totalBills:
//                 Object.keys(
//                     groupedBills
//                 ).length,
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



// const getBillsId = async (req, res) => {
//     try {
//         const response = await axios.get(
//             "https://api.getjaz.com/api/v1/bills",
//             {
//                 params: {
//                     limit: 1000,
//                     view: "full",
//                 },
//                 headers: {
//                     accept: "application/json",
//                     "x-jk-api-key": "",
//                 },
//             }
//         );

//         // return res.status(200).json({
//         //     success: true,
//         //     count: response.data?.data?.length || 0,
//         //     data: response.data,
//         // });

//         const bills = response.data.data;

//         const billData = bills.map((bill) => ({
//             billName: bill.contact?.name,
//             resourceId: bill.resourceId,
//             reference: bill.reference
//         }));

//         return res.status(200).json({
//             success: true,
//             count: response.data?.data?.length || 0,
//             data: billData,
//         });
//     } catch (error) {
//         console.error(
//             "Get Bills Error:",
//             error.response?.data || error.message
//         );

//         return res.status(
//             error.response?.status || 500
//         ).json({
//             success: false,
//             error:
//                 error.response?.data ||
//                 error.message,
//         });
//     }
// }


const getBillsId = async (req, res) => {
    let allBills = [];
    let offset = 0;
    const limit = 1000;


    while (true) {
        const response = await axios.get(
            "https://api.getjaz.com/api/v1/bills",
            {
                params: {
                    limit,
                    offset,
                },
                headers: {
                    "x-jk-api-key": "",
                    Accept: "application/json",
                },
            }
        );

        const records = response.data?.data || [];

        console.log("records.length", records.length)

        allBills.push(...records);

        console.log(
            `Fetched ${records.length} records at offset ${offset}`
        );


        if (records.length < limit) {
            break;
        }

        offset += 1;
    }

    // console.log("Bills", allBills)
    console.log("Bills", JSON.stringify(allBills[0], null, 2));

    const result = allBills.map((item) => ({
        name: item?.reference,
        resourceId: item?.resourceId,
    }));

    return res.status(200).json({
        data: result,
        count: result.length
    })
};



// id full working 


// const createBill = async (req, res) => {
//     try {
//         // const filePath = path.join(
//         //     process.cwd(),
//         //     "files",
//         //     "bill.xlsx"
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

//         const coa = await getCoa(apiKey);
//         const suppliers =
//             await getSupplier(apiKey);
//         const taxes =
//             await getTax(apiKey);



//         console.log("taxes", taxes)

//         const groupedBills = {};

//         for (const row of excelData) {
//             console.log("row", row)
//             const reference =
//                 row["reference"]
//                     ?.toString()
//                     .trim();

//             if (!reference) continue;

//             const coaAccount =
//                 coa.find(
//                     (c) =>
//                         c.name
//                             ?.toString()
//                             .trim()
//                             .toLowerCase() ===
//                         row["account name"]
//                             ?.toString()
//                             .trim()
//                             .toLowerCase()
//                 );

//             const supplier =
//                 suppliers.find(
//                     (s) =>
//                         s.name
//                             ?.toString()
//                             .trim()
//                             .toLowerCase() ===
//                         row[
//                             "contact name"
//                         ]
//                             ?.toString()
//                             .trim()
//                             .toLowerCase()
//                 );

//             const tax =
//                 taxes.find(
//                     (t) =>
//                         t.name
//                             ?.toString()
//                             .trim()
//                             .toLowerCase() ===
//                         row["tax name"]
//                             ?.toString()
//                             .trim()
//                             .toLowerCase()
//                 );

//             if (!coaAccount) {
//                 console.log(
//                     `COA not found: ${row["account name"]}`
//                 );
//                 continue;
//             }

//             if (!supplier) {
//                 console.log(
//                     `Supplier not found: ${row["contact name"]}`
//                 );
//                 continue;
//             }


//             if (!groupedBills[reference]) {
//                 groupedBills[
//                     reference
//                 ] = {
//                     contactResourceId:
//                         supplier.resourceId,

//                     reference,

//                     valueDate:
//                         excelDateToJSDate(
//                             row["date"]
//                         ),

//                     dueDate:
//                         excelDateToJSDate(
//                             row["duedate"]
//                         ),

//                     saveAsDraft:
//                         row["savedarft"] ===
//                         true,

//                     taxInclusive: Boolean(row["taxinclusive"]),

//                     ...(row["currency"] && {
//                         currency: {
//                             sourceCurrency:
//                                 row["currency"]
//                                     .toString()
//                                     .trim(),

//                             ...(row[
//                                 "exchange"
//                             ] && {
//                                 exchangeRate:
//                                     Number(
//                                         row[
//                                         "exchange"
//                                         ]
//                                     ),
//                             }),
//                         },
//                     }),

//                     lineItems: [],
//                 };
//             }

//             groupedBills[
//                 reference
//             ].lineItems.push({
//                 name: row["Item name"]
//                     ?.toString()
//                     .trim(),

//                 quantity: Number(
//                     row["Quantity"] ||
//                     1
//                 ),

//                 unitPrice: Number(
//                     row["unitprice"] ||
//                     0
//                 ),

//                 accountResourceId:
//                     coaAccount.resourceId,

//                 ...(tax && {
//                     taxProfileResourceId:
//                         tax.resourceId,
//                 }),
//             });
//         }

//         const results = [];

//         for (const payload of Object.values(
//             groupedBills
//         )) {
//             try {
//                 console.log(
//                     JSON.stringify(
//                         payload,
//                         null,
//                         2
//                     )
//                 );

//                 const response =
//                     await axios.post(
//                         "https://api.getjaz.com/api/v1/bills",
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

//                 console.log("rseponse", response)

//                 results.push({
//                     status:
//                         "success",
//                     reference:
//                         payload.reference,
//                     billId:
//                         response.data
//                             ?.resourceId,
//                     data:
//                         response.data,
//                 });
//             } catch (error) {
//                 results.push({
//                     status:
//                         "failed",
//                     reference:
//                         payload.reference,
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
//             totalRecords:
//                 Object.keys(
//                     groupedBills
//                 ).length,
//             successCount: results.filter(
//                 (r) => r.status === "success"
//             ).length,
//             failedCount: results.filter(
//                 (r) => r.status === "failed"
//             ).length,
//             results,
//         });
//     } catch (error) {
//         console.error(error);

//         return res.status(500).json({
//             success: false,
//             message:
//                 error.message,
//         });
//     }
// }; 


const getExcelValue = (row, header) => {
    const key = Object.keys(row).find(
        (k) =>
            k.trim().toLowerCase() ===
            header.trim().toLowerCase()
    );

    return key ? row[key] : undefined;
};

const buildClassifierConfig = (nanoClassifiers, row) => {
    const classifierConfig = [];

    nanoClassifiers.forEach((classifier) => {

        const excelValue = getExcelValue(row, classifier.type);

        if (
            excelValue === undefined ||
            excelValue === null ||
            excelValue.toString().trim() === ""
        ) {
            return;
        }

        const values = excelValue
            .toString()
            .split(",")
            .map((v) => v.trim())
            .filter(Boolean);

        const selectedClasses = [];

        values.forEach((value) => {
            const selectedClass = classifier.classes.find(
                (cls) =>
                    cls.className?.trim().toLowerCase() ===
                    value.toLowerCase()
            );

            if (selectedClass) {
                selectedClasses.push({
                    className: selectedClass.className,
                    resourceId: selectedClass.resourceId,
                });
            } else {
                console.log(
                    `${classifier.type} Classifier not found : ${value}`
                );
            }
        });

        if (!selectedClasses.length) return;

        classifierConfig.push({
            type: "bill",          // 👈 Bill API
            printable: classifier.printable ?? false,
            resourceId: classifier.resourceId,
            selectedClasses,
        });
    });

    return classifierConfig;
};


const createBill = async (req, res) => {
    try {
        // const filePath = path.join(
        //     process.cwd(),
        //     "files",
        //     "bill.xlsx"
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

        const coa = await getCoa(apiKey);
        const suppliers =
            await getSupplier(apiKey);
        const taxes =
            await getTax(apiKey);

        const nanoClassfiers = await getNanoClassifiers(apiKey)



        // console.log("taxes", taxes)

        const groupedBills = {}; 
        const results = [];

        console.log("excel data row", excelData.length)

        for (const row of excelData) {
            console.log("row", row)
            const reference =
                row["reference"]
                    ?.toString()
                    .trim();


            const coaAccount =
                coa.find(
                    (c) =>
                        c.name
                            ?.toString()
                            .trim()
                            .toLowerCase() ===
                        row["account name"]
                            ?.toString()
                            .trim()
                            .toLowerCase()
                );

            const supplier =
                suppliers.find(
                    (s) =>
                        s.name
                            ?.toString()
                            .trim()
                            .toLowerCase() ===
                        row[
                            "contact name"
                        ]
                            ?.toString()
                            .trim()
                            .toLowerCase()
                );

            const classifierConfig = buildClassifierConfig(
                nanoClassfiers,
                row
            );

            const tax =
                taxes.find(
                    (t) =>
                        t.name
                            ?.toString()
                            .trim()
                            .toLowerCase() ===
                        row["tax name"]
                            ?.toString()
                            .trim()
                            .toLowerCase()
                );

            if (!coaAccount) {
                console.log(
                    `COA not found: ${row["account name"]}`
                );
              
            }

            if (!supplier) {
                console.log(
                    `Supplier not found: ${row["contact name"]}`
                );
               
            } 

            if(!coaAccount){
                results.push({
                      status:
                        "failed",
                    reference:
                        row["reference"],
                    error: `COA not found: ${row["account name"]}`               
                })
                continue
            } 

             if(!supplier){
                results.push({
                      status:
                        "failed",
                    reference:
                        row["reference"],
                    error: `Supplier not found: ${row["contact name"]}`
                            
                })
                continue
            }


            if (!groupedBills[reference]) {
                groupedBills[
                    reference
                ] = {
                    contactResourceId:
                        supplier?.resourceId,

                    reference,

                    valueDate:
                        excelDateToJSDate(
                            row["date"]
                        ),

                    dueDate:
                        excelDateToJSDate(
                            row["duedate"]
                        ),

                    saveAsDraft:
                        row["savedarft"] ===
                        true,

                    taxInclusive: Boolean(row["taxinclusive"]),

                    ...(row["currency"] && {
                        currency: {
                            sourceCurrency:
                                row["currency"]
                                    .toString()
                                    .trim(),

                            ...(row[
                                "exchange"
                            ] && {
                                exchangeRate:
                                    Number(
                                        row[
                                        "exchange"
                                        ]
                                    ),
                            }),
                        },
                    }),

                    lineItems: [],
                };
            }

            const lineItem = {
                name: row["Item name"]
                    ?.toString()
                    .trim(),

                quantity: Number(
                    row["Quantity"] || 1
                ),

                unitPrice: Number(
                    row["unitprice"] || 0
                ),

                accountResourceId:
                    coaAccount?.resourceId,

                ...(tax && {
                    taxProfileResourceId:
                        tax?.resourceId,
                }),
            };

            if (classifierConfig.length) {
                lineItem.classifierConfig = classifierConfig;
            }

            groupedBills[
                reference
            ].lineItems.push(lineItem);
        }

        // const results = [];

        for (const payload of Object.values(
            groupedBills
        )) {
            try {
                console.log(
                    JSON.stringify(
                        payload,
                        null,
                        2
                    )
                );

                const response =
                    await axios.post(
                        "https://api.getjaz.com/api/v1/bills",
                        payload,
                        {
                            headers: {
                                "x-jk-api-key":
                                    apiKey,
                                "Content-Type":
                                    "application/json",
                                Accept:
                                    "application/json",
                            },
                        }
                    );

                console.log("rseponse", response)

                results.push({
                    status:
                        "success",
                    reference:
                        payload.reference,
                    billId:
                        response.data
                            ?.resourceId,
                    data:
                        response.data,
                });
            } catch (error) {
                results.push({
                    status:
                        "failed",
                    reference:
                        payload.reference,
                    error:
                        error.response
                            ?.data ||
                        error.message,
                });
            }
        }

        console.log("result length", results.length)

        return res.status(200).json({
            success: true,
            totalRows:
                excelData.length,
            totalRecords:
                Object.keys(
                    groupedBills
                ).length,
            successCount: results.filter(
                (r) => r.status === "success"
            ).length,
            failedCount: results.filter(
                (r) => r.status === "failed"
            ).length,
            results,
        });
    } catch (error) {
        console.error(error);

        return res.status(500).json({
            success: false,
            message:
                error.message,
        });
    }
};





const bill = { createBill, getBillsId }

export default bill
