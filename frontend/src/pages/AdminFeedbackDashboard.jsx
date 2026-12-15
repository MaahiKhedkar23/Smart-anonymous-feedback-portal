import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { AlertTriangle, Brain, MessageSquare, RefreshCw, ShieldAlert } from "lucide-react";
import { Button } from "../components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../components/ui/card";

const API_BASE = process.env.REACT_APP_API_BASE || "http://localhost:8000/api";
const SENTIMENTS = ["Positive", "Constructive", "Neutral", "Urgent"];

function getCategory(record) {
  return typeof record.category === "string" && record.category.trim()
    ? record.category.trim()
    : "Uncategorized";
}

function getAiTags(record) {
  return Array.isArray(record.ai_tags) ? record.ai_tags : [];
}

function formatDate(value) {
  if (!value) return "Date unavailable";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Date unavailable" : date.toLocaleString();
}

export default function AdminFeedbackDashboard() {
  const [adminKey, setAdminKey] = useState("");
  const [records, setRecords] = useState([]);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [tagFilter, setTagFilter] = useState("all");
  const [sentimentFilter, setSentimentFilter] = useState("all");
  const [flaggedFilter, setFlaggedFilter] = useState("all");

  const categories = useMemo(
    () => [...new Set(records.map(getCategory))].sort((a, b) => a.localeCompare(b)),
    [records],
  );
  const aiTags = useMemo(
    () => [...new Set(records.flatMap(getAiTags))].sort((a, b) => a.localeCompare(b)),
    [records],
  );

  const filteredRecords = useMemo(
    () => records.filter((record) => {
      const categoryMatch = categoryFilter === "all" || getCategory(record) === categoryFilter;
      const tagMatch = tagFilter === "all" || getAiTags(record).includes(tagFilter);
      const sentimentMatch = sentimentFilter === "all" || record.sentiment === sentimentFilter;
      const flaggedMatch = flaggedFilter === "all"
        || String(Boolean(record.is_flagged)) === flaggedFilter;
      return categoryMatch && tagMatch && sentimentMatch && flaggedMatch;
    }),
    [records, categoryFilter, tagFilter, sentimentFilter, flaggedFilter],
  );

  const ratings = records
    .map((record) => Number(record.rating))
    .filter((rating) => Number.isFinite(rating) && rating >= 1 && rating <= 5);
  const averageRating = ratings.length
    ? (ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length).toFixed(1)
    : "—";
  const urgentOrFlaggedCount = records.filter(
    (record) => record.sentiment === "Urgent" || record.is_flagged,
  ).length;

  const loadFeedback = async (event) => {
    event.preventDefault();
    if (!adminKey.trim()) {
      setError("Enter the admin API key to load feedback.");
      return;
    }

    setLoading(true);
    setError("");
    try {
      const response = await fetch(`${API_BASE}/feedback`, {
        headers: { "X-Admin-API-Key": adminKey },
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.detail || "Unable to load feedback.");
      }
      if (!Array.isArray(result)) {
        throw new Error("The server returned an unexpected feedback response.");
      }
      setRecords(result);
      setHasLoaded(true);
    } catch (loadError) {
      setError(loadError.message || "Unable to load feedback.");
      setHasLoaded(false);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 text-slate-900 sm:px-6">
      <div className="mx-auto max-w-7xl">
        <Link to="/dashboard" className="text-sm text-blue-700 hover:underline">
          ← Dashboard
        </Link>

        <header className="mb-7 mt-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="flex items-center gap-2 text-blue-700">
              <Brain aria-hidden="true" />
              <span className="font-semibold">FeedbackAI Admin</span>
            </div>
            <h1 className="mt-2 text-3xl font-bold sm:text-4xl">Feedback triage</h1>
            <p className="mt-2 text-slate-600">Review submissions and filter by AI topic, sentiment, or flag.</p>
          </div>
          {hasLoaded && (
            <Button
              type="button"
              variant="outline"
              onClick={loadFeedback}
              disabled={loading}
              className="border-slate-300 bg-white"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} aria-hidden="true" />
              Refresh
            </Button>
          )}
        </header>

        <form onSubmit={loadFeedback} className="mb-7 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <label htmlFor="admin-api-key" className="mb-2 block text-sm font-medium">
            Admin API key
          </label>
          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              id="admin-api-key"
              type="password"
              autoComplete="off"
              value={adminKey}
              onChange={(event) => setAdminKey(event.target.value)}
              placeholder="Enter ADMIN_API_KEY"
              className="min-w-0 flex-1 rounded-md border border-slate-300 px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
            />
            <Button type="submit" disabled={loading} className="bg-blue-600 hover:bg-blue-700">
              {loading ? "Loading…" : "Load feedback"}
            </Button>
          </div>
          <p className="mt-2 text-xs text-slate-500">
            The key is held only in this page's memory, sent in the API request header, and is not saved to localStorage.
          </p>
        </form>

        {error && (
          <div role="alert" className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            {error}
          </div>
        )}

        {hasLoaded && (
          <>
            <section aria-label="Feedback summary" className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <Card className="border-slate-200 shadow-sm">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-slate-600">Total submissions</CardTitle>
                  <MessageSquare className="h-5 w-5 text-blue-600" aria-hidden="true" />
                </CardHeader>
                <CardContent><div className="text-3xl font-bold">{records.length}</div></CardContent>
              </Card>
              <Card className="border-slate-200 shadow-sm">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-slate-600">Average rating</CardTitle>
                  <Brain className="h-5 w-5 text-emerald-600" aria-hidden="true" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{averageRating}<span className="ml-1 text-base font-normal text-slate-500">/ 5</span></div>
                  <CardDescription className="mt-1">Across {ratings.length} rated submissions</CardDescription>
                </CardContent>
              </Card>
              <Card className="border-slate-200 shadow-sm">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-slate-600">Urgent or flagged</CardTitle>
                  <ShieldAlert className="h-5 w-5 text-amber-600" aria-hidden="true" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{urgentOrFlaggedCount}</div>
                  <CardDescription className="mt-1">Urgent sentiment or moderation flag</CardDescription>
                </CardContent>
              </Card>
            </section>

            <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="mb-5 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                <div>
                  <h2 className="text-xl font-semibold">Submissions</h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Category options are derived from the feedback topic tags.
                  </p>
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <label className="text-sm font-medium">
                    Category
                    <select
                      value={categoryFilter}
                      onChange={(event) => setCategoryFilter(event.target.value)}
                      className="mt-1 block w-full rounded-md border border-slate-300 bg-white px-3 py-2 font-normal"
                    >
                      <option value="all">All categories</option>
                      {categories.map((category) => <option key={category} value={category}>{category}</option>)}
                    </select>
                  </label>
                  <label className="text-sm font-medium">
                    AI topic tag
                    <select
                      value={tagFilter}
                      onChange={(event) => setTagFilter(event.target.value)}
                      className="mt-1 block w-full rounded-md border border-slate-300 bg-white px-3 py-2 font-normal"
                    >
                      <option value="all">All AI tags</option>
                      {aiTags.map((tag) => <option key={tag} value={tag}>{tag}</option>)}
                    </select>
                  </label>
                  <label className="text-sm font-medium">
                    Sentiment
                    <select
                      value={sentimentFilter}
                      onChange={(event) => setSentimentFilter(event.target.value)}
                      className="mt-1 block w-full rounded-md border border-slate-300 bg-white px-3 py-2 font-normal"
                    >
                      <option value="all">All sentiments</option>
                      {SENTIMENTS.map((sentiment) => <option key={sentiment} value={sentiment}>{sentiment}</option>)}
                    </select>
                  </label>
                  <label className="text-sm font-medium">
                    Flagged
                    <select
                      value={flaggedFilter}
                      onChange={(event) => setFlaggedFilter(event.target.value)}
                      className="mt-1 block w-full rounded-md border border-slate-300 bg-white px-3 py-2 font-normal"
                    >
                      <option value="all">All submissions</option>
                      <option value="true">Flagged only</option>
                      <option value="false">Not flagged</option>
                    </select>
                  </label>
                </div>
              </div>

              {filteredRecords.length ? (
                <div className="space-y-4">
                  {filteredRecords.map((record) => (
                    <article key={record.id} className="rounded-lg border border-slate-200 p-4">
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                        <div className="min-w-0">
                          <p className="whitespace-pre-wrap break-words text-slate-800">{record.text}</p>
                          <div className="mt-3 flex flex-wrap gap-2">
                            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                              {record.sentiment || "Unclassified"}
                            </span>
                            {record.is_flagged && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2.5 py-1 text-xs font-medium text-red-800">
                                <AlertTriangle className="h-3 w-3" aria-hidden="true" /> Flagged
                              </span>
                            )}
                            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs text-slate-700">
                              Category: {getCategory(record)}
                            </span>
                            {getAiTags(record).map((tag) => (
                              <span key={tag} className="rounded-full bg-blue-50 px-2.5 py-1 text-xs text-blue-800">{tag}</span>
                            ))}
                          </div>
                        </div>
                        <div className="shrink-0 text-sm text-slate-500 sm:text-right">
                          <div>{record.rating ? `${record.rating} / 5` : "No rating"}</div>
                          <time dateTime={record.created_at}>{formatDate(record.created_at)}</time>
                        </div>
                      </div>
                      {record.admin_response && (
                        <div className="mt-4 rounded-md bg-emerald-50 p-3 text-sm text-emerald-900">
                          <span className="font-semibold">Admin response: </span>{record.admin_response}
                        </div>
                      )}
                    </article>
                  ))}
                </div>
              ) : (
                <div className="rounded-lg border border-dashed border-slate-300 py-12 text-center text-slate-500">
                  {records.length ? "No feedback matches these filters." : "No feedback submissions yet."}
                </div>
              )}
              <p className="mt-4 text-right text-sm text-slate-500">
                Showing {filteredRecords.length} of {records.length} submissions
              </p>
            </section>
          </>
        )}
      </div>
    </main>
  );
}
