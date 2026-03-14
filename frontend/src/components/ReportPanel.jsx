import { useState } from 'react'
import { generateReport, downloadPDF } from '../services/api'

export const ReportPanel = ({ sessionId }) => {
  const [report, setReport] = useState(null)
  const [loading, setLoading] = useState(false)
  const [downloading, setDownloading] = useState(false)

  const handleGenerate = async () => {
    if (!sessionId) return
    setLoading(true)
    try {
      const data = await generateReport(sessionId)
      setReport(data.report)
    } catch (e) {
      console.error('Report error:', e)
    } finally {
      setLoading(false)
    }
  }

  const handleDownloadPDF = async () => {
    setDownloading(true)
    try {
      await downloadPDF(sessionId)
    } catch (e) {
      console.error('PDF error:', e)
    } finally {
      setDownloading(false)
    }
  }

  if (!sessionId) return null

  return (
    <div className="mt-4">
      {!report ? (
        <button
          onClick={handleGenerate}
          disabled={loading}
          className="w-full py-2.5 px-4 rounded-xl border border-sage-200 text-sage-700 text-sm font-medium hover:bg-sage-50 transition-colors disabled:opacity-50"
        >
          {loading ? 'Generating...' : '📋 Generate wellness report'}
        </button>
      ) : (
        <div className="glass-card p-4 animate-fade-in">
          <p className="text-xs font-medium text-sage-500 uppercase tracking-wide mb-3">
            Wellness Report
          </p>
          <p className="text-sm text-sage-700 mb-3 leading-relaxed">{report.summary}</p>

          {report.recommendations && (
            <div className="mb-3">
              <p className="text-xs font-medium text-sage-600 mb-1.5">Recommendations:</p>
              <ul className="space-y-1">
                {report.recommendations.map((rec, i) => (
                  <li key={i} className="text-xs text-sage-600 flex items-start gap-1.5">
                    <span className="text-sage-400 mt-0.5">›</span>
                    {rec}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {report.follow_up_needed && (
            <div className="bg-warm-50 rounded-lg px-3 py-2 mb-3">
              <p className="text-xs text-warm-700">
                💬 A follow-up with a counsellor is recommended.
              </p>
            </div>
          )}

          <button
            onClick={handleDownloadPDF}
            disabled={downloading}
            className="w-full py-2 px-4 rounded-xl bg-sage-600 text-white text-xs font-medium hover:bg-sage-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {downloading ? 'Preparing PDF...' : '⬇ Download PDF report'}
          </button>
        </div>
      )}
    </div>
  )
}
