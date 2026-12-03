SELECT
    c.id,
    c.user_id,
    c.name,
    c.description_text,
    c.is_open,
    c.default_mode,
    c.created_at,
    c.updated_at,
    COALESCE(u.username, '') as author_name,
    u.icon_url as author_icon_url,
    u.is_official as is_official,
    COALESCE(cs.favorite_count, 0)::bigint as favorite_count,
    COALESCE(cs.question_count, 0)::bigint as question_count,
    COALESCE(sm.difficulty_level, 3::smallint)::smallint as difficulty_level,
    COALESCE(sm.tags, '{}'::text[]) as tags,
    false as is_favorited,
    NULL::bigint as user_rank
FROM collections c
JOIN collection_set_collections csc ON c.id = csc.collection_id
JOIN users u ON u.id = c.user_id
LEFT JOIN collection_stats cs ON cs.collection_id = c.id
LEFT JOIN collection_search_metadata sm ON sm.collection_id = c.id
WHERE csc.collection_set_id = $1
ORDER BY csc.display_order ASC, csc.created_at ASC, c.id ASC;
