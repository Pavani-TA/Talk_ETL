import os
import re
from google.cloud import dataplex_v1

# -------------------------------------------------------------------
# Configuration
# -------------------------------------------------------------------
PROJECT_ID = "gcp-accelerator-380712"
LOCATION = "us-central1"
ENTRY_GROUP = "@bigquery"  # Default entry group for BigQuery assets in Dataplex

# Map your BigQuery table names to their corresponding .sqlx file paths
TABLE_SQLX_MAP = {
    "dim_customers": "definitions/dim_customers.sqlx",
    "fct_orders": "definitions/fct_orders.sqlx"
}

def get_dataplex_aspects(dataset_id: str, table_id: str) -> list[str]:
    """
    Queries Dataplex Knowledge Catalog API to retrieve all Aspect IDs
    attached to a specific BigQuery table entry.
    """
    client = dataplex_v1.CatalogServiceClient()
    
    # Dataplex entry name format for BigQuery tables
    entry_name = (
        f"projects/{PROJECT_ID}/locations/{LOCATION}/entryGroups/{ENTRY_GROUP}/"
        f"entries/bigquery.googleapis.com/projects/{PROJECT_ID}/datasets/{dataset_id}/tables/{table_id}"
    )
    
    aspect_tags = []
    try:
        entry = client.get_entry(name=entry_name, view=dataplex_v1.EntryView.FULL)
        
        # Extract Aspect names attached to the table
        for aspect_key, aspect_val in entry.aspects.items():
            # Extract clean aspect ID from the full type path
            # e.g., 'projects/.../aspectTypes/pii_aspect' -> 'pii_aspect'
            aspect_type = aspect_val.type_
            clean_aspect_name = aspect_type.split("/")[-1].lower()
            aspect_tags.append(clean_aspect_name)
            
        print(f" Found Aspects for {table_id}: {aspect_tags}")
    except Exception as e:
        print(f"⚠️ Could not fetch Aspects for {table_id} from Dataplex: {e}")
        
    return aspect_tags

def update_sqlx_tags(file_path: str, new_tags: list[str]):
    """
    Injects or replaces the `tags: [...]` array inside a Dataform .sqlx config block.
    """
    if not os.path.exists(file_path):
        print(f"❌ File not found: {file_path}")
        return

    with open(file_path, "r", encoding="utf-8") as f:
        content = f.read()

    # Format tags for Dataform config e.g., tags: ["pii_aspect", "data_quality"]
    tags_formatted = ", ".join([f'"{t}"' for t in set(new_tags)])
    tags_line = f'  tags: [{tags_formatted}]'

    # Case A: `tags:` already exists inside the config block -> Replace it
    if re.search(r"tags\s*:\s*\[.*?\]", content):
        updated_content = re.sub(r"tags\s*:\s*\[.*?\]", f"tags: [{tags_formatted}]", content)
    # Case B: No `tags:` exists -> Add it right after `config {`
    else:
        updated_content = re.sub(r"config\s*\{", f"config {{\n{tags_line},", content)

    with open(file_path, "w", encoding="utf-8") as f:
        f.write(updated_content)

    print(f" Updated {file_path} with tags: [{tags_formatted}]")

def main():
    dataset_id = "dataform"  # Your target BigQuery dataset name
    
    print("🚀 Starting Dataplex Aspects -> Dataform Tags Sync...")
    for table_name, sqlx_path in TABLE_SQLX_MAP.items():
        aspect_tags = get_dataplex_aspects(dataset_id, table_name)
        if aspect_tags:
            update_sqlx_tags(sqlx_path, aspect_tags)
    print(" Sync completed successfully!")

if __name__ == "__main__":
    main()