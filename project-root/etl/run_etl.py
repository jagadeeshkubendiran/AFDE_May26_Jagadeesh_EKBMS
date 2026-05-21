import sys
import os
import time
from datetime import datetime

sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))

from etl.extract import extract_articles
from etl.transform import (
    transform_article_views,
    transform_category_trends,
    transform_keyword_stats,
    transform_author_activity
)
from etl.load import (
    get_db,
    clear_analytics_tables,
    load_article_views,
    load_category_trends,
    load_keyword_stats,
    load_author_activity
)


def run_etl():
    start_time = time.time()

    print("=" * 60)
    print("EKBMS ETL Pipeline - Extract, Transform, Load")
    print("=" * 60)

    csv_path = os.path.join(
        os.path.dirname(__file__),
        '..',
        'datasets',
        'articles_dataset.csv'
    )

    db = get_db()

    print("\nSTAGE 1: EXTRACT")
    try:
        df = extract_articles(csv_path)
        print(f"Extracted {len(df)} article records")
    except Exception as e:
        print(f"ERROR in EXTRACT: {e}")
        db.close()
        return

    print("\nSTAGE 2: TRANSFORM")
    try:
        views_df = transform_article_views(df)
        category_df = transform_category_trends(df)
        keyword_df = transform_keyword_stats(df)
        author_df = transform_author_activity(df)

        print(f"Created {len(views_df)} most-viewed articles records")
        print(f"Created {len(category_df)} category trend records")
        print(f"Created {len(keyword_df)} keyword stats records")
        print(f"Created {len(author_df)} author activity records")
    except Exception as e:
        print(f"ERROR in TRANSFORM: {e}")
        db.close()
        return

    print("\nSTAGE 3: LOAD")
    try:
        clear_analytics_tables(db)

        load_article_views(views_df, db)
        print(f"Loaded {len(views_df)} article views records")

        load_category_trends(category_df, db)
        print(f"Loaded {len(category_df)} category trends records")

        load_keyword_stats(keyword_df, db)
        print(f"Loaded {len(keyword_df)} keyword stats records")

        load_author_activity(author_df, db)
        print(f"Loaded {len(author_df)} author activity records")

    except Exception as e:
        print(f"ERROR in LOAD: {e}")
        db.close()
        return
    finally:
        db.close()

    elapsed = time.time() - start_time
    total_records = len(df)

    print("\n" + "=" * 60)
    print("ETL PIPELINE COMPLETED SUCCESSFULLY")
    print(f"Total records processed: {total_records} articles")
    print(f"Execution time: {elapsed:.2f} seconds")
    print("=" * 60)


if __name__ == "__main__":
    run_etl()
