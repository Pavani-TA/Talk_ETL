/**
 * Dynamically builds an assertion for PII columns.
 * @param {string} relationRef - The compiled ref object from Dataform
 * @param {string} tableName   - Plain string table name e.g. "dim_customers"
 * @param {string} datasetName - BigQuery dataset name e.g. "dataform"
 */
function buildAssertionForPII(relationRef, tableName, datasetName) {
  return `
    SELECT *
    FROM ${relationRef}
    WHERE 
      EXISTS (
        SELECT 1 
        FROM \`${datasetName}.INFORMATION_SCHEMA.COLUMN_FIELD_PATHS\` cfp,
        UNNEST(cfp.policy_tags) AS tag
        WHERE cfp.table_name = '${tableName}'
          AND tag LIKE '%pii%'
      )
      AND (
        email IS NULL OR email NOT LIKE '%@%.%'
      )
  `;
}

module.exports = { buildAssertionForPII };


/**
 * Dynamically builds an assertion query by joining Dataform tables 
 * with Dataplex Aspect Template entries from Knowledge Catalog.
 * 
 * @param {string} relationRef - The Dataform ref object
 * @param {string} tableName   - Table name e.g. "dim_customers"
 * @param {string} region      - GCP region e.g. "region-us"
 * @param {string} aspectName  - The Aspect Template ID e.g. "pii_aspect"
 */
// function buildAssertionForDataplexAspect(relationRef, tableName, region, aspectName) {
//   return `
//     SELECT *
//     FROM ${relationRef}
//     WHERE 
//       -- Check if the column has a specific Dataplex Aspect attached in Knowledge Catalog
//       EXISTS (
//         SELECT 1 
//         FROM \`${region}.INFORMATION_SCHEMA.DATA_CATALOG_ASPECTS\` aspect
//         WHERE aspect.entry_target_system = 'BIGQUERY'
//           AND aspect.table_name = '${tableName}'
//           AND aspect.aspect_type_id LIKE '%${aspectName}%'
//       )
//       -- Execute quality condition on the tagged asset
//       AND (
//         email IS NULL OR email NOT LIKE '%@%.%'
//       )
//   `;
// }

// module.exports = { buildAssertionForDataplexAspect };