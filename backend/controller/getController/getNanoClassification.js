// import axios from "axios";

// const getNanoClassifiers = async (apiKey) => {
//   let allNanoClassifiers = [];
//   let offset = 0;
//   const limit = 100;

//   while (true) {
//     const response = await axios.get(
//       "https://api.getjaz.com/api/v1/nano-classifiers",
//       {
//         params: {
//           limit,
//           offset,
//         },
//         headers: {
//           Accept: "application/json",
//           "x-jk-api-key": apiKey,
//         },
//       }
//     );

//     const records = response.data?.data || [];

//     console.log("records.length", records.length);

//     allNanoClassifiers.push(...records);

//     console.log(
//       `Fetched ${records.length} records at offset ${offset}`
//     );

//     if (records.length < limit) {
//       break;
//     }

//     offset += 1;
//   }

//   return allNanoClassifiers;
// };

// export default getNanoClassifiers; 


import axios from "axios";

const getNanoClassifiers = async (apiKey) => {
  let allNanoClassifiers = [];
  let offset = 0;
  const limit = 100;

  while (true) {
    const response = await axios.get(
      "https://api.getjaz.com/api/v1/nano-classifiers",
      {
        params: {
          limit,
          offset,
        },
        headers: {
          Accept: "application/json",
          "x-jk-api-key": apiKey,
        },
      }
    );

    // 👇 Complete API Response
    // console.log(
    //   "Complete Response:\n",
    //   JSON.stringify(response.data, null, 2)
    // );

    const records = response.data?.data || [];

    allNanoClassifiers.push(...records);

    console.log(`Fetched ${records.length} records at offset ${offset}`);

    if (records.length < limit) {
      break;
    }

    offset++;
  }


  return allNanoClassifiers;
};

export default getNanoClassifiers;