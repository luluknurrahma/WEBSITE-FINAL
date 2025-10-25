// Query builders for the backend API
export function lokasiQuery() {
  return {
    text: `SELECT DISTINCT station_name FROM public.data_observasi ORDER BY station_name`,
    values: []
  };
}

export function buildObservasiQuery({ lokasi, start, end, limit = 200 } = {}) {
  let text = `SELECT station_name, "MESSAGEDATE", water_sea_level FROM public.data_observasi WHERE 1=1`;
  const values = [];

  if (lokasi) {
    values.push(lokasi);
    text += ` AND station_name = $${values.length}`;
  }
  if (start) {
    values.push(start);
    text += ` AND "MESSAGEDATE" >= $${values.length}`;
  }
  if (end) {
    values.push(end);
    text += ` AND "MESSAGEDATE" <= $${values.length}`;
  }

  text += ` ORDER BY "MESSAGEDATE" ASC LIMIT ${limit}`;

  return { text, values };
}

// export function buildPrediksiQuery({ lokasi, start, end, limit = 200 } = {}) {
//   let text = `
//     SELECT 
//       source_file,
//       pred_time,
//       "Estimated"
//     FROM public.data_prediksi 
//     WHERE 1=1
//   `;
//   const values = [];

//   if (lokasi) {
//     values.push(`%${lokasi.toLowerCase()}%`);
//     text += ` AND LOWER(source_file) LIKE $${values.length}`;
//   }
//   if (start) {
//     values.push(start);
//     text += ` AND pred_time >= $${values.length}`;
//   }
//   if (end) {
//     values.push(end);
//     text += ` AND pred_time <= $${values.length}`;
//   }

//   text += ` ORDER BY pred_time ASC LIMIT ${limit}`;

//   console.log('Debug - Query:', { text, values });

//   return { text, values };
// }

// export function buildPrediksiQuery({ lokasi, start, end, limit = 400 } = {}) {
//   let text = `
//     SELECT 
//       source_file AS station_name,
//       pred_time AS "MESSAGEDATE",
//       "Estimated" AS water_sea_level
//     FROM public.data_prediksi
//     WHERE 1=1
//   `;
//   const values = [];

//   if (lokasi) {
//     values.push(`%${lokasi.toLowerCase()}%`);
//     text += ` AND LOWER(source_file) LIKE $${values.length}`;
//   }

//   // ✅ Convert '1/1/2025 0:00' → timestamp using to_timestamp + flexible FM format
//   // ✅ Compare with SQL timestamp parameters
//   if (start) {
//     values.push(start);
//     text += ` AND to_timestamp(pred_time, 'FMMM/FMDD/YYYY FMHH24:MI') >= $${values.length}::timestamp`;
//   }

//   if (end) {
//     values.push(end);
//     text += ` AND to_timestamp(pred_time, 'FMMM/FMDD/YYYY FMHH24:MI') <= $${values.length}::timestamp`;
//   }

//   text += ` ORDER BY to_timestamp(pred_time, 'FMMM/FMDD/YYYY FMHH24:MI') ASC LIMIT ${limit}`;

//   console.log("Debug - Query:", { text, values });
//   return { text, values };
// }
// export function buildPrediksiQuery({ lokasi, start, end, limit = 400 } = {}) {
//   let text = `
//     SELECT 
//       source_file AS station_name,
//       pred_time AS "MESSAGEDATE",
//       "Estimated" AS water_sea_level
//     FROM public.data_prediksi
//     WHERE 1=1
//   `;
//   const values = [];

//   // filter lokasi (case-insensitive)
//   if (lokasi) {
//     values.push(`%${lokasi.toLowerCase()}%`);
//     text += ` AND LOWER(source_file) LIKE $${values.length}`;
//   }

//   // ✅ use correct format: 'FMMM/FMDD/YYYY FMHH24:MI'
//   if (start) {
//   values.push(start);
//   text += ` AND to_timestamp(pred_time, 'FMMM/FMDD/YYYY FMHH24:MI') >= $${values.length}::timestamp`;
// }

// if (end) {
//   values.push(end);
//   text += ` AND to_timestamp(pred_time, 'FMMM/FMDD/YYYY FMHH24:MI') <= $${values.length}::timestamp`;
// }

// text += ` ORDER BY to_timestamp(pred_time, 'FMMM/FMDD/YYYY FMHH24:MI') ASC LIMIT ${limit}`;


//   console.log("Debug - Query:", { text, values });
//   return { text, values };
// }

export function buildPrediksiQuery({ lokasi, start, end, limit = 200 } = {}) {
  let text = `
    SELECT 
      UPPER(
        REGEXP_REPLACE(source_file, '^.*_(maws_)?([a-zA-Z]+)_.+$', '\\2')
      ) AS station_name,
      TO_CHAR(
        -- try parsing common formats
        CASE 
          WHEN pred_time ~ '^[0-9]{1,2}/[0-9]{1,2}/[0-9]{4} ' THEN TO_TIMESTAMP(pred_time, 'MM/DD/YYYY HH24:MI')
          ELSE pred_time::timestamp
        END,
        'YYYY-MM-DD HH24:MI:SS'
      ) AS "MESSAGEDATE",
      "Estimated" AS water_sea_level
    FROM public.data_prediksi
    WHERE 1=1
  `;

  const values = [];

  if (lokasi) {
    values.push(`%${lokasi.toUpperCase()}%`);
    text += ` AND UPPER(source_file) LIKE $${values.length}`;
  }

  if (start) {
    values.push(start);
    text += ` AND 
      CASE 
        WHEN pred_time ~ '^[0-9]{1,2}/[0-9]{1,2}/[0-9]{4} ' THEN TO_TIMESTAMP(pred_time, 'MM/DD/YYYY HH24:MI')
        ELSE pred_time::timestamp
      END >= $${values.length}::timestamp`;
  }

  if (end) {
    values.push(end);
    text += ` AND 
      CASE 
        WHEN pred_time ~ '^[0-9]{1,2}/[0-9]{1,2}/[0-9]{4} ' THEN TO_TIMESTAMP(pred_time, 'MM/DD/YYYY HH24:MI')
        ELSE pred_time::timestamp
      END <= $${values.length}::timestamp`;
  }

  text += `
    ORDER BY 
      CASE 
        WHEN pred_time ~ '^[0-9]{1,2}/[0-9]{1,2}/[0-9]{4} ' THEN TO_TIMESTAMP(pred_time, 'MM/DD/YYYY HH24:MI')
        ELSE pred_time::timestamp
      END ASC
    LIMIT ${limit}
  `;

  return { text, values };
}
