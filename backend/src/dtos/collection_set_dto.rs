use serde::Deserialize;
use uuid::Uuid;

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CreateCollectionSetRequest {
    pub name: String,
    pub description_text: Option<String>,
    pub is_open: bool,
}

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct UpdateCollectionSetRequest {
    pub name: String,
    pub description_text: Option<String>,
    pub is_open: bool,
}

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct AddCollectionToSetRequest {
    pub collection_id: Uuid,
    pub display_order: i32,
}

#[derive(Debug, serde::Serialize)]
#[serde(rename_all = "camelCase")]
pub struct CollectionSetResponse {
    pub set: crate::models::collection::CollectionSet,
    pub collections: Vec<CollectionSetCollectionResponse>,
}

#[derive(Debug, serde::Serialize, sqlx::FromRow)]
#[serde(rename_all = "camelCase")]
pub struct CollectionSetCollectionResponse {
    pub id: Uuid,
    pub user_id: Uuid,
    pub name: String,
    pub description_text: Option<String>,
    pub is_open: bool,
    pub default_mode: String,
    pub created_at: chrono::DateTime<chrono::Utc>,
    pub updated_at: chrono::DateTime<chrono::Utc>,
    pub author_name: Option<String>,
    pub author_icon_url: Option<String>,
    pub is_official: bool,
    pub favorite_count: Option<i64>,
    pub question_count: Option<i64>,
    pub difficulty_level: i16,
    pub tags: Vec<String>,
    pub is_favorited: bool,
    pub user_rank: Option<i64>,
}
