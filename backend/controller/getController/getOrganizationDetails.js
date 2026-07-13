// import axios from "axios";

// const API_KEY = "jk-7634daf7417449f5197362eaeab5627bef5c4b16ae79ac0a";

// const getOrganizationDetails = async (req, res) => {
//     try {
//         const response = await axios.get(
//             "https://api.getjaz.com/api/v1/organization",
//             {
//                 headers: {
//                     "x-jk-api-key": API_KEY,
//                     Accept: "application/json",
//                 },
//             }
//         );

//         console.log("Organization Details:");
//         console.log(response.data.data.name);
//         return res.status(200).json({
//             success: true,
//             name: response.data.data.name,
//         });
//     } catch (error) {
//         console.error(
//             "Error:",
//             error.response?.status,
//             error.response?.data || error.message
//         );
//     }
// }

// export default getOrganizationDetails 


import axios from "axios";

const getOrganizationName = async (req, res) => {

  try {

    const { apiKey } = req.query;

    console.log("API Key:", apiKey);

    if (!apiKey) {
      return res.status(400).json({
        success: false,
        message: "API key is required",
      });
    }

    const response = await axios.get(
      "https://api.getjaz.com/api/v1/organization",
      {
        headers: {
          "x-jk-api-key": apiKey,
          Accept: "application/json",
        },
      }
    );

    return res.status(200).json({
      success: true,
      name: response.data.data.name,
    });
  } catch (error) {
    return res.status(error?.response?.status || 500).json({
      success: false,
      error: error.response?.data || error.message,
    });
  }
};


const getOrganizationDetails = async (apiKey) => {
  if (!apiKey) {
    throw new Error("API key is required");
  }

  try {
    const response = await axios.get(
      "https://api.getjaz.com/api/v1/organization",
      {
        headers: {
          "x-jk-api-key": apiKey,
          Accept: "application/json",
        },
      }
    );

    // return {
    //   currencyCode: response.data.data.countryInfo.currencyCode,
    //   currencyName: response.data.data.countryInfo.currencyName,
    //   currencySymbol: response.data.data.countryInfo.currencySymbol,
    //   currencyPrecision: response.data.data.countryInfo.currencyPrecision,
    //   multicurrencyEnabled: response.data.data.multicurrencyEnabled,
    // };

    return {
      currencyCode: response.data.data.countryInfo.currencyCode,
    };
  } catch (error) {
    throw new Error(
      error.response?.data?.error?.errors?.join(", ") ||
      error.response?.data?.message ||
      error.message
    );
  }
};



const organization = { getOrganizationDetails, getOrganizationName }

export default organization