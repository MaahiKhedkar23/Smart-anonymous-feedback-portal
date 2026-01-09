import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Brain, ArrowLeft, Download, Share2, Copy, QrCode } from 'lucide-react';
import { mockForms, mockResponses, mockInsights } from '../mock';
import { toast } from 'sonner';

const ViewForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [showQR, setShowQR] = useState(false);

  const form = mockForms.find(f => f.id === id);
  const responses = mockResponses.find(r => r.formId === id);
  const insights = mockInsights[id];

  if (!form) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-slate-900 mb-2">Form not found</h2>
          <Button onClick={() => navigate('/dashboard')}>Back to Dashboard</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Navbar */}
      <nav className="fixed top-0 w-full bg-white/80 backdrop-blur-md border-b border-slate-200 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Brain className="w-8 h-8 text-blue-600" />
            <span className="text-xl font-bold text-slate-900">FeedbackAI</span>
          </div>
          <Button variant="ghost" onClick={() => navigate('/dashboard')}>
            Dashboard
          </Button>
        </div>
      </nav>

      {/* Main Content */}
      <div className="pt-24 pb-16 px-6">
        <div className="max-w-7xl mx-auto">
          <Button
            variant="ghost"
            onClick={() => navigate('/dashboard')}
            className="mb-6"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Dashboard
          </Button>

          {/* Form Header */}
          <Card className="mb-6 border-slate-200 shadow-lg">
            <CardHeader>
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle className="text-3xl text-slate-900">{form.title}</CardTitle>
                  <CardDescription className="mt-2 text-base">
                    Sector: {form.sector} | Created: {form.createdAt} | {form.responses} responses
                  </CardDescription>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    onClick={() => {
                      navigator.clipboard.writeText(form.shareLink);
                      toast.success('Link copied!');
                    }}
                  >
                    <Copy className="w-4 h-4 mr-2" />
                    Copy Link
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setShowQR(!showQR);
                      toast.success(showQR ? 'QR hidden' : 'QR generated!');
                    }}
                  >
                    <QrCode className="w-4 h-4 mr-2" />
                    QR Code
                  </Button>
                  <Button className="bg-blue-600 hover:bg-blue-700">
                    <Share2 className="w-4 h-4 mr-2" />
                    Share
                  </Button>
                </div>
              </div>
            </CardHeader>
            {showQR && (
              <CardContent>
                <div className="bg-white p-6 rounded-lg border-2 border-slate-200 text-center inline-block">
                  <div className="w-48 h-48 bg-slate-100 rounded-lg flex items-center justify-center mb-2">
                    <QrCode className="w-24 h-24 text-slate-400" />
                  </div>
                  <p className="text-xs text-slate-500">{form.shareLink}</p>
                </div>
              </CardContent>
            )}
          </Card>

          {/* Tabs */}
          <Tabs defaultValue="responses" className="space-y-6">
            <TabsList className="bg-white border border-slate-200">
              <TabsTrigger value="responses">Responses</TabsTrigger>
              <TabsTrigger value="insights">AI Insights</TabsTrigger>
              <TabsTrigger value="questions">Questions</TabsTrigger>
            </TabsList>

            {/* Responses Tab */}
            <TabsContent value="responses" className="space-y-4">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-bold text-slate-900">Individual Responses</h2>
                <Button
                  onClick={() => {
                    toast.success('Exporting responses to CSV...');
                  }}
                  className="bg-green-600 hover:bg-green-700"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Export CSV
                </Button>
              </div>

              {responses?.responses.map((response, idx) => (
                <Card key={idx} className="border-slate-200 shadow-md">
                  <CardHeader>
                    <div className="flex justify-between items-center">
                      <CardTitle className="text-lg">Response #{idx + 1}</CardTitle>
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-slate-500">{response.timestamp}</span>
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-medium ${
                            response.sentiment === 'positive'
                              ? 'bg-green-100 text-green-700'
                              : response.sentiment === 'neutral'
                              ? 'bg-blue-100 text-blue-700'
                              : 'bg-red-100 text-red-700'
                          }`}
                        >
                          {response.sentiment}
                        </span>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {Object.entries(response).map(([key, value]) => {
                      if (key === 'sentiment' || key === 'timestamp') return null;
                      const question = form.questions.find(q => q.id === key);
                      return (
                        <div key={key} className="pb-2 border-b border-slate-100 last:border-0">
                          <p className="text-sm font-medium text-slate-700 mb-1">{question?.text}</p>
                          <p className="text-sm text-slate-900">{value}</p>
                        </div>
                      );
                    })}
                  </CardContent>
                </Card>
              ))}
            </TabsContent>

            {/* Insights Tab */}
            <TabsContent value="insights" className="space-y-6">
              {insights ? (
                <div className="space-y-6">
                  <Card className="border-slate-200 shadow-md">
                    <CardHeader>
                      <CardTitle>Sentiment Distribution</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-3 gap-4">
                        <div className="bg-green-50 p-6 rounded-lg border border-green-200 text-center">
                          <div className="text-4xl font-bold text-green-700 mb-2">{insights.sentimentDistribution.positive}%</div>
                          <div className="text-sm text-green-600 font-medium">Positive</div>
                        </div>
                        <div className="bg-blue-50 p-6 rounded-lg border border-blue-200 text-center">
                          <div className="text-4xl font-bold text-blue-700 mb-2">{insights.sentimentDistribution.neutral}%</div>
                          <div className="text-sm text-blue-600 font-medium">Neutral</div>
                        </div>
                        <div className="bg-red-50 p-6 rounded-lg border border-red-200 text-center">
                          <div className="text-4xl font-bold text-red-700 mb-2">{insights.sentimentDistribution.negative}%</div>
                          <div className="text-sm text-red-600 font-medium">Negative</div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="border-slate-200 shadow-md">
                    <CardHeader>
                      <CardTitle>Average Ratings</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      {Object.entries(insights.averageRatings).map(([question, rating]) => (
                        <div key={question} className="flex justify-between items-center p-3 bg-slate-50 rounded-lg">
                          <span className="text-sm font-medium text-slate-700">{question}</span>
                          <span className="text-lg font-bold text-blue-600">{rating}/5</span>
                        </div>
                      ))}
                    </CardContent>
                  </Card>

                  <Card className="border-slate-200 shadow-md">
                    <CardHeader>
                      <CardTitle>AI-Generated Improvements</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      {insights.improvements.map((improvement, idx) => (
                        <div key={idx} className="flex items-start gap-3 p-3 bg-blue-50 rounded-lg border border-blue-200">
                          <div className="w-6 h-6 rounded-full bg-blue-600 text-white flex items-center justify-center text-sm font-bold flex-shrink-0 mt-0.5">
                            {idx + 1}
                          </div>
                          <span className="text-sm text-slate-900">{improvement}</span>
                        </div>
                      ))}
                    </CardContent>
                  </Card>

                  <Button
                    onClick={() => {
                      toast.success('Generating comprehensive PDF report...');
                    }}
                    className="w-full bg-green-600 hover:bg-green-700"
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Download Full Report (PDF)
                  </Button>
                </div>
              ) : (
                <div className="text-center py-16">
                  <p className="text-slate-600">No insights available yet</p>
                </div>
              )}
            </TabsContent>

            {/* Questions Tab */}
            <TabsContent value="questions" className="space-y-4">
              <Card className="border-slate-200 shadow-md">
                <CardHeader>
                  <CardTitle>Form Questions</CardTitle>
                  <CardDescription>
                    {form.sections ? (
                      <>
                        {form.sections.length} sections with {form.sections.reduce((sum, s) => sum + s.questions.length, 0)} total questions
                      </>
                    ) : (
                      <>Questions included in this feedback form</>
                    )}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  {form.sections ? (
                    form.sections.map((section, sIdx) => (
                      <div key={section.id} className="space-y-4">
                        <div className="bg-blue-50 px-4 py-3 rounded-lg border border-blue-200">
                          <h4 className="font-bold text-slate-900">
                            Section {sIdx + 1}: {section.title}
                          </h4>
                          <p className="text-xs text-slate-600 mt-1">{section.questions.length} questions</p>
                        </div>
                        {section.questions.map((q, qIdx) => (
                          <div key={q.id} className="p-4 bg-slate-50 rounded-lg border border-slate-200 ml-4">
                            <div className="flex items-start gap-3">
                              <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center text-sm font-bold flex-shrink-0">
                                {qIdx + 1}
                              </div>
                              <div className="flex-1">
                                <p className="font-medium text-slate-900 mb-1">
                                  {q.text}
                                  {q.required && <span className="text-red-500 ml-1">*</span>}
                                </p>
                                <p className="text-sm text-slate-600">
                                  Type: <span className="font-medium">{q.type}</span>
                                  {q.options && (
                                    <span className="ml-2">| Options: {q.options.join(', ')}</span>
                                  )}
                                </p>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    ))
                  ) : (
                    form.questions?.map((q, idx) => (
                      <div key={q.id} className="p-4 bg-slate-50 rounded-lg border border-slate-200">
                        <div className="flex items-start gap-3">
                          <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center text-sm font-bold flex-shrink-0">
                            {idx + 1}
                          </div>
                          <div className="flex-1">
                            <p className="font-medium text-slate-900 mb-1">
                              {q.text}
                              {q.required && <span className="text-red-500 ml-1">*</span>}
                            </p>
                            <p className="text-sm text-slate-600">
                              Type: <span className="font-medium">{q.type}</span>
                              {q.options && (
                                <span className="ml-2">| Options: {q.options.join(', ')}</span>
                              )}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
};

export default ViewForm;