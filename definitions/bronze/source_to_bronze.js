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
  const tableName = `raw_${filename.replace(/\.csv$/i, '')}`;
  const uri = `${targetBucket}/${filename}.csv`;

  operate(tableName, {
    type: 'load',
    hasOutput: false,
    operation: (ctx) => {
      const sql = `
        CREATE OR REPLACE EXTERNAL TABLE \`${ctx.database}.bronze.${tableName}\`
        OPTIONS (
          format='CSV',
          skip_leading_rows=1,
          uris=['${uri}'],
          autodetect=true
        )
      `;

      return ctx.run(sql);
    },
  });
});
