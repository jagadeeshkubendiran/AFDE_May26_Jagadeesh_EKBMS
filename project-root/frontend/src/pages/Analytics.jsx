import { useEffect, useState } from 'react'
import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer, Cell
} from 'recharts'
import {
  getAnalyticsMostViewed,
  getAnalyticsCategoryTrends,
  getAnalyticsKeywordStats,
  getAnalyticsAuthorActivity
} from '../services/api'
import { useAuth } from '../context/AuthContext'

const CHART_COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4', '#ec4899']

export default function Analytics() {
  const { user } = useAuth()
  const [mostViewed, setMostViewed] = useState([])
  const [categoryTrends, setCategoryTrends] = useState([])
  const [keywordStats, setKeywordStats] = useState([])
  const [authorActivity, setAuthorActivity] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    setLoading(true)
    setError(null)
    Promise.all([
      getAnalyticsMostViewed(),
      getAnalyticsCategoryTrends(),
      getAnalyticsKeywordStats(),
      getAnalyticsAuthorActivity()
    ])
      .then(([mv, ct, ks, aa]) => {
        setMostViewed(mv.data || [])
        setCategoryTrends(ct.data || [])
        setKeywordStats(ks.data || [])
        setAuthorActivity(aa.data || [])
      })
      .catch(err => {
        console.error(err)
        setError('Failed to load analytics data')
      })
      .finally(() => setLoading(false))
  }, [])

  if (!user || !['admin', 'reviewer'].includes(user.role)) {
    return (
      <div style={{ padding: 40, textAlign: 'center', color: '#ef4444' }}>
        Access Denied: Only Admin and Reviewers can view analytics.
      </div>
    )
  }

  if (loading) {
    return (
      <div style={{ padding: 40, textAlign: 'center', color: '#6b7280' }}>
        Loading analytics data...
      </div>
    )
  }

  if (error) {
    return (
      <div style={{ padding: 40, textAlign: 'center', color: '#ef4444' }}>
        {error}
      </div>
    )
  }

  // Transform category trends for multi-line chart
  const categoryChartData = (() => {
    const byMonth = {}
    categoryTrends.forEach(row => {
      if (!byMonth[row.month_year]) {
        byMonth[row.month_year] = { month_year: row.month_year }
      }
      byMonth[row.month_year][row.category] = row.article_count
    })
    return Object.values(byMonth).sort((a, b) => a.month_year.localeCompare(b.month_year))
  })()

  const uniqueCategories = [...new Set(categoryTrends.map(d => d.category))]

  // Transform keyword data for top 20
  const keywordChartData = keywordStats.slice(0, 20)

  // Transform author data for chart (limit to top 8 by total views)
  const authorChartData = authorActivity.slice(0, 8)

  const cardStyle = {
    background: '#fff',
    borderRadius: 10,
    padding: 22,
    boxShadow: '0 1px 4px rgba(0,0,0,0.08)',
    marginBottom: 22
  }

  return (
    <div>
      <h2 style={{ margin: '0 0 6px', color: '#1a1f36' }}>ETL Analytics Dashboard</h2>
      <p style={{ margin: '0 0 24px', color: '#6b7280', fontSize: 14 }}>
        Data sourced from Pandas ETL pipeline — Real-time article analytics and KPIs
      </p>

      {/* Section 1: Most Viewed Articles */}
      <div style={cardStyle}>
        <h3 style={{ margin: '0 0 14px', fontSize: 14, color: '#1a1f36' }}>
          Top 20 Most Viewed Articles
        </h3>
        {mostViewed.length === 0 ? (
          <div style={{ color: '#9ca3af', textAlign: 'center', padding: 30 }}>No data</div>
        ) : (
          <ResponsiveContainer width="100%" height={350}>
            <BarChart
              data={mostViewed}
              layout="vertical"
              margin={{ left: 200, right: 20, top: 5, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis type="number" />
              <YAxis dataKey="title" type="category" width={190} tick={{ fontSize: 10 }} />
              <Tooltip />
              <Bar dataKey="view_count" fill="#3b82f6" />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Section 2: Category Volume Trends */}
      <div style={cardStyle}>
        <h3 style={{ margin: '0 0 14px', fontSize: 14, color: '#1a1f36' }}>
          Category Volume Trends (Monthly)
        </h3>
        {categoryChartData.length === 0 ? (
          <div style={{ color: '#9ca3af', textAlign: 'center', padding: 30 }}>No data</div>
        ) : (
          <ResponsiveContainer width="100%" height={350}>
            <LineChart data={categoryChartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="month_year" />
              <YAxis />
              <Tooltip />
              <Legend />
              {uniqueCategories.map((cat, idx) => (
                <Line
                  key={cat}
                  type="monotone"
                  dataKey={cat}
                  stroke={CHART_COLORS[idx % CHART_COLORS.length]}
                  dot={{ r: 4 }}
                  activeDot={{ r: 6 }}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Section 3: Top Keywords */}
      <div style={cardStyle}>
        <h3 style={{ margin: '0 0 14px', fontSize: 14, color: '#1a1f36' }}>
          Top Keywords by Frequency
        </h3>
        {keywordChartData.length === 0 ? (
          <div style={{ color: '#9ca3af', textAlign: 'center', padding: 30 }}>No data</div>
        ) : (
          <ResponsiveContainer width="100%" height={350}>
            <BarChart data={keywordChartData} margin={{ bottom: 80 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis
                dataKey="keyword"
                angle={-45}
                textAnchor="end"
                height={120}
                tick={{ fontSize: 10 }}
              />
              <YAxis />
              <Tooltip />
              <Bar dataKey="frequency" fill="#10b981" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Section 4: Author Activity */}
      <div style={cardStyle}>
        <h3 style={{ margin: '0 0 14px', fontSize: 14, color: '#1a1f36' }}>
          Author Performance (by Views)
        </h3>
        {authorChartData.length === 0 ? (
          <div style={{ color: '#9ca3af', textAlign: 'center', padding: 30 }}>No data</div>
        ) : (
          <>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart
                data={authorChartData}
                layout="vertical"
                margin={{ left: 150, right: 20, top: 5, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis type="number" />
                <YAxis dataKey="author_name" type="category" width={140} tick={{ fontSize: 10 }} />
                <Tooltip />
                <Bar dataKey="total_views" fill="#f59e0b" />
              </BarChart>
            </ResponsiveContainer>

            <h4 style={{ margin: '20px 0 10px', fontSize: 12, color: '#1a1f36', fontWeight: 600 }}>
              Detailed Metrics
            </h4>
            <div style={{ overflowX: 'auto' }}>
              <table
                style={{
                  width: '100%',
                  borderCollapse: 'collapse',
                  fontSize: 13,
                  color: '#374151'
                }}
              >
                <thead>
                  <tr style={{ borderBottom: '2px solid #e5e7eb', backgroundColor: '#f9fafb' }}>
                    <th style={{ padding: 10, textAlign: 'left', fontWeight: 600 }}>Author</th>
                    <th style={{ padding: 10, textAlign: 'center', fontWeight: 600 }}>Articles</th>
                    <th style={{ padding: 10, textAlign: 'center', fontWeight: 600 }}>Published</th>
                    <th style={{ padding: 10, textAlign: 'center', fontWeight: 600 }}>Total Views</th>
                    <th style={{ padding: 10, textAlign: 'center', fontWeight: 600 }}>Avg Views</th>
                    <th style={{ padding: 10, textAlign: 'center', fontWeight: 600 }}>Avg Rating</th>
                    <th style={{ padding: 10, textAlign: 'center', fontWeight: 600 }}>Comments</th>
                  </tr>
                </thead>
                <tbody>
                  {authorChartData.map((author, idx) => (
                    <tr
                      key={idx}
                      style={{
                        borderBottom: '1px solid #f3f4f6',
                        backgroundColor: idx % 2 === 0 ? '#fafafa' : '#fff'
                      }}
                    >
                      <td style={{ padding: 10 }}><strong>{author.author_name}</strong></td>
                      <td style={{ padding: 10, textAlign: 'center' }}>{author.total_articles}</td>
                      <td style={{ padding: 10, textAlign: 'center' }}>{author.published_count}</td>
                      <td style={{ padding: 10, textAlign: 'center' }}>{author.total_views}</td>
                      <td style={{ padding: 10, textAlign: 'center' }}>
                        {author.avg_views_per_article ? author.avg_views_per_article.toFixed(1) : 'N/A'}
                      </td>
                      <td style={{ padding: 10, textAlign: 'center' }}>
                        {author.avg_rating ? author.avg_rating.toFixed(1) : 'N/A'}/5
                      </td>
                      <td style={{ padding: 10, textAlign: 'center' }}>{author.total_comments}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
