import React, { useState } from 'react';
import { sentraAPI, handleAPIRequest } from '../services/sentraAPI';
import { Sparkles, Loader2, AlertCircle, CheckCircle2, Activity, Eye, Heart, Server } from 'lucide-react';

const BackendTest: React.FC = () => {
  const [activeTest, setActiveTest] = useState<string | null>(null);
  const [results, setResults] = useState<Record<string, any>>({});
  const [isLoading, setIsLoading] = useState(false);

  const runTest = async (testName: string, testFn: () => Promise<any>) => {
    setActiveTest(testName);
    setIsLoading(true);
    
    const result = await handleAPIRequest(testFn);
    setResults(prev => ({ ...prev, [testName]: result }));
    
    setIsLoading(false);
    setActiveTest(null);
  };

  const tests = [
    {
      name: 'Health Check',
      icon: <Server size={16} />,
      description: 'Test API connectivity',
      action: () => runTest('healthCheck', () => sentraAPI.healthCheck())
    },
    {
      name: 'Symptom Analysis',
      icon: <Heart size={16} />,
      description: 'Test medical diagnosis',
      action: () => runTest('symptoms', () => 
        sentraAPI.analyzeSymptoms(['headache', 'fever'], { age: 30, sex: 'male' })
      )
    },
    {
      name: 'Voice Processing',
      icon: <Activity size={16} />,
      description: 'Test voice-to-symptoms',
      action: () => runTest('voice', () => 
        sentraAPI.processVoiceInput('I have a headache and feel nauseous', { age: 25 })
      )
    },
    {
      name: 'Scene Analysis',
      icon: <Eye size={16} />,
      description: 'Test vision analysis',
      action: () => runTest('vision', () => 
        sentraAPI.analyzeScene('data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAv/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFQEBAQAAAAAAAAAAAAAAAAAAAAX/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwCdABmX/9k=', 'passive')
      )
    },
    {
      name: 'Content Generation',
      icon: <Sparkles size={16} />,
      description: 'Test AI content creation',
      action: () => runTest('generate', () => 
        sentraAPI.generateContent('Explain the importance of regular health checkups')
      )
    }
  ];

  const getResultStatus = (testName: string) => {
    const result = results[testName];
    if (!result) return 'pending';
    return result.success ? 'success' : 'error';
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'success': return 'text-emerald-600 bg-emerald-50 border-emerald-200';
      case 'error': return 'text-red-600 bg-red-50 border-red-200';
      default: return 'text-slate-600 bg-slate-50 border-slate-200';
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
      <div className="flex items-center gap-2 mb-6">
        <Server className="text-indigo-500" size={20} />
        <h3 className="font-bold text-slate-900">Sentra API Integration Test</h3>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
        {tests.map((test) => {
          const status = getResultStatus(test.name);
          const isCurrentlyLoading = isLoading && activeTest === test.name;
          
          return (
            <button
              key={test.name}
              onClick={test.action}
              disabled={isLoading}
              className={`p-4 rounded-xl border-2 transition-all text-left hover:shadow-md disabled:opacity-50 ${
                getStatusColor(status)
              }`}
            >
              <div className="flex items-center gap-2 mb-2">
                {isCurrentlyLoading ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  test.icon
                )}
                <span className="font-semibold text-sm">{test.name}</span>
                {status === 'success' && <CheckCircle2 size={14} className="ml-auto" />}
                {status === 'error' && <AlertCircle size={14} className="ml-auto" />}
              </div>
              <p className="text-xs opacity-75">{test.description}</p>
            </button>
          );
        })}
      </div>

      {/* Results Display */}
      {Object.keys(results).length > 0 && (
        <div className="space-y-3">
          <h4 className="font-semibold text-slate-700 text-sm">Test Results:</h4>
          {Object.entries(results).map(([testName, result]) => (
            <div key={testName} className="p-3 bg-slate-50 rounded-lg border">
              <div className="flex items-center gap-2 mb-2">
                <span className="font-medium text-sm">{testName}</span>
                {result.success ? (
                  <CheckCircle2 size={14} className="text-emerald-600" />
                ) : (
                  <AlertCircle size={14} className="text-red-600" />
                )}
              </div>
              <pre className="text-xs text-slate-600 overflow-x-auto whitespace-pre-wrap">
                {JSON.stringify(result, null, 2)}
              </pre>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default BackendTest;