const sourceBucket = 'gs://talk_etl';
const targetBucket = 'gs://my-raw-bucket';

// Replace this list with the actual filenames you want to ingest from the source bucket.
// Each value should be the file name without the .csv extension.
const sourceFiles = [
  'customers',
  'orders',
  'products',
];

sourceFiles.forEach((filename) => {
  const tableName = `raw1_${filename.replace(/\.csv$/i, '')}`;
  const uri = `${targetBucket}/${filename}.csv`;

  operate(tableName)
    .schema("bronze")
    .hasOutput(false)
    .queries((ctx) => `
      CREATE OR REPLACE external TABLE \`${ctx.database()}.bronze.${tableName}\`
      OPTIONS(
    format = 'CSV',
    uris = ['${uri}'],
    skip_leading_rows = 1
  )
    `);
});
