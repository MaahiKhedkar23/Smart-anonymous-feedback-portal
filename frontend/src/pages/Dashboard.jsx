import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Brain, Plus, FileText, TrendingUp, Users, Download, BarChart3 } from 'lucide-react';
import { mockForms, mockInsights } from '../mock';
import { toast } from 'sonner';

const Dashboard = () => {
  const navigate = useNavigate();
  const [forms] = useState(mockForms);

  const handleExportCSV = () => {
    toast.success('Exporting data to CSV...');
    // Mock CSV export
    setTimeout(() => {
      toast.success('CSV downloaded successfully!');
    }, 1000);
  };

  const handleExportPDF = () => {
    toast.success('Generating PDF report...');
    // Mock PDF export
    setTimeout(() => {
      toast.success('PDF downloaded successfully!');
    }, 1000);
  };

  const totalResponses = forms.reduce((sum, form) => sum + form.responses, 0);

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Navbar */}
      <nav className="fixed top-0 w-full bg-white/80 backdrop-blur-md border-b border-slate-200 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Brain className="w-8 h-8 text-blue-600" />
            <span className="text-xl font-bold text-slate-900">FeedbackAI</span>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" onClick={() => navigate('/admin/feedback')}>
              Feedback Triage
            </Button>
            <Button onClick={() => navigate('/create')} className="bg-blue-600 hover:bg-blue-700">
              <Plus className="w-4 h-4 mr-2" />
              New Form
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                localStorage.removeItem('user');
                navigate('/');
              }}
            >
              Logout
            </Button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="pt-24 pb-16 px-6">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-slate-900 mb-2">Dashboard</h1>
            <p className="text-lg text-slate-600">Manage your feedback forms and view insights</p>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <Card className="border-slate-200 shadow-md">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-slate-600">Total Forms</CardTitle>
                <FileText className="w-5 h-5 text-blue-600" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-slate-900">{forms.length}</div>
              </CardContent>
            </Card>
            <Card className="border-slate-200 shadow-md">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-slate-600">Total Responses</CardTitle>
                <Users className="w-5 h-5 text-green-600" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-slate-900">{totalResponses}</div>
              </CardContent>
            </Card>
            <Card className="border-slate-200 shadow-md">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-slate-600">Avg Response Rate</CardTitle>
                <TrendingUp className="w-5 h-5 text-amber-600" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-slate-900">78%</div>
              </CardContent>
            </Card>
          </div>

          {/* Tabs */}
          <Tabs defaultValue="forms" className="space-y-6">
            <TabsList className="bg-white border border-slate-200">
              <TabsTrigger value="forms">My Forms</TabsTrigger>
              <TabsTrigger value="insights">AI Insights</TabsTrigger>
            </TabsList>

            <TabsContent value="forms" className="space-y-4">
              {forms.map((form) => (
                <Card key={form.id} className="border-slate-200 shadow-md hover:shadow-lg transition-shadow duration-300">
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="text-xl text-slate-900">{form.title}</CardTitle>
                        <CardDescription className="mt-1">
                          Sector: {form.sector} | Created: {form.createdAt}
                          {form.sections && (
                            <span className="ml-2 text-xs">
                              · {form.sections.length} sections · {form.sections.reduce((sum, s) => sum + s.questions.length, 0)} questions
                            </span>
                          )}
                        </CardDescription>
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-bold text-blue-600">{form.responses}</div>
                        <div className="text-xs text-slate-500">responses</div>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="flex gap-2">
                      <Button
                        onClick={() => navigate(`/form/${form.id}`)}
                        className="bg-blue-600 hover:bg-blue-700"
                      >
                        <BarChart3 className="w-4 h-4 mr-2" />
                        View Details
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => {
                          navigator.clipboard.writeText(form.shareLink);
                          toast.success('Link copied!');
                        }}
                      >
                        Copy Link
                      </Button>
                      <Button variant="outline" onClick={handleExportCSV}>
                        <Download className="w-4 h-4 mr-2" />
                        Export CSV
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}

              {forms.length === 0 && (
                <div className="text-center py-16">
                  <FileText className="w-16 h-16 mx-auto mb-4 text-slate-300" />
                  <h3 className="text-xl font-semibold text-slate-900 mb-2">No forms yet</h3>
                  <p className="text-slate-600 mb-4">Create your first feedback form to get started</p>
                  <Button onClick={() => navigate('/create')} className="bg-blue-600 hover:bg-blue-700">
                    <Plus className="w-4 h-4 mr-2" />
                    Create Form
                  </Button>
                </div>
              )}
            </TabsContent>

            <TabsContent value="insights" className="space-y-6">
              {forms.map((form) => {
                const insights = mockInsights[form.id];
                if (!insights) return null;

                return (
                  <Card key={form.id} className="border-slate-200 shadow-md">
                    <CardHeader>
                      <CardTitle className="text-xl text-slate-900">{form.title}</CardTitle>
                      <CardDescription>AI-Generated Insights & Recommendations</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                      {/* Sentiment Distribution */}
                      <div>
                        <h3 className="font-semibold text-slate-900 mb-3">Sentiment Analysis</h3>
                        <div className="grid grid-cols-3 gap-4">
                          <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                            <div className="text-3xl font-bold text-green-700">{insights.sentimentDistribution.positive}%</div>
                            <div className="text-sm text-green-600">Positive</div>
                          </div>
                          <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                            <div className="text-3xl font-bold text-blue-700">{insights.sentimentDistribution.neutral}%</div>
                            <div className="text-sm text-blue-600">Neutral</div>
                          </div>
                          <div className="bg-red-50 p-4 rounded-lg border border-red-200">
                            <div className="text-3xl font-bold text-red-700">{insights.sentimentDistribution.negative}%</div>
                            <div className="text-sm text-red-600">Negative</div>
                          </div>
                        </div>
                      </div>

                      {/* Top Issues */}
                      <div>
                        <h3 className="font-semibold text-slate-900 mb-3">Top Issues Identified</h3>
                        <div className="space-y-2">
                          {insights.topIssues.map((issue, idx) => (
                            <div key={idx} className="flex items-center gap-2 p-3 bg-amber-50 rounded-lg border border-amber-200">
                              <div className="w-6 h-6 rounded-full bg-amber-600 text-white flex items-center justify-center text-sm font-bold">
                                {idx + 1}
                              </div>
                              <span className="text-sm text-slate-900">{issue}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Improvements */}
                      <div>
                        <h3 className="font-semibold text-slate-900 mb-3">AI Recommendations</h3>
                        <div className="space-y-2">
                          {insights.improvements.map((improvement, idx) => (
                            <div key={idx} className="flex items-start gap-3 p-3 bg-blue-50 rounded-lg border border-blue-200">
                              <TrendingUp className="w-5 h-5 text-blue-600 mt-0.5" />
                              <span className="text-sm text-slate-900">{improvement}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Word Cloud */}
                      <div>
                        <h3 className="font-semibold text-slate-900 mb-3">Common Feedback Terms</h3>
                        <div className="flex flex-wrap gap-2">
                          {insights.wordCloud.map((word, idx) => (
                            <div
                              key={idx}
                              className="px-4 py-2 bg-gradient-to-r from-blue-100 to-green-100 rounded-full border border-blue-200"
                              style={{ fontSize: `${Math.max(12, word.value / 2)}px` }}
                            >
                              <span className="font-medium text-slate-800">{word.text}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Export Options */}
                      <div className="flex gap-2 pt-4 border-t border-slate-200">
                        <Button onClick={handleExportPDF} className="bg-green-600 hover:bg-green-700">
                          <Download className="w-4 h-4 mr-2" />
                          Export PDF Report
                        </Button>
                        <Button onClick={handleExportCSV} variant="outline">
                          <Download className="w-4 h-4 mr-2" />
                          Export CSV Data
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;