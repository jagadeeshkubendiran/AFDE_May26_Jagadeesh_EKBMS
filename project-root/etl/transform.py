import pandas as pd

def transform_article_views(df):
    """
    Extract most viewed articles for dashboard.
    Returns top 50 articles sorted by view_count descending.
    """
    views_df = df[[
        'article_id', 'title', 'category', 'author_name',
        'view_count', 'rating_avg', 'comment_count', 'bookmark_count', 'tags'
    ]].copy()

    views_df = views_df.sort_values('view_count', ascending=False).head(50)
    return views_df


def transform_category_trends(df):
    """
    Monthly category volume trends.
    Groups by month_year and category to produce monthly aggregates.
    """
    category_df = df.groupby(['month_year', 'category']).agg({
        'article_id': 'count',
        'view_count': 'sum',
        'rating_avg': 'mean'
    }).reset_index()

    category_df.columns = ['month_year', 'category', 'article_count', 'total_views', 'avg_rating']

    category_df['avg_views_per_article'] = (
        category_df['total_views'] / category_df['article_count']
    ).round(2)

    return category_df[['month_year', 'category', 'article_count', 'total_views',
                        'avg_views_per_article', 'avg_rating']]


def transform_keyword_stats(df):
    """
    Keyword frequency analysis.
    Explodes tags and search_keywords, counts frequency, joins back avg_views.
    """
    all_keywords = []

    for idx, row in df.iterrows():
        tags = [t.strip() for t in str(row['tags']).split(',') if t.strip()]
        keywords = [k.strip() for k in str(row['search_keywords']).split(',') if k.strip()]
        combined = set(tags + keywords)

        for kw in combined:
            all_keywords.append({
                'keyword': kw,
                'category': row['category'],
                'view_count': row['view_count']
            })

    keywords_df = pd.DataFrame(all_keywords)

    keyword_stats = keywords_df.groupby('keyword').agg({
        'view_count': ['count', 'mean'],
        'category': lambda x: x.mode()[0] if len(x.mode()) > 0 else 'Other'
    }).reset_index()

    keyword_stats.columns = ['keyword', 'frequency', 'avg_views_for_keyword', 'category']

    keyword_stats = keyword_stats.sort_values('frequency', ascending=False).head(30)

    return keyword_stats[['keyword', 'frequency', 'category', 'avg_views_for_keyword']]


def transform_author_activity(df):
    """
    Per-author analytics.
    Groups by author_id and author_name to produce author performance KPIs.
    """
    author_df = df.groupby(['author_id', 'author_name']).agg({
        'article_id': 'count',
        'status': lambda x: (x == 'published').sum(),
        'view_count': 'sum',
        'rating_avg': 'mean',
        'comment_count': 'sum',
        'bookmark_count': 'sum'
    }).reset_index()

    author_df.columns = [
        'author_id', 'author_name', 'total_articles', 'published_count',
        'total_views', 'avg_rating', 'total_comments', 'total_bookmarks'
    ]

    author_df['avg_views_per_article'] = (
        author_df['total_views'] / author_df['total_articles']
    ).round(2)

    return author_df[[
        'author_id', 'author_name', 'total_articles', 'published_count',
        'total_views', 'avg_views_per_article', 'avg_rating', 'total_comments', 'total_bookmarks'
    ]]
