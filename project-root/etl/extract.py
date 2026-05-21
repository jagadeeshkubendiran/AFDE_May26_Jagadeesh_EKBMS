import pandas as pd
import os

def extract_articles(csv_path):
    """
    Extract articles from CSV file with schema validation
    """
    if not os.path.exists(csv_path):
        raise FileNotFoundError(f"Dataset not found at {csv_path}")

    df = pd.read_csv(csv_path)

    required_columns = [
        'article_id', 'title', 'category', 'tags', 'author_name', 'author_id',
        'status', 'view_count', 'rating_avg', 'comment_count', 'created_date',
        'published_date', 'month_year', 'search_keywords', 'bookmark_count'
    ]

    missing = set(required_columns) - set(df.columns)
    if missing:
        raise ValueError(f"Missing columns in dataset: {missing}")

    df['created_date'] = pd.to_datetime(df['created_date'])
    df['published_date'] = pd.to_datetime(df['published_date'])
    df = df.map(lambda x: x.strip() if isinstance(x, str) else x)

    return df
