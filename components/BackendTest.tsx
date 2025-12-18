import React, { useState } from 'react';
import { sentraAPI } from '../services/sentraAPI';
import { TestTube, CheckCircle, XCircle, Loader2 } from 'lucide-react';

const BackendTest: React.FC = () => {
  const [testResults, setTestResults] = useState<any[]>([]);
  const [isRunning, setIsRunning] = useState(false);

  const runTests = async () => {
    setIsRunning(true);
    setTestResults([]);
    
    const tests = [
      {
        name: 'Health - Analyze Symptoms',
        test: () => sentraAPI.analyzeSymptoms({
          symptoms: ['headache', 'fever'],
          age: 30,
          sex: 'male',
          duration: '2 days',
          severity: 'moderate'
        })
      },
      {
        name: 'Health - Voice Input',
        test: () => sentraAPI.processVoiceInput({
          audioText: 'I have been having headaches for 3 days',
          patientInfo: { age: 30, sex: 'female' }
        })
      },
      {
        name: 'Vision - Scene Analysis',
        test: () => sentraAPI.analyzeScene({
          imageData: 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAv/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFQEBAQAAAAAAAAAAAAAAAAAAAAX/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwCdABmX/9k=',
          mode: 'passive'
        })
      },
      {
        name: 'Auth - Login Test',
        test: () => sentraAPI.login('test@example.com', 'password123')
      }
    ];

    for (const test of tests) {
      try {
        const result = await test.test();
        setTestResults(prev => [...prev, {
          name: test.name,
          success: result.success,
          data: result.data,
          error: result.error
        }]);
      } catch (error) {
        setTestResults(prev => [...prev, {
          name: test.name,
          success: false,
          error: { message: 'Network error', code: 'NETWORK_ERROR' }
        }]);
      }
    }
    
    setIsRunning(false);
  };

  return (
    <div className="p-6 bg-white rounded-2xl border border-slate-200 shadow-sm">
      <div className="flex items-center gap-3 mb-6">
        <TestTube size={24} className="text-indigo-600" />
        <h3 className="text-xl font-bold text-slate-900">Backend API Test</h3>
      </div>

      <button
        onClick={runTests}
        disabled={isRunning}
        className="mb-6 px-6 py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 disabled:opacity-50 flex items-center gap-2"
      >
        {isRunning ? (
          <>
            <Loader2 size={20} className="animate-spin" />
            Running Tests...
          </>
        ) : (
          'Run Backend Tests'
        )}
      </button>

      <div className="space-y-3">
        {testResults.map((result, index) => (
          <div key={index} className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl">
            {result.success ? (
              <CheckCircle size={20} className="text-green-600" />
            ) : (
              <XCircle size={20} className="text-red-600" />
            )}
            <div className="flex-1">
              <div className="font-medium text-slate-900">{result.name}</div>
              {result.error && (
                <div className="text-sm text-red-600">{result.error.message}</div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default BackendTest;